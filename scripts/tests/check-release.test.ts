import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";
import { checkRelease } from "../check-release.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const checkReleaseScript = path.resolve(__dirname, "../check-release.mjs");

const versions = {
  "@lcdkhoa/design-tokens": "0.1.0",
  "@lcdkhoa/ui": "0.1.0",
};

const tempDirs: string[] = [];

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
});

function writePkg(repoDir: string, relDir: string, name: string, version: string) {
  const dir = path.join(repoDir, relDir);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(
    path.join(dir, "package.json"),
    JSON.stringify({ name, version }, null, 2) + "\n",
    "utf8",
  );
}

function git(cwd: string, args: string[]) {
  execFileSync("git", args, {
    cwd,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });
}

function makeTempRepo(options?: { uiVersion?: string; withReleaseRef?: boolean }) {
  const repoDir = fs.mkdtempSync(path.join(os.tmpdir(), "lcd-check-release-"));
  tempDirs.push(repoDir);

  git(repoDir, ["init", "-b", "main"]);
  git(repoDir, ["config", "user.name", "Test User"]);
  git(repoDir, ["config", "user.email", "test@example.com"]);
  git(repoDir, ["config", "commit.gpgsign", "false"]);

  writePkg(repoDir, "packages/design-tokens", "@lcdkhoa/design-tokens", "0.1.0");
  writePkg(repoDir, "packages/ui", "@lcdkhoa/ui", options?.uiVersion ?? "0.1.0");
  git(repoDir, ["add", "."]);
  git(repoDir, ["commit", "-m", "initial"]);

  if (options?.withReleaseRef !== false) {
    git(repoDir, ["update-ref", "refs/remotes/origin/release/publish", "HEAD"]);
  }

  return repoDir;
}

function runCli(repoDir: string, tag: string) {
  return spawnSync(process.execPath, [checkReleaseScript], {
    cwd: repoDir,
    encoding: "utf8",
    env: {
      ...process.env,
      GITHUB_REF_NAME: tag,
    },
  });
}

describe("checkRelease", () => {
  it("passes when tag matches both package versions on release/publish", () => {
    expect(checkRelease({ tag: "v0.1.0", versions, isOnReleaseBranch: true })).toEqual([]);
  });

  it("fails with one error when commit is not on release/publish", () => {
    const errors = checkRelease({ tag: "v0.1.0", versions, isOnReleaseBranch: false });
    expect(errors).toHaveLength(1);
    expect(errors[0]).toMatch(/origin\/release\/publish/);
  });

  it("fails with one error per mismatched package version", () => {
    const errors = checkRelease({ tag: "v0.2.0", versions, isOnReleaseBranch: true });
    expect(errors).toHaveLength(2);
    expect(errors[0]).toContain("@lcdkhoa/design-tokens");
    expect(errors[0]).toContain("0.1.0");
    expect(errors[0]).toContain("0.2.0");
    expect(errors[1]).toContain("@lcdkhoa/ui");
  });

  it("fails with one error and skips version checks for a tag without v prefix", () => {
    const errors = checkRelease({ tag: "0.1.0", versions, isOnReleaseBranch: true });
    expect(errors).toHaveLength(1);
    expect(errors[0]).toMatch(/0\.1\.0/);
  });

  it("fails with one error and skips version checks for a prerelease suffix", () => {
    const errors = checkRelease({ tag: "v0.1.0-beta.1", versions, isOnReleaseBranch: true });
    expect(errors).toHaveLength(1);
    expect(errors[0]).toMatch(/v0\.1\.0-beta\.1/);
    expect(errors[0]).toMatch(/latest/);
  });

  it("reports both bad tag format and non-release commit", () => {
    const errors = checkRelease({ tag: "v0.1.0-rc.1", versions, isOnReleaseBranch: false });
    expect(errors).toHaveLength(2);
  });
});

describe("check-release CLI", () => {
  it("passes for the right tag on origin/release/publish", () => {
    const repoDir = makeTempRepo();
    git(repoDir, ["tag", "v0.1.0"]);
    const res = runCli(repoDir, "v0.1.0");
    expect(res.status, res.stderr).toBe(0);
    expect(res.stdout).toContain("Release check passed for v0.1.0");
  });

  it("fails when the tagged commit is only on main", () => {
    const repoDir = makeTempRepo();
    fs.writeFileSync(path.join(repoDir, "extra.txt"), "main only\n", "utf8");
    git(repoDir, ["add", "extra.txt"]);
    git(repoDir, ["commit", "-m", "main only"]);
    git(repoDir, ["tag", "v0.1.0"]);

    const res = runCli(repoDir, "v0.1.0");
    expect(res.status).toBe(1);
    expect(res.stderr).toContain("not an ancestor of origin/release/publish");
  });

  it("fails when origin/release/publish is missing", () => {
    const repoDir = makeTempRepo({ withReleaseRef: false });
    git(repoDir, ["tag", "v0.1.0"]);

    const res = runCli(repoDir, "v0.1.0");
    expect(res.status).toBe(1);
    expect(res.stderr).toContain('Ref "origin/release/publish" is missing');
  });

  it("fails when only @lcdkhoa/ui has the wrong version", () => {
    const repoDir = makeTempRepo({ uiVersion: "0.2.0" });
    git(repoDir, ["tag", "v0.1.0"]);

    const res = runCli(repoDir, "v0.1.0");
    expect(res.status).toBe(1);
    expect(res.stderr).toContain("@lcdkhoa/ui");
    expect(res.stderr).toContain('"0.2.0"');
    expect(res.stderr).not.toContain("@lcdkhoa/design-tokens");
  });
});
