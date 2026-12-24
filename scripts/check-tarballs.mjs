import { execFileSync } from "node:child_process";
import path from "node:path";
import { pathToFileURL } from "node:url";

const FORBIDDEN_SCRIPTS = ["preinstall", "install", "postinstall", "prepare"];

const BASE_REQUIRED_FILES = ["README.md", "LICENSE", "CHANGELOG.md", "package.json"];
const UI_EXTRA_REQUIRED_FILES = ["THIRD_PARTY_NOTICES.md"];

const FORBIDDEN_BASENAME_PATTERNS = [/^\.env/, /^\.npmrc$/, /\.stories\./, /\.test\./, /\.spec\./];

/**
 * Strip npm tarball `package/` prefix and normalize slashes.
 * @param {string} entry
 * @returns {string | null}
 */
function normalizeEntry(entry) {
  const cleaned = entry.replace(/\\/g, "/").replace(/^\.\//, "").trim();
  if (!cleaned || cleaned.endsWith("/")) {
    return null;
  }
  return cleaned.startsWith("package/") ? cleaned.slice("package/".length) : cleaned;
}

/**
 * @param {string} label
 * @param {string[]} rawFiles
 * @param {Record<string, unknown>} manifest
 * @param {string[]} requiredFiles
 * @returns {string[]}
 */
function checkSinglePackage(label, rawFiles, manifest, requiredFiles) {
  /** @type {string[]} */
  const errors = [];
  const files = rawFiles.map(normalizeEntry).filter((entry) => entry !== null);
  const fileSet = new Set(files);
  const allowedExact = new Set(requiredFiles);

  if (!files.some((file) => file.startsWith("dist/"))) {
    errors.push(`${label}: missing required directory "dist/".`);
  }

  for (const required of requiredFiles) {
    if (!fileSet.has(required)) {
      errors.push(`${label}: missing required file "${required}".`);
    }
  }

  const extras = files.filter((file) => !file.startsWith("dist/") && !allowedExact.has(file));
  if (extras.length > 0) {
    errors.push(`${label}: unexpected file(s): ${extras.join(", ")}.`);
  }

  const forbiddenInDist = files.filter((file) => {
    if (!file.startsWith("dist/")) return false;
    const base = path.posix.basename(file);
    return FORBIDDEN_BASENAME_PATTERNS.some((pattern) => pattern.test(base));
  });
  if (forbiddenInDist.length > 0) {
    errors.push(`${label}: forbidden file(s) inside dist/: ${forbiddenInDist.join(", ")}.`);
  }

  for (const field of ["main", "module", "types"]) {
    const value = manifest[field];
    if (typeof value === "string" && value) {
      const normalized = normalizeEntry(value);
      if (!normalized || !fileSet.has(normalized)) {
        errors.push(`${label}: "${field}" points to missing file "${normalized ?? value}".`);
      }
    }
  }

  if (manifest.private === true) {
    errors.push(`${label}: package must not have "private": true.`);
  }

  const pc = manifest.publishConfig;
  const pcKeys = pc && typeof pc === "object" && !Array.isArray(pc) ? Object.keys(pc) : null;
  if (
    !pc ||
    typeof pc !== "object" ||
    Array.isArray(pc) ||
    !pcKeys ||
    pcKeys.length !== 2 ||
    pc.access !== "public" ||
    pc.provenance !== true
  ) {
    errors.push(
      `${label}: "publishConfig" must be exactly { "access": "public", "provenance": true }.`,
    );
  }

  const scripts = manifest.scripts;
  if (scripts && typeof scripts === "object") {
    for (const scriptName of FORBIDDEN_SCRIPTS) {
      if (scriptName in scripts) {
        errors.push(`${label}: forbidden install lifecycle script "${scriptName}".`);
      }
    }
  }

  return errors;
}

/**
 * Pure validation of packed design-tokens and ui tarballs.
 * @param {{
 *   designTokens: { files: string[]; manifest: Record<string, unknown> };
 *   ui: { files: string[]; manifest: Record<string, unknown> };
 * }} input
 * @returns {string[]}
 */
export function checkTarballs({ designTokens, ui }) {
  /** @type {string[]} */
  const errors = [];

  errors.push(
    ...checkSinglePackage(
      "@lcdkhoa/design-tokens",
      designTokens.files,
      designTokens.manifest,
      BASE_REQUIRED_FILES,
    ),
  );
  errors.push(
    ...checkSinglePackage("@lcdkhoa/ui", ui.files, ui.manifest, [
      ...BASE_REQUIRED_FILES,
      ...UI_EXTRA_REQUIRED_FILES,
    ]),
  );

  const tokensName = designTokens.manifest.name;
  const uiName = ui.manifest.name;
  if (tokensName !== "@lcdkhoa/design-tokens") {
    errors.push(
      `Expected first tarball to be "@lcdkhoa/design-tokens", got "${String(tokensName)}".`,
    );
  }
  if (uiName !== "@lcdkhoa/ui") {
    errors.push(`Expected second tarball to be "@lcdkhoa/ui", got "${String(uiName)}".`);
  }

  const tokensVersion = designTokens.manifest.version;
  const uiVersion = ui.manifest.version;
  if (typeof tokensVersion !== "string" || !tokensVersion) {
    errors.push(`@lcdkhoa/design-tokens: missing or invalid version "${String(tokensVersion)}".`);
  }
  if (typeof uiVersion !== "string" || !uiVersion) {
    errors.push(`@lcdkhoa/ui: missing or invalid version "${String(uiVersion)}".`);
  }
  if (
    typeof tokensVersion === "string" &&
    tokensVersion &&
    typeof uiVersion === "string" &&
    uiVersion
  ) {
    if (tokensVersion !== uiVersion) {
      errors.push(
        `Version mismatch: "@lcdkhoa/design-tokens" is "${tokensVersion}" and "@lcdkhoa/ui" is "${uiVersion}".`,
      );
    }

    const expectedDep = `^${tokensVersion}`;
    const deps = ui.manifest.dependencies;
    const actualDep = deps && typeof deps === "object" ? deps["@lcdkhoa/design-tokens"] : undefined;
    if (actualDep !== expectedDep) {
      errors.push(
        `@lcdkhoa/ui: dependency "@lcdkhoa/design-tokens" is "${String(actualDep)}", expected "${expectedDep}".`,
      );
    }
  }

  return errors;
}

function readTarball(tarballPath) {
  const absPath = path.resolve(tarballPath);
  const cwd = path.dirname(absPath);
  const file = path.basename(absPath);

  const listing = execFileSync("tar", ["-tzf", file], {
    cwd,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });
  const files = listing
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const pkgJsonRaw = execFileSync("tar", ["-xOzf", file, "package/package.json"], {
    cwd,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });

  return {
    files,
    manifest: JSON.parse(pkgJsonRaw),
  };
}

function main() {
  const [tokensPath, uiPath] = process.argv.slice(2);
  if (!tokensPath || !uiPath) {
    console.error("Usage: node scripts/check-tarballs.mjs <design-tokens.tgz> <ui.tgz>");
    process.exit(1);
  }

  const designTokens = readTarball(tokensPath);
  const ui = readTarball(uiPath);
  const errors = checkTarballs({ designTokens, ui });

  if (errors.length > 0) {
    for (const err of errors) {
      console.error(err);
    }
    process.exit(1);
  }

  console.log(
    `Tarball check passed for ${designTokens.manifest.name}@${designTokens.manifest.version} and ${ui.manifest.name}@${ui.manifest.version}.`,
  );
}

const isDirectExecution =
  typeof process.argv[1] === "string" &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isDirectExecution) {
  main();
}
