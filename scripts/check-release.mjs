import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const TAG_PATTERN = /^v\d+\.\d+\.\d+$/;
const RELEASE_REF = "origin/release/publish";
const PACKAGE_JSON_PATHS = ["packages/design-tokens/package.json", "packages/ui/package.json"];

/**
 * Pure validation of a release tag against package versions and release branch ancestry.
 * @param {{ tag: string; versions: Record<string, string>; isOnReleaseBranch: boolean }} input
 * @returns {string[]}
 */
export function checkRelease({ tag, versions, isOnReleaseBranch }) {
  /** @type {string[]} */
  const errors = [];

  if (!TAG_PATTERN.test(tag)) {
    errors.push(
      `Invalid tag "${tag}": expected format vX.Y.Z with no suffix (e.g. v0.1.0); prerelease suffixes would be published under "latest".`,
    );
  } else {
    const expectedVersion = tag.slice(1);
    for (const [name, version] of Object.entries(versions)) {
      if (version !== expectedVersion) {
        errors.push(
          `Package "${name}" has version "${version}", expected "${expectedVersion}" to match tag "${tag}".`,
        );
      }
    }
  }

  if (!isOnReleaseBranch) {
    errors.push(
      `Tagged commit for "${tag}" is not an ancestor of ${RELEASE_REF}. Merge main into release/publish and tag a commit on that branch.`,
    );
  }

  return errors;
}

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function runGit(args) {
  return execFileSync("git", args, {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  }).trim();
}

function refExists(ref) {
  try {
    execFileSync("git", ["rev-parse", "--verify", "--quiet", ref], {
      stdio: "ignore",
    });
    return true;
  } catch {
    return false;
  }
}

function main() {
  const tag = process.env.GITHUB_REF_NAME ?? "";
  if (!tag) {
    console.error("GITHUB_REF_NAME is missing or empty.");
    process.exit(1);
  }

  if (!refExists(RELEASE_REF)) {
    console.error(
      `Ref "${RELEASE_REF}" is missing. Fetch the full history and release branch (fetch-depth: 0) before running check-release.`,
    );
    process.exit(1);
  }

  const tagRef = `refs/tags/${tag}^{commit}`;
  const commit = refExists(tagRef) ? runGit(["rev-parse", tagRef]) : runGit(["rev-parse", "HEAD"]);

  let isOnReleaseBranch = false;
  try {
    execFileSync("git", ["merge-base", "--is-ancestor", commit, RELEASE_REF], {
      stdio: "ignore",
    });
    isOnReleaseBranch = true;
  } catch (error) {
    if (error && typeof error === "object" && "status" in error && error.status === 1) {
      isOnReleaseBranch = false;
    } else {
      throw error;
    }
  }

  /** @type {Record<string, string>} */
  const versions = {};
  for (const relPath of PACKAGE_JSON_PATHS) {
    const pkg = readJson(path.resolve(process.cwd(), relPath));
    versions[pkg.name] = pkg.version;
  }

  const errors = checkRelease({ tag, versions, isOnReleaseBranch });
  if (errors.length > 0) {
    for (const err of errors) {
      console.error(err);
    }
    process.exit(1);
  }

  console.log(`Release check passed for ${tag} (${Object.keys(versions).join(", ")}).`);
}

const isDirectExecution =
  typeof process.argv[1] === "string" &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isDirectExecution) {
  main();
}
