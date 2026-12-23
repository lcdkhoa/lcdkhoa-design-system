import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const rootDir = process.cwd();
const pkg = JSON.parse(fs.readFileSync(path.join(rootDir, "package.json"), "utf8"));
const pwVersion = pkg.devDependencies?.["@playwright/test"];
if (!pwVersion) {
  console.error("Missing devDependency @playwright/test in package.json.");
  process.exit(1);
}

const image = `mcr.microsoft.com/playwright:v${pwVersion}-noble`;
const isCheck = process.argv.includes("--check");
const playwrightArgs = isCheck
  ? "npx playwright test tests/browser/visual.spec.ts --workers=4"
  : "npx playwright test tests/browser/visual.spec.ts --update-snapshots --workers=4";

const dockerCheck = spawnSync("docker", ["info"], { stdio: "ignore" });
if (dockerCheck.status !== 0) {
  console.error(
    "Docker is not running or not installed. Start Docker Desktop and try again.\n" +
      `Snapshots must be generated inside ${image}.`,
  );
  process.exit(1);
}

const innerCmd = [
  "npm ci --ignore-scripts",
  "npm run build",
  "npm run build-storybook",
  playwrightArgs,
].join(" && ");

const dockerArgs = [
  "run",
  "--rm",
  "-e",
  "HOME=/root",
  "-e",
  "CI=1",
  "-v",
  `${rootDir}:/work`,
  "-v",
  "lcd-ds-node-modules:/work/node_modules",
  "-v",
  "lcd-ds-tokens-node-modules:/work/packages/design-tokens/node_modules",
  "-v",
  "lcd-ds-ui-node-modules:/work/packages/ui/node_modules",
  "-w",
  "/work",
  image,
  "sh",
  "-lc",
  innerCmd,
];

console.log(`${isCheck ? "Checking" : "Updating"} visual snapshots inside ${image} (workers=4)...`);
const result = spawnSync("docker", dockerArgs, { stdio: "inherit" });
process.exit(result.status ?? 1);
