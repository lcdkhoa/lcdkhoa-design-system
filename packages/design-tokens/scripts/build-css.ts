import { copyFileSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { allSkinsCss, skinCss } from "../src/css-file";
import { getSkin, SKIN_IDS } from "../src/skins/index";

const here = dirname(fileURLToPath(import.meta.url));
const pkgRoot = resolve(here, "..");
const distCssDir = resolve(pkgRoot, "dist/css");

mkdirSync(distCssDir, { recursive: true });

const skins = SKIN_IDS.map((id) => getSkin(id));

for (const skin of skins) {
  writeFileSync(resolve(distCssDir, `${skin.id}.css`), skinCss(skin), "utf8");
}

writeFileSync(resolve(distCssDir, "all.css"), allSkinsCss(skins), "utf8");
copyFileSync(resolve(pkgRoot, "src/tailwind.css"), resolve(pkgRoot, "dist/tailwind.css"));
writeFileSync(resolve(pkgRoot, "dist/css.d.ts"), "export {};\n", "utf8");

// Runtime CJS outputs set `__esModule: true` with `default`. In TypeScript node16 CJS mode,
// `export { x as default }` triggers attw's MissingExportEquals diagnostic, while `export = { default }`
// without `__esModule: true` breaks default imports under `esModuleInterop: true`.
const skinsDistDir = resolve(pkgRoot, "dist/skins");
let rewritten = 0;
for (const file of readdirSync(skinsDistDir)) {
  if (!file.endsWith(".d.cts")) continue;
  const fullPath = resolve(skinsDistDir, file);
  const source = readFileSync(fullPath, "utf8");
  const match = source.match(/declare const (\w+): Skin;\s*export \{ \1 as default \};/);
  if (!match) {
    throw new Error(`Unexpected .d.cts shape in ${fullPath}; cannot rewrite for CJS interop.`);
  }
  const next = source.replace(
    match[0],
    `declare const _cjs: { readonly __esModule: true; readonly default: Skin };\nexport = _cjs;`,
  );
  writeFileSync(fullPath, next, "utf8");
  rewritten += 1;
}
if (rewritten !== SKIN_IDS.length) {
  throw new Error(`Expected to rewrite ${SKIN_IDS.length} skin .d.cts files, got ${rewritten}.`);
}
