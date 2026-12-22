import { copyFileSync, mkdirSync, writeFileSync } from "node:fs";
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
