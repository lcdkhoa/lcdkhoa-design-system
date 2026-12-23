import { describe, expect, it } from "vitest";
import { checkTarballs } from "../check-tarballs.mjs";

function makeTokens(overrides?: { files?: string[]; manifest?: Record<string, unknown> }) {
  return {
    files: overrides?.files ?? [
      "package/dist/index.js",
      "package/dist/css/all.css",
      "package/README.md",
      "package/LICENSE",
      "package/CHANGELOG.md",
      "package/package.json",
    ],
    manifest: overrides?.manifest ?? {
      name: "@lcdkhoa/design-tokens",
      version: "0.1.0",
      scripts: { build: "tsup" },
    },
  };
}

function makeUi(overrides?: { files?: string[]; manifest?: Record<string, unknown> }) {
  return {
    files: overrides?.files ?? [
      "package/dist/index.js",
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
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain("dist/");
  });

  it("fails when package versions differ or ui dependency range mismatches", () => {
    const ui = makeUi({
      manifest: {
        name: "@lcdkhoa/ui",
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
        name: "@lcdkhoa/design-tokens",
        version: "0.1.0",
        scripts: { postinstall: "node evil.js", prepare: "echo hi" },
      },
    });
    const errors = checkTarballs({ designTokens: tokens, ui: makeUi() });
    expect(errors.some((err) => err.includes("postinstall"))).toBe(true);
    expect(errors.some((err) => err.includes("prepare"))).toBe(true);
  });
});
