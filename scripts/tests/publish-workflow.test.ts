import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "../..");
const publishYmlPath = path.join(repoRoot, ".github/workflows/publish.yml");
const publishYml = fs.readFileSync(publishYmlPath, "utf8");

function findBash(): string | null {
  if (process.platform !== "win32") {
    return fs.existsSync("/usr/bin/bash") ? "/usr/bin/bash" : "bash";
  }

  // On Windows, `bash` on PATH may be WSL; locate Git Bash instead.
  const candidates = [
    path.join(process.env.ProgramFiles ?? "C:\\Program Files", "Git", "bin", "bash.exe"),
    path.join(
      process.env["ProgramFiles(x86)"] ?? "C:\\Program Files (x86)",
      "Git",
      "bin",
      "bash.exe",
    ),
    path.join(process.env.LocalAppData ?? "", "Programs", "Git", "bin", "bash.exe"),
  ];

  const whereGit = spawnSync("where.exe", ["git"], { encoding: "utf8" });
  if (whereGit.status === 0 && whereGit.stdout) {
    for (const line of whereGit.stdout.split(/\r?\n/)) {
      const gitPath = line.trim();
      if (!gitPath) continue;
      const gitRoot = path.resolve(path.dirname(gitPath), "..");
      candidates.unshift(path.join(gitRoot, "bin", "bash.exe"));
    }
  }

  for (const candidate of candidates) {
    if (candidate && fs.existsSync(candidate)) {
      return candidate;
    }
  }
  return null;
}

function extractStageStepScript(yml: string): string {
  const lines = yml.split(/\r?\n/);
  const stepIdx = lines.findIndex((line) => /^\s*-\s*name:\s*Stage packages on npm\s*$/.test(line));
  if (stepIdx === -1) {
    throw new Error('Could not find step "Stage packages on npm" in publish.yml');
  }

  let runIdx = -1;
  for (let i = stepIdx + 1; i < lines.length; i++) {
    if (/^\s*-\s*name:/.test(lines[i]) || /^\s{2}[a-zA-Z0-9_-]+:/.test(lines[i])) {
      break;
    }
    if (/^\s*run:\s*\|\s*$/.test(lines[i])) {
      runIdx = i;
      break;
    }
  }
  if (runIdx === -1) {
    throw new Error('Could not find "run: |" block in step "Stage packages on npm"');
  }

  const runIndent = lines[runIdx].match(/^(\s*)/)?.[1].length ?? 0;
  const scriptLines: string[] = [];
  let blockIndent: number | null = null;

  for (let i = runIdx + 1; i < lines.length; i++) {
    const line = lines[i];
    if (line.trim() === "") {
      scriptLines.push("");
      continue;
    }
    const indent = line.match(/^(\s*)/)?.[1].length ?? 0;
    if (indent <= runIndent) {
      break;
    }
    if (blockIndent === null) {
      blockIndent = indent;
    }
    scriptLines.push(line.slice(blockIndent));
  }

  return scriptLines.join("\n").trimEnd() + "\n";
}

function extractJobs(yml: string): Record<string, string> {
  const lines = yml.split(/\r?\n/);
  const jobsIdx = lines.findIndex((line) => line === "jobs:");
  if (jobsIdx === -1) {
    throw new Error("Could not find jobs: section in publish.yml");
  }

  const jobs: Record<string, string[]> = {};
  let current: string | null = null;

  for (let i = jobsIdx + 1; i < lines.length; i++) {
    const line = lines[i];
    const match = line.match(/^ {2}([a-zA-Z0-9_-]+):\s*$/);
    if (match) {
      current = match[1];
      jobs[current] = [line];
      continue;
    }
    if (current) {
      jobs[current].push(line);
    }
  }

  return Object.fromEntries(Object.entries(jobs).map(([name, body]) => [name, body.join("\n")]));
}

function extractAllRunBlocks(yml: string): string[] {
  const lines = yml.split(/\r?\n/);
  const blocks: string[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const inlineMatch = line.match(/^\s*run:\s*(.+)$/);
    if (!inlineMatch) continue;
    const value = inlineMatch[1].trim();
    if (value !== "|" && value !== "|-") {
      blocks.push(value);
      continue;
    }
    const runIndent = line.match(/^(\s*)/)?.[1].length ?? 0;
    const body: string[] = [];
    for (let j = i + 1; j < lines.length; j++) {
      const next = lines[j];
      if (next.trim() === "") {
        body.push("");
        continue;
      }
      const indent = next.match(/^(\s*)/)?.[1].length ?? 0;
      if (indent <= runIndent) break;
      body.push(next);
    }
    blocks.push(body.join("\n"));
  }

  return blocks;
}

