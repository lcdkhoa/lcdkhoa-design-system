import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, "..");
const pkgDir = resolve(repoRoot, "packages/design-tokens");
const isWin = process.platform === "win32";
const npmCmd = isWin ? "npm.cmd" : "npm";

function runNpm(args, cwd) {
  return execFileSync(npmCmd, args, {
    cwd,
    encoding: "utf8",
    shell: isWin,
    stdio: ["ignore", "pipe", "pipe"],
  });
}

const tempDir = mkdtempSync(join(tmpdir(), "lcdkhoa-tokens-smoke-"));

try {
  // Pack into the temp folder and inspect tarball contents.
  const packOut = runNpm(["pack", "--json", "--pack-destination", tempDir], pkgDir);
  const packInfo = JSON.parse(packOut);
  assert.ok(Array.isArray(packInfo) && packInfo[0]?.filename, "Expected npm pack JSON output");
  const tgzPath = join(tempDir, packInfo[0].filename);

  const files = packInfo[0].files.map((f) => f.path);
  for (const file of files) {
    assert.ok(!file.startsWith("src/"), `Tarball must not contain src/: ${file}`);
    assert.ok(!file.startsWith("tests/"), `Tarball must not contain tests/: ${file}`);
    assert.ok(!/(^|\/)\.env/.test(file), `Tarball must not contain .env*: ${file}`);
  }

  // Install the tarball in an isolated temp project with --ignore-scripts.
  const appDir = join(tempDir, "app");
  mkdirSync(appDir, { recursive: true });
  writeFileSync(
    join(appDir, "package.json"),
    JSON.stringify({ name: "smoke-app", private: true, type: "module" }, null, 2),
    "utf8",
  );
  runNpm(["install", "--ignore-scripts", "--no-audit", "--no-fund", tgzPath], appDir);

  const installedPkgDir = join(appDir, "node_modules/@lcdkhoa/design-tokens");
  const installedPkg = JSON.parse(readFileSync(join(installedPkgDir, "package.json"), "utf8"));
  assert.equal(
    Object.keys(installedPkg.dependencies ?? {}).length,
    0,
    "dependencies must be empty",
  );
  assert.equal(
    Object.keys(installedPkg.peerDependencies ?? {}).length,
    0,
    "peerDependencies must be empty",
  );

  // Verify installed directory does not leak src/, tests/, or .env*.
  const topEntries = readdirSync(installedPkgDir);
  assert.ok(!topEntries.includes("src"), "Installed package must not contain src/");
  assert.ok(!topEntries.includes("tests"), "Installed package must not contain tests/");
  assert.ok(
    !topEntries.some((name) => name.startsWith(".env")),
    "Installed package must not contain .env*",
  );

  // Verify bare-specifier ESM import, CJS require, and CSS subpath resolution inside appDir.
  writeFileSync(
    join(appDir, "check.mjs"),
    [
      'import assert from "node:assert/strict";',
      'import { createRequire } from "node:module";',
      'import { getSkin } from "@lcdkhoa/design-tokens";',
      'import inkMist from "@lcdkhoa/design-tokens/skins/ink-mist";',
      'assert.equal(getSkin("ink-mist").id, "ink-mist", "ESM getSkin failed");',
      'assert.equal(inkMist.id, "ink-mist", "ESM skin subpath failed");',
      "const req = createRequire(import.meta.url);",
      'const cjs = req("@lcdkhoa/design-tokens");',
      'assert.equal(cjs.getSkin("ink-mist").id, "ink-mist", "CJS getSkin failed");',
      'const cjsInkMist = req("@lcdkhoa/design-tokens/skins/ink-mist");',
      'assert.equal(cjsInkMist.default.id, "ink-mist", "CJS skin subpath failed");',
      'const cssPath = req.resolve("@lcdkhoa/design-tokens/css/ink-mist.css");',
      'assert.ok(cssPath.endsWith("ink-mist.css"), `Unexpected CSS path: ${cssPath}`);',
    ].join("\n"),
    "utf8",
  );
  execFileSync(process.execPath, [join(appDir, "check.mjs")], {
    cwd: appDir,
    stdio: "inherit",
  });

  // Verify TypeScript side-effect CSS imports under bundler and nodenext resolution.
  const tscBin = resolve(repoRoot, "node_modules/typescript/bin/tsc");
  writeFileSync(
    join(appDir, "css-imports.ts"),
    [
      'import "@lcdkhoa/design-tokens/css/all.css";',
      'import "@lcdkhoa/design-tokens/tailwind.css";',
      "",
    ].join("\n"),
    "utf8",
  );
  for (const moduleResolution of ["bundler", "nodenext"]) {
    const moduleMode = moduleResolution === "nodenext" ? "nodenext" : "esnext";
    execFileSync(
      process.execPath,
      [
        tscBin,
        "--noEmit",
        "--noUncheckedSideEffectImports",
        "--module",
        moduleMode,
        "--moduleResolution",
        moduleResolution,
        join(appDir, "css-imports.ts"),
      ],
      {
        cwd: appDir,
        stdio: "inherit",
      },
    );
  }

  // Verify CJS default import typing and runtime under node16 + esModuleInterop.
  const cjsOutDir = join(appDir, "cjs-out");
  writeFileSync(
    join(appDir, "skin-cjs.cts"),
    [
      'import type { Skin } from "@lcdkhoa/design-tokens";',
      'import inkMist from "@lcdkhoa/design-tokens/skins/ink-mist";',
      "const skin: Skin = inkMist;",
      'if (skin.id !== "ink-mist") {',
      "  throw new Error(`CJS esModuleInterop default import failed: got ${skin.id}`);",
      "}",
      "",
    ].join("\n"),
    "utf8",
  );
  execFileSync(
    process.execPath,
    [
      tscBin,
      "--module",
      "node16",
      "--moduleResolution",
      "node16",
      "--esModuleInterop",
      "--strict",
      "--outDir",
      cjsOutDir,
      join(appDir, "skin-cjs.cts"),
    ],
    {
      cwd: appDir,
      stdio: "inherit",
    },
  );
  execFileSync(process.execPath, [join(cjsOutDir, "skin-cjs.cjs")], {
    cwd: appDir,
    stdio: "inherit",
  });

  console.log(
    "smoke-pack passed: ESM, CJS (including node16 esModuleInterop), CSS export, TypeScript CSS imports, and tarball contents verified.",
  );
} finally {
  rmSync(tempDir, { recursive: true, force: true });
}
