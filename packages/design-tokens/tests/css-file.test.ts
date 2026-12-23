import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { allSkinsCss, skinCss } from "../src/css-file";
import { skinCssVars } from "../src/css-vars";
import { getSkin, SKIN_IDS } from "../src/skins/index";

describe("skinCss", () => {
  it("defines a fallback for every font variable a skin mentions", () => {
    for (const id of SKIN_IDS) {
      const css = skinCss(getSkin(id));
      for (const [, name] of css.matchAll(/var\((--font-[a-z0-9-]+)\)/g)) {
        expect(css, `${id} ${name}`).toMatch(new RegExp(`:where\\(:root\\)[^}]*${name}:\\s*'`));
      }
    }
  });

  it("writes a dark block only for skins that have one", () => {
    expect(skinCss(getSkin("nha-nho"))).not.toContain("data-lh-scheme");
    expect(skinCss(getSkin("ink-mist"))).toContain(
      '[data-lh-skin="ink-mist"][data-lh-scheme="dark"]',
    );
  });
});

describe("allSkinsCss", () => {
  it("emits font fallbacks, frame rules, and every skin block", () => {
    const skins = SKIN_IDS.map((id) => getSkin(id));
    const css = allSkinsCss(skins);
    for (const id of SKIN_IDS) {
      expect(css).toContain(`[data-lh-skin="${id}"]`);
    }
    expect(css).toContain(":where(:root)");
    expect(css).toContain('[data-lh-skin="ink-mist"][data-lh-scheme="dark"]');
  });
});

describe("tailwind.css", () => {
  it("points only at variables that exist", () => {
    const theme = readFileSync(new URL("../src/tailwind.css", import.meta.url), "utf8");
    const known = new Set(Object.keys(skinCssVars(getSkin("nha-nho"))));
    for (const [, name] of theme.matchAll(/var\((--[a-z0-9-]+)\)/g)) {
      expect(known, name).toContain(name);
    }
  });
});