function createTarball(
  workDir: string,
  tarballName: string,
  pkgJsonContent: string,
  stagingTag: string,
) {
  const stagingName = `pkg-${stagingTag.replace(/[^a-z0-9]/gi, "_")}`;
  const staging = path.join(workDir, stagingName);
  const pkgDir = path.join(staging, "package");
  fs.mkdirSync(pkgDir, { recursive: true });
  fs.writeFileSync(path.join(pkgDir, "package.json"), pkgJsonContent, "utf8");
  const tarballsDir = path.join(workDir, "tarballs");
  fs.mkdirSync(tarballsDir, { recursive: true });

  const res = spawnSync("tar", ["-czf", `tarballs/${tarballName}`, "-C", stagingName, "package"], {
    cwd: workDir,
    encoding: "utf8",
  });
  if (res.status !== 0) {
    throw new Error(`tar failed (${res.status}): ${res.stderr || res.stdout}`);
  }
}

const FAKE_NPM_SCRIPT = `#!/usr/bin/env bash
set -u
LOG="$FAKE_NPM_LOG"
SCENARIO="$FAKE_NPM_SCENARIO"

if [ "\${1:-}" = "config" ] && [ "\${2:-}" = "get" ] && [ "\${3:-}" = "cache" ]; then
  printf '%s\\n' "\${FAKE_NPM_CACHE:-}"
  exit 0
fi

if [ "\${1:-}" = "view" ]; then
  spec="\${2:-}"
  printf 'VIEW %s\\n' "$spec" >> "$LOG"
  case "$SCENARIO" in
    both_new|already_staged|already_staged_ambiguous|dt_stage_cannot_publish_over|dt_stage_fail|dt_stage_fail_no_log|dt_stage_403)
      printf 'npm error code E404\\nnpm error 404 Not Found - GET https://registry.npmjs.org/%s\\n' "$spec" >&2
      exit 1
      ;;
    both_published)
      printf '0.1.0\\n'
      exit 0
      ;;
    dt_published)
      if [[ "$spec" == @lcdkhoa/design-tokens@* ]]; then
        printf '0.1.0\\n'
        exit 0
      fi
      printf 'npm error code E404\\nnpm error 404 Not Found - GET https://registry.npmjs.org/%s\\n' "$spec" >&2
      exit 1
      ;;
    dt_published_with_warning)
      if [[ "$spec" == @lcdkhoa/design-tokens@* ]]; then
        printf 'npm warn config something benign\\n' >&2
        printf '0.1.0\\n'
        exit 0
      fi
      printf 'npm error code E404\\nnpm error 404 Not Found - GET https://registry.npmjs.org/%s\\n' "$spec" >&2
      exit 1
      ;;
    view_wrong_version)
      printf '0.9.9\\n'
      exit 0
      ;;
    network_error)
      printf 'npm error code ENETUNREACH\\nnpm error request to https://registry.npmjs.org/%s failed\\n' "$spec" >&2
      exit 1
      ;;
    *)
      printf 'Unknown scenario: %s\\n' "$SCENARIO" >&2
      exit 2
      ;;
  esac
fi

if [ "\${1:-}" = "stage" ] && [ "\${2:-}" = "publish" ]; then
  tgz="\${3:-}"
  case "$tgz" in
    ./*|/*)
      ;;
    *)
      printf 'npm error code EALLOWGIT\\nnpm error Refusing to fetch github:%s\\n' "$tgz" >&2
      exit 1
      ;;
  esac
  printf 'STAGE %s\\n' "$tgz" >> "$LOG"
  case "$SCENARIO" in
    already_staged)
      if [[ "$tgz" == *design-tokens* ]]; then
        printf 'npm error Version 0.1.0 is already staged for @lcdkhoa/design-tokens\\n' >&2
        exit 1
      fi
      printf '+ @lcdkhoa/ui@0.1.0 (staged with id stage-ui-123)\\n'
      exit 0
      ;;
    already_staged_ambiguous)
      if [[ "$tgz" == *design-tokens* ]]; then
        printf 'npm error Version 0.1.0 is already staged; cannot publish over previously published versions\\n' >&2
        exit 1
      fi
      printf '+ @lcdkhoa/ui@0.1.0 (staged with id stage-ui-123)\\n'
      exit 0
      ;;
    dt_stage_cannot_publish_over)
      if [[ "$tgz" == *design-tokens* ]]; then
        printf 'npm error 403 403 Forbidden - You cannot publish over the previously published versions: 0.1.0.\\n' >&2
        exit 1
      fi
      printf '+ @lcdkhoa/ui@0.1.0 (staged with id stage-ui-123)\\n'
      exit 0
      ;;
    dt_stage_403)
      if [[ "$tgz" == *design-tokens* ]]; then
        printf 'npm error 403 Forbidden - PUT https://registry.npmjs.org/@lcdkhoa%%2fdesign-tokens\\n' >&2
        exit 1
      fi
      printf '+ @lcdkhoa/ui@0.1.0 (staged with id stage-ui-403)\\n'
      exit 0
      ;;
    dt_stage_fail|dt_stage_fail_no_log)
      if [[ "$tgz" == *design-tokens* ]]; then
        printf 'npm error code ENEEDAUTH\\n' >&2
        exit 1
      fi
      printf '+ @lcdkhoa/ui@0.1.0 (staged with id stage-ui-456)\\n'
      exit 0
      ;;
    *)
      if [[ "$tgz" == *design-tokens* ]]; then
        printf '+ @lcdkhoa/design-tokens@0.1.0 (staged with id stage-dt-001)\\n'
      else
        printf '+ @lcdkhoa/ui@0.1.0 (staged with id stage-ui-002)\\n'
      fi
      exit 0
      ;;
  esac
fi

printf 'Unexpected fake npm args: %s\\n' "$*" >&2
exit 2
`;

