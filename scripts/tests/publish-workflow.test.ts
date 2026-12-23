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
      // e.g. C:\Program Files\Git\cmd\git.exe -> C:\Program Files\Git\bin\bash.exe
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

function createTarball(workDir: string, tarballName: string, pkgName: string, version: string) {
  const stagingName = `pkg-${pkgName.replace(/[^a-z0-9]/gi, "_")}`;
  const staging = path.join(workDir, stagingName);
  const pkgDir = path.join(staging, "package");
  fs.mkdirSync(pkgDir, { recursive: true });
  fs.writeFileSync(
    path.join(pkgDir, "package.json"),
    JSON.stringify({ name: pkgName, version }, null, 2) + "\n",
    "utf8",
  );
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

if [ "\${1:-}" = "view" ]; then
  spec="\${2:-}"
  printf 'VIEW %s\\n' "$spec" >> "$LOG"
  case "$SCENARIO" in
    both_new|already_staged|dt_stage_fail)
      printf 'npm error code E404\\nnpm error 404 Not Found - GET https://registry.npmjs.org/%s\\n' "$spec" >&2
      exit 1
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
    dt_stage_fail)
      if [[ "$tgz" == *design-tokens* ]]; then
        printf 'npm error 500 Internal Server Error\\n' >&2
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

function runStageScript(scenario: string) {
  if (!bashBin) {
    throw new Error("Git Bash not found");
  }
  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), "lcd-publish-test-"));
  tempDirs.push(workDir);

  const binDir = path.join(workDir, "bin");
  fs.mkdirSync(binDir, { recursive: true });
  const fakeNpmPath = path.join(binDir, "npm");
  fs.writeFileSync(fakeNpmPath, FAKE_NPM_SCRIPT, { encoding: "utf8", mode: 0o755 });

  const logFile = path.join(workDir, "npm.log");
  const summaryFile = path.join(workDir, "summary.md");
  fs.writeFileSync(logFile, "", "utf8");
  fs.writeFileSync(summaryFile, "", "utf8");

  createTarball(workDir, "lcdkhoa-design-tokens-0.1.0.tgz", "@lcdkhoa/design-tokens", "0.1.0");
  createTarball(workDir, "lcdkhoa-ui-0.1.0.tgz", "@lcdkhoa/ui", "0.1.0");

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
  it("pins every uses: action to a 40-character commit SHA", () => {
    const usesLines = publishYml
      .split(/\r?\n/)
      .filter((line) => /^\s*uses:\s*/.test(line))
      .map((line) => line.trim());

    expect(usesLines.length).toBeGreaterThan(0);
    for (const line of usesLines) {
      expect(line).toMatch(/^uses:\s*[^@\s]+@[0-9a-f]{40}(\s+#.*)?$/);
    }
  });

  it("grants id-token: write only in job stage", () => {
    const jobs = extractJobs(publishYml);
    expect(jobs.stage).toMatch(/id-token:\s*write/);

    for (const [jobName, body] of Object.entries(jobs)) {
      if (jobName === "stage") continue;
      expect(body).not.toMatch(/id-token:\s*write/);
    }

    const beforeJobs = publishYml.split(/^jobs:\s*$/m)[0] ?? "";
    expect(beforeJobs).not.toMatch(/id-token:\s*write/);
  });

  it("has no checkout and no npm ci in job stage", () => {
    const jobs = extractJobs(publishYml);
    expect(jobs.stage).not.toMatch(/actions\/checkout/);
    expect(jobs.stage).not.toMatch(/\bnpm\s+ci\b/);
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
    });

    it("skips design-tokens when published and stages ui", () => {
      const res = runStageScript("dt_published");
      expect(res.status, res.stderr).toBe(0);
      expect(res.logLines.filter((l) => l.startsWith("STAGE "))).toEqual([
        "STAGE ./tarballs/lcdkhoa-ui-0.1.0.tgz",
      ]);
      expect(res.summary).toContain("@lcdkhoa/design-tokens@0.1.0 (already published)");
      expect(res.summary).toContain("@lcdkhoa/ui@0.1.0 (stage id: `stage-ui-002`)");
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

    it("skips design-tokens when staging reports it is already staged and still stages ui", () => {
      const res = runStageScript("already_staged");
      expect(res.status, res.stderr).toBe(0);
      expect(res.logLines.filter((l) => l.startsWith("STAGE "))).toEqual([
        "STAGE ./tarballs/lcdkhoa-design-tokens-0.1.0.tgz",
        "STAGE ./tarballs/lcdkhoa-ui-0.1.0.tgz",
      ]);
      expect(res.summary).toContain("@lcdkhoa/design-tokens@0.1.0 (already staged/exists)");
      expect(res.summary).toContain("@lcdkhoa/ui@0.1.0 (stage id: `stage-ui-123`)");
    });

    it("still tries ui and exits 1 when staging design-tokens fails with unknown text", () => {
      const res = runStageScript("dt_stage_fail");
      expect(res.status).toBe(1);
      expect(res.logLines.filter((l) => l.startsWith("STAGE "))).toEqual([
        "STAGE ./tarballs/lcdkhoa-design-tokens-0.1.0.tgz",
        "STAGE ./tarballs/lcdkhoa-ui-0.1.0.tgz",
      ]);
      expect(res.summary).toContain("@lcdkhoa/design-tokens@0.1.0 (stage failed)");
      expect(res.summary).toContain("@lcdkhoa/ui@0.1.0 (stage id: `stage-ui-456`)");
    });

    it("stages nothing, writes summary, and exits 1 on network error from npm view", () => {
      const res = runStageScript("network_error");
      expect(res.status).toBe(1);
      expect(res.logLines.filter((l) => l.startsWith("STAGE "))).toEqual([]);
      expect(res.stderr).toContain("ENETUNREACH");
      expect(res.summary).toContain("@lcdkhoa/design-tokens@0.1.0 (registry check failed)");
    });
  },
);
