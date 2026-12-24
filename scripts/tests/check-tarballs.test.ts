import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";
import { checkTarballs } from "../check-tarballs.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const checkTarballsScript = path.resolve(__dirname, "../check-tarballs.mjs");

const tempDirs: string[] = [];

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
});

function makeTarballFile(
  workDir: string,
  filename: string,
  files: string[],
  manifest: Record<string, unknown>,
) {
  const stageName = `stage-${filename.replace(/[^a-z0-9]/gi, "_")}`;
  const pkgDir = path.join(workDir, stageName, "package");
  for (const rel of files) {
    const dest = path.join(pkgDir, rel);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, rel === "package.json" ? JSON.stringify(manifest) : "x", "utf8");
  }
  const res = spawnSync("tar", ["-czf", filename, "-C", stageName, "package"], {
    cwd: workDir,
    encoding: "utf8",
  });
  if (res.status !== 0) {
    throw new Error(`tar failed (${res.status}): ${res.stderr || res.stdout}`);
  }
  return path.join(workDir, filename);
}

function makeTokens(overrides?: { files?: string[]; manifest?: Record<string, unknown> }) {
  return {
    files: overrides?.files ?? [
      "package/dist/index.js",
      "package/dist/index.cjs",
      "package/dist/index.d.ts",
      "package/dist/css/all.css",
      "package/README.md",
      "package/LICENSE",
      "package/CHANGELOG.md",
      "package/package.json",
    ],
    manifest: overrides?.manifest ?? {
      name: "@lcdkhoa/design-tokens",
      version: "0.1.0",
      main: "./dist/index.cjs",
      module: "./dist/index.js",
      types: "./dist/index.d.ts",
      publishConfig: { access: "public", provenance: true },
      scripts: { build: "tsup" },
    },
  };
}

function makeUi(overrides?: { files?: string[]; manifest?: Record<string, unknown> }) {
  return {
    files: overrides?.files ?? [
      "package/dist/index.js",
      "package/dist/index.cjs",
      "package/dist/index.d.ts",
      "package/dist/styles.css",
      "package/README.md",
      "package/LICENSE",
      "package/CHANGELOG.md",
      "package/THIRD_PARTY_NOTICES.md",
      "package/package.json",
    ],
    manifest: overrides?.manifest ?? {
      name: "@lcdkhoa/ui",
      version: "0.1.0",
      main: "./dist/index.cjs",
      module: "./dist/index.js",
      types: "./dist/index.d.ts",
      publishConfig: { access: "public", provenance: true },
      dependencies: { "@lcdkhoa/design-tokens": "^0.1.0" },
      scripts: { build: "vite build" },
    },
  };
}

