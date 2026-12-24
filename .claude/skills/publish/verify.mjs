// Usage: node .claude/skills/publish/verify.mjs X.Y.Z <commit sha>
// Exit 0: all good. 1: npm serves something else. 3: not visible on npm yet.
// Checks that npm serves both packages at that version, built by publish.yml from that commit.
/* global Buffer, console, fetch, process */
const [version, commit] = process.argv.slice(2);
if (!/^\d+\.\d+\.\d+$/.test(version ?? "") || !/^[0-9a-f]{40}$/.test(commit ?? "")) {
  console.error("Usage: node verify.mjs X.Y.Z <full 40-character commit sha>");
  process.exit(2);
}

const REGISTRY = "https://registry.npmjs.org";
const SLSA = "https://slsa.dev/provenance/v1";
let failed = false;
let waiting = false;

function check(label, actual, expected) {
  const ok = actual === expected;
  if (!ok) failed = true;
  console.log(`${ok ? "ok  " : "FAIL"} ${label}: ${actual}${ok ? "" : ` (expected ${expected})`}`);
}

async function getJson(url) {
  const response = await fetch(url, { headers: { "cache-control": "no-cache" } });
  return response.ok ? response.json() : null;
}

for (const name of ["@lcdkhoa/design-tokens", "@lcdkhoa/ui"]) {
  const path = name.replace("/", "%2f");
  const doc = await getJson(`${REGISTRY}/${path}`);
  if (!doc?.versions?.[version]) {
    waiting = true;
    console.log(`WAIT ${name}@${version} is not on npm yet`);
    continue;
  }
  console.log(`ok   ${name} published: ${version}`);
  check(`${name} latest`, doc["dist-tags"]?.latest, version);

  const found = await getJson(`${REGISTRY}/-/npm/v1/attestations/${path}@${version}`);
  const slsa = found?.attestations?.find((item) => item.predicateType === SLSA);
  if (!slsa) {
    waiting = true;
    console.log(`WAIT ${name}@${version} has no provenance on npm yet`);
    continue;
  }
  const build = JSON.parse(Buffer.from(slsa.bundle.dsseEnvelope.payload, "base64").toString())
    .predicate.buildDefinition;
  const workflow = build?.externalParameters?.workflow;
  check(`${name} workflow`, workflow?.path, ".github/workflows/publish.yml");
  check(`${name} tag`, workflow?.ref, `refs/tags/v${version}`);
  check(`${name} commit`, build?.resolvedDependencies?.[0]?.digest?.gitCommit, commit);
}

process.exit(failed ? 1 : waiting ? 3 : 0);