const bashBin = findBash();
const tempDirs: string[] = [];

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
});

function runStageScript(
  scenario: string,
  options?: {
    withOidcLog?: boolean;
    extraTokensTarball?: boolean;
    brokenTokensManifest?: boolean;
  },
) {
  if (!bashBin) {
    throw new Error("Git Bash not found");
  }
  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), "lcd-publish-test-"));
  tempDirs.push(workDir);

  const binDir = path.join(workDir, "bin");
  fs.mkdirSync(binDir, { recursive: true });
  const fakeNpmPath = path.join(binDir, "npm");
  fs.writeFileSync(fakeNpmPath, FAKE_NPM_SCRIPT, { encoding: "utf8", mode: 0o755 });

  const cacheDir = path.join(workDir, "npm-cache");
  if (options?.withOidcLog) {
    const logsDir = path.join(cacheDir, "_logs");
    fs.mkdirSync(logsDir, { recursive: true });
    const oldLog = path.join(logsDir, "2026-12-23T00_00_00_000Z-debug-0.log");
    const newLog = path.join(logsDir, "2026-12-24T00_00_00_000Z-debug-0.log");
    fs.writeFileSync(oldLog, "verbose oidc old stale message\n", "utf8");
    fs.writeFileSync(
      newLog,
      [
        "silly logfile start",
        "verbose oidc Failed token exchange request with body message: Trusted publisher not configured eyJhbGciOiJSUzI1NiJ9.eyJzdWIiOiIxMjMifQ.sig npm_secretTokenValue",
        "verbose stack unrelated line",
      ].join("\n") + "\n",
      "utf8",
    );
    const past = new Date("2026-12-23T00:00:00Z");
    const now = new Date("2026-12-24T00:00:00Z");
    fs.utimesSync(oldLog, past, past);
    fs.utimesSync(newLog, now, now);
  }

  const logFile = path.join(workDir, "npm.log");
  const summaryFile = path.join(workDir, "summary.md");
  fs.writeFileSync(logFile, "", "utf8");
  fs.writeFileSync(summaryFile, "", "utf8");

  const tokensManifest = options?.brokenTokensManifest
    ? "{not valid json"
    : JSON.stringify({ name: "@lcdkhoa/design-tokens", version: "0.1.0" }, null, 2) + "\n";

  createTarball(workDir, "lcdkhoa-design-tokens-0.1.0.tgz", tokensManifest, "tokens");
  if (options?.extraTokensTarball) {
    createTarball(
      workDir,
      "lcdkhoa-design-tokens-0.1.1.tgz",
      JSON.stringify({ name: "@lcdkhoa/design-tokens", version: "0.1.1" }, null, 2) + "\n",
      "tokens-extra",
    );
  }
  createTarball(
    workDir,
    "lcdkhoa-ui-0.1.0.tgz",
    JSON.stringify({ name: "@lcdkhoa/ui", version: "0.1.0" }, null, 2) + "\n",
    "ui",
  );

  const script = extractStageStepScript(publishYml);
  const pathSep = process.platform === "win32" ? ";" : ":";
  const pathKey = Object.keys(process.env).find((k) => k.toLowerCase() === "path") ?? "PATH";

  const result = spawnSync(bashBin, ["-e", "-c", script], {
    cwd: workDir,
    encoding: "utf8",
    env: {
      ...process.env,
      [pathKey]: `${binDir}${pathSep}${process.env[pathKey] ?? ""}`,
      FAKE_NPM_LOG: logFile,
      FAKE_NPM_SCENARIO: scenario,
      FAKE_NPM_CACHE: cacheDir,
      GITHUB_STEP_SUMMARY: summaryFile,
    },
  });

  const logLines = fs
    .readFileSync(logFile, "utf8")
    .split(/\r?\n/)
    .filter((line) => line.length > 0);
  const summary = fs.readFileSync(summaryFile, "utf8");

  return {
    status: result.status,
    stdout: result.stdout,
    stderr: result.stderr,
    logLines,
    summary,
  };
}