describe("checkTarballs", () => {
  it("passes for valid design-tokens and ui tarballs", () => {
    expect(checkTarballs({ designTokens: makeTokens(), ui: makeUi() })).toEqual([]);
  });

  it("fails when CHANGELOG.md is missing", () => {
    const tokens = makeTokens({
      files: [
        "package/dist/index.js",
        "package/dist/index.cjs",
        "package/dist/index.d.ts",
        "package/README.md",
        "package/LICENSE",
        "package/package.json",
      ],
    });
    const errors = checkTarballs({ designTokens: tokens, ui: makeUi() });
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain("CHANGELOG.md");
  });

  it("fails when ui is missing THIRD_PARTY_NOTICES.md", () => {
    const ui = makeUi({
      files: [
        "package/dist/index.js",
        "package/dist/index.cjs",
        "package/dist/index.d.ts",
        "package/README.md",
        "package/LICENSE",
        "package/CHANGELOG.md",
        "package/package.json",
      ],
    });
    const errors = checkTarballs({ designTokens: makeTokens(), ui });
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain("THIRD_PARTY_NOTICES.md");
  });

  it("fails when unexpected files like src/ or .env are included", () => {
    const ui = makeUi({
      files: [
        "package/dist/index.js",
        "package/dist/index.cjs",
        "package/dist/index.d.ts",
        "package/README.md",
        "package/LICENSE",
        "package/CHANGELOG.md",
        "package/THIRD_PARTY_NOTICES.md",
        "package/package.json",
        "package/src/index.ts",
        "package/.env.local",
        "package/tsconfig.json",
      ],
    });
    const errors = checkTarballs({ designTokens: makeTokens(), ui });
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain("src/index.ts");
    expect(errors[0]).toContain(".env.local");
    expect(errors[0]).toContain("tsconfig.json");
  });

  it("fails when forbidden files appear inside dist/", () => {
    const tokens = makeTokens({
      files: [
        "package/dist/index.js",
        "package/dist/index.cjs",
        "package/dist/index.d.ts",
        "package/dist/.env.production",
        "package/dist/.npmrc",
        "package/dist/Button.stories.js",
        "package/dist/Button.test.js",
        "package/dist/Button.spec.ts",
        "package/README.md",
        "package/LICENSE",
        "package/CHANGELOG.md",
        "package/package.json",
      ],
    });
    const errors = checkTarballs({ designTokens: tokens, ui: makeUi() });
    expect(errors.some((e) => e.includes("dist/.env.production"))).toBe(true);
    expect(errors.some((e) => e.includes("dist/.npmrc"))).toBe(true);
    expect(errors.some((e) => e.includes("dist/Button.stories.js"))).toBe(true);
    expect(errors.some((e) => e.includes("dist/Button.test.js"))).toBe(true);
    expect(errors.some((e) => e.includes("dist/Button.spec.ts"))).toBe(true);
  });

  it("fails when dist/ is missing", () => {
    const tokens = makeTokens({
      files: [
        "package/README.md",
        "package/LICENSE",
        "package/CHANGELOG.md",
        "package/package.json",
      ],
    });
    const errors = checkTarballs({ designTokens: tokens, ui: makeUi() });
    expect(errors.some((e) => e.includes("dist/"))).toBe(true);
  });

  it("fails when main, module, or types file is missing from dist/", () => {
    const tokens = makeTokens({
      files: [
        "package/dist/only.js",
        "package/README.md",
        "package/LICENSE",
        "package/CHANGELOG.md",
        "package/package.json",
      ],
    });
    const errors = checkTarballs({ designTokens: tokens, ui: makeUi() });
    expect(errors.some((e) => e.includes("dist/index.cjs"))).toBe(true);
    expect(errors.some((e) => e.includes("dist/index.js"))).toBe(true);
    expect(errors.some((e) => e.includes("dist/index.d.ts"))).toBe(true);
  });

  it("fails when publishConfig is missing, wrong, or has extra keys", () => {
    const missing = makeTokens({
      manifest: { ...makeTokens().manifest, publishConfig: undefined },
    });
    expect(
      checkTarballs({ designTokens: missing, ui: makeUi() }).some((e) =>
        e.includes("publishConfig"),
      ),
    ).toBe(true);

    const wrong = makeTokens({
      manifest: {
        ...makeTokens().manifest,
        publishConfig: { access: "restricted", provenance: false },
      },
    });
    expect(
      checkTarballs({ designTokens: wrong, ui: makeUi() }).some((e) => e.includes("publishConfig")),
    ).toBe(true);

    const extra = makeTokens({
      manifest: {
        ...makeTokens().manifest,
        publishConfig: { access: "public", provenance: true, tag: "next" },
      },
    });
    expect(
      checkTarballs({ designTokens: extra, ui: makeUi() }).some((e) => e.includes("publishConfig")),
    ).toBe(true);
  });

  it("fails when private is true", () => {
    const ui = makeUi({ manifest: { ...makeUi().manifest, private: true } });
    const errors = checkTarballs({ designTokens: makeTokens(), ui });
    expect(errors.some((e) => e.includes("private"))).toBe(true);
  });

  it("fails when package names are wrong", () => {
    const tokens = makeTokens({
      manifest: { ...makeTokens().manifest, name: "@other/design-tokens" },
    });
    const ui = makeUi({ manifest: { ...makeUi().manifest, name: "@other/ui" } });
    const errors = checkTarballs({ designTokens: tokens, ui });
    expect(errors.some((e) => e.includes('"@other/design-tokens"'))).toBe(true);
    expect(errors.some((e) => e.includes('"@other/ui"'))).toBe(true);
  });

  it("fails when package versions differ or ui dependency range mismatches", () => {
    const ui = makeUi({
      manifest: {
        ...makeUi().manifest,
        version: "0.2.0",
        dependencies: { "@lcdkhoa/design-tokens": "^0.2.0" },
      },
    });
    const errors = checkTarballs({ designTokens: makeTokens(), ui });
    expect(errors.some((err) => err.includes("Version mismatch"))).toBe(true);
    expect(errors.some((err) => err.includes('expected "^0.1.0"'))).toBe(true);
  });

  it("fails when an install lifecycle script is present", () => {
    const tokens = makeTokens({
      manifest: {
        ...makeTokens().manifest,
        scripts: {
          preinstall: "echo 1",
          install: "echo 2",
          postinstall: "node evil.js",
          prepare: "echo hi",
        },
      },
    });
    const errors = checkTarballs({ designTokens: tokens, ui: makeUi() });
    expect(errors.some((err) => err.includes("preinstall"))).toBe(true);
    expect(errors.some((err) => err.includes("install"))).toBe(true);
    expect(errors.some((err) => err.includes("postinstall"))).toBe(true);
    expect(errors.some((err) => err.includes("prepare"))).toBe(true);
  });
});

describe("check-tarballs CLI", () => {
  it("exits 1 and prints errors when a tarball fails validation", () => {
    const workDir = fs.mkdtempSync(path.join(os.tmpdir(), "lcd-check-tarballs-"));
    tempDirs.push(workDir);

    const tokensTgz = makeTarballFile(
      workDir,
      "tokens.tgz",
      [
        "dist/index.js",
        "dist/index.cjs",
        "dist/index.d.ts",
        "README.md",
        "LICENSE",
        "package.json",
      ],
      makeTokens().manifest,
    );
    const uiTgz = makeTarballFile(
      workDir,
      "ui.tgz",
      [
        "dist/index.js",
        "dist/index.cjs",
        "dist/index.d.ts",
        "README.md",
        "LICENSE",
        "CHANGELOG.md",
        "THIRD_PARTY_NOTICES.md",
        "package.json",
      ],
      makeUi().manifest,
    );

    const res = spawnSync(process.execPath, [checkTarballsScript, tokensTgz, uiTgz], {
      cwd: workDir,
      encoding: "utf8",
    });
    expect(res.status).toBe(1);
    expect(res.stderr).toContain("CHANGELOG.md");
  });
});