describe("publish.yml structure", () => {
  it("pins every uses: and - uses: action to a 40-character commit SHA", () => {
    const usesLines = publishYml
      .split(/\r?\n/)
      .filter((line) => /^\s*(?:-\s*)?uses:\s*/.test(line))
      .map((line) => line.trim());

    expect(usesLines.length).toBeGreaterThan(0);
    for (const line of usesLines) {
      expect(line).toMatch(/^(?:-\s*)?uses:\s*[^@\s]+@[0-9a-f]{40}(\s+#.*)?$/);
    }
  });

  it("triggers only on push.tags", () => {
    const onSection = publishYml.match(/^on:\r?\n([\s\S]*?)^\S/m)?.[1] ?? "";
    const topKeys = onSection
      .split(/\r?\n/)
      .filter((line) => /^ {2}[a-zA-Z0-9_-]+:/.test(line))
      .map((line) => line.trim().replace(/:$/, ""));
    expect(topKeys).toEqual(["push"]);
    expect(onSection).toMatch(/^ {4}tags:/m);
    expect(onSection).not.toMatch(/^ {4}branches:/m);
  });

  it("sets workflow permissions to exactly contents: read", () => {
    const permSection = publishYml.match(/^permissions:\r?\n([\s\S]*?)^\S/m)?.[1] ?? "";
    const entries = permSection
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
    expect(entries).toEqual(["contents: read"]);
  });

  it("grants id-token: write only in job stage and depends on build", () => {
    const jobs = extractJobs(publishYml);
    expect(jobs.stage).toMatch(/needs:\s*build/);
    expect(jobs.stage).toMatch(/id-token:\s*write/);

    for (const [jobName, body] of Object.entries(jobs)) {
      if (jobName === "stage") continue;
      expect(body).not.toMatch(/id-token:\s*write/);
    }

    const beforeJobs = publishYml.split(/^jobs:\s*$/m)[0] ?? "";
    expect(beforeJobs).not.toMatch(/id-token:\s*write/);
  });

  it("runs check-release before npm ci, check-tarballs before upload, and uses no continue-on-error", () => {
    const jobs = extractJobs(publishYml);
    expect(publishYml).not.toMatch(/continue-on-error/);

    const checkReleaseIdx = jobs.build.indexOf("scripts/check-release.mjs");
    const npmCiIdx = jobs.build.indexOf("npm ci");
    expect(checkReleaseIdx).toBeGreaterThan(-1);
    expect(npmCiIdx).toBeGreaterThan(checkReleaseIdx);

    const checkTarballsIdx = jobs.build.indexOf("scripts/check-tarballs.mjs");
    const uploadIdx = jobs.build.indexOf("actions/upload-artifact");
    expect(checkTarballsIdx).toBeGreaterThan(-1);
    expect(uploadIdx).toBeGreaterThan(checkTarballsIdx);
  });

  it("uses persist-credentials: false and never interpolates github.* inside run:", () => {
    expect(publishYml).toMatch(/persist-credentials:\s*false/);
    for (const block of extractAllRunBlocks(publishYml)) {
      expect(block).not.toContain("${{ github.");
    }
  });

  it("has no checkout, only npm@12.2.3 install, and removes placeholder auth token in job stage", () => {
    const jobs = extractJobs(publishYml);
    expect(jobs.stage).not.toMatch(/actions\/checkout/);
    expect(jobs.stage).not.toMatch(/\bnpm\s+ci\b/);
    const installs = jobs.stage.match(/\bnpm\s+(?:install|i)\b[^\n]*/g) ?? [];
    expect(installs).toEqual(["npm install -g npm@12.2.3 --ignore-scripts"]);
    expect(jobs.stage).toContain("grep -v ':_authToken='");
  });
});

const maybeSkipReason =
  !bashBin && process.platform === "win32"
    ? "Git Bash is not installed on this Windows machine"
    : undefined;

describe.skipIf(Boolean(maybeSkipReason))(
  `publish.yml stage step under bash -e${maybeSkipReason ? ` (skipped: ${maybeSkipReason})` : ""}`,
  () => {
    it("stages design-tokens then ui when both are new", () => {
      const res = runStageScript("both_new");
      expect(res.status, res.stderr).toBe(0);
      expect(res.logLines.filter((l) => l.startsWith("STAGE "))).toEqual([
        "STAGE ./tarballs/lcdkhoa-design-tokens-0.1.0.tgz",
        "STAGE ./tarballs/lcdkhoa-ui-0.1.0.tgz",
      ]);
      expect(res.summary).toContain("@lcdkhoa/design-tokens@0.1.0 (stage id: `stage-dt-001`)");
      expect(res.summary).toContain("@lcdkhoa/ui@0.1.0 (stage id: `stage-ui-002`)");
      expect(res.summary).toContain("Approve on npm with 2FA in order");
    });

    it("skips design-tokens when published and stages ui", () => {
      const res = runStageScript("dt_published");
      expect(res.status, res.stderr).toBe(0);
      expect(res.logLines.filter((l) => l.startsWith("STAGE "))).toEqual([
        "STAGE ./tarballs/lcdkhoa-ui-0.1.0.tgz",
      ]);
      expect(res.summary).toContain("@lcdkhoa/design-tokens@0.1.0 (already published)");
      expect(res.summary).toContain("@lcdkhoa/ui@0.1.0 (stage id: `stage-ui-002`)");
      expect(res.summary).toContain("Approve on npm with 2FA in order");
    });

    it("omits the approve line when both packages are already published", () => {
      const res = runStageScript("both_published");
      expect(res.status, res.stderr).toBe(0);
      expect(res.logLines.filter((l) => l.startsWith("STAGE "))).toEqual([]);
      expect(res.summary).toContain("@lcdkhoa/design-tokens@0.1.0 (already published)");
      expect(res.summary).toContain("@lcdkhoa/ui@0.1.0 (already published)");
      expect(res.summary).not.toContain("Approve on npm");
    });

    it("treats design-tokens as published even when npm view prints a warning on stderr", () => {
      const res = runStageScript("dt_published_with_warning");
      expect(res.status, res.stderr).toBe(0);
      expect(res.logLines.filter((l) => l.startsWith("STAGE "))).toEqual([
        "STAGE ./tarballs/lcdkhoa-ui-0.1.0.tgz",
      ]);
      expect(res.summary).toContain("@lcdkhoa/design-tokens@0.1.0 (already published)");
      expect(res.summary).toContain("@lcdkhoa/ui@0.1.0 (stage id: `stage-ui-002`)");
    });

    it("reports an already staged version in its own waiting section and still stages ui", () => {
      const res = runStageScript("already_staged");
      expect(res.status, res.stderr).toBe(0);
      expect(res.logLines.filter((l) => l.startsWith("STAGE "))).toEqual([
        "STAGE ./tarballs/lcdkhoa-design-tokens-0.1.0.tgz",
        "STAGE ./tarballs/lcdkhoa-ui-0.1.0.tgz",
      ]);
      expect(res.summary).toContain("Already waiting on npm (not uploaded by this run)");
      expect(res.summary).toContain("approve it only if you know");
      expect(res.summary).toContain("reject it on npm and re-run the job");
      expect(res.summary).toContain("@lcdkhoa/ui@0.1.0 (stage id: `stage-ui-123`)");
      expect(res.summary).toContain("Approve on npm with 2FA in order");
    });

    it("treats ambiguous staged+published error text as waiting", () => {
      const res = runStageScript("already_staged_ambiguous");
      expect(res.status, res.stderr).toBe(0);
      expect(res.summary).toContain("Already waiting on npm (not uploaded by this run)");
      expect(res.summary).not.toContain("@lcdkhoa/design-tokens@0.1.0 (already published)");
    });

    it("treats 'cannot publish over previously published versions' after E404 as waiting", () => {
      const res = runStageScript("dt_stage_cannot_publish_over");
      expect(res.status, res.stderr).toBe(0);
      expect(res.logLines.filter((l) => l.startsWith("STAGE "))).toEqual([
        "STAGE ./tarballs/lcdkhoa-design-tokens-0.1.0.tgz",
        "STAGE ./tarballs/lcdkhoa-ui-0.1.0.tgz",
      ]);
      expect(res.summary).toContain("Already waiting on npm (not uploaded by this run)");
      expect(res.summary).toContain("approve it only if you know");
      expect(res.summary).toContain("reject it on npm and re-run the job");
      expect(res.summary).not.toContain("@lcdkhoa/design-tokens@0.1.0 (already published)");
      expect(res.summary).toContain("@lcdkhoa/ui@0.1.0 (stage id: `stage-ui-123`)");
    });

    it("treats 403 from npm stage publish as a failure, not already staged", () => {
      const res = runStageScript("dt_stage_403");
      expect(res.status).toBe(1);
      expect(res.summary).toContain("@lcdkhoa/design-tokens@0.1.0 (stage failed)");
      expect(res.summary).toContain("@lcdkhoa/ui@0.1.0 (stage id: `stage-ui-403`)");
    });

    it("prints redacted oidc lines from the newest npm debug log when staging fails", () => {
      const res = runStageScript("dt_stage_fail", { withOidcLog: true });
      expect(res.status).toBe(1);
      expect(res.logLines.filter((l) => l.startsWith("STAGE "))).toEqual([
        "STAGE ./tarballs/lcdkhoa-design-tokens-0.1.0.tgz",
        "STAGE ./tarballs/lcdkhoa-ui-0.1.0.tgz",
      ]);
      expect(res.stderr).toContain("Trusted publisher not configured");
      expect(res.stderr).not.toContain("old stale message");
      expect(res.stderr).not.toContain("eyJhbGciOiJSUzI1NiJ9");
      expect(res.stderr).not.toContain("npm_secretTokenValue");
      expect(res.stderr).toContain("[REDACTED]");
      expect(res.summary).toContain("@lcdkhoa/design-tokens@0.1.0 (stage failed)");
      expect(res.summary).toContain("@lcdkhoa/ui@0.1.0 (stage id: `stage-ui-456`)");
    });

    it("does not fail when no npm debug log exists on stage failure", () => {
      const res = runStageScript("dt_stage_fail_no_log", { withOidcLog: false });
      expect(res.status).toBe(1);
      expect(res.logLines.filter((l) => l.startsWith("STAGE "))).toEqual([
        "STAGE ./tarballs/lcdkhoa-design-tokens-0.1.0.tgz",
        "STAGE ./tarballs/lcdkhoa-ui-0.1.0.tgz",
      ]);
      expect(res.summary).toContain("@lcdkhoa/design-tokens@0.1.0 (stage failed)");
    });

    it("fails without staging when npm view exits 0 with another version", () => {
      const res = runStageScript("view_wrong_version");
      expect(res.status).toBe(1);
      expect(res.logLines.filter((l) => l.startsWith("STAGE "))).toEqual([]);
      expect(res.stdout + res.stderr).toContain("0.9.9");
      expect(res.summary).toContain("@lcdkhoa/design-tokens@0.1.0 (registry check failed)");
    });

    it("fails and writes summary when two tarballs exist for one package", () => {
      const res = runStageScript("both_new", { extraTokensTarball: true });
      expect(res.status).toBe(1);
      expect(res.logLines).toEqual([]);
      expect(res.summary).toContain("expected exactly one tarball");
    });

    it("stages nothing, stops before asking ui, writes summary, and exits 1 on network error", () => {
      const res = runStageScript("network_error");
      expect(res.status).toBe(1);
      expect(res.logLines.filter((l) => l.startsWith("STAGE "))).toEqual([]);
      expect(res.logLines.some((l) => l.includes("@lcdkhoa/ui"))).toBe(false);
      expect(res.stderr).toContain("ENETUNREACH");
      expect(res.summary).toContain("@lcdkhoa/design-tokens@0.1.0 (registry check failed)");
    });

    it("writes a failure line to summary and exits 1 on a broken manifest", () => {
      const res = runStageScript("both_new", { brokenTokensManifest: true });
      expect(res.status).toBe(1);
      expect(res.logLines).toEqual([]);
      expect(res.summary).toContain("invalid manifest");
    });
  },
);
