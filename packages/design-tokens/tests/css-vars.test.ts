import { describe, expect, it } from "vitest";
import { skinCssVars } from "../src/css-vars";
import { contrast } from "../src/oklch";
import { getSkin, SKIN_IDS } from "../src/skins/index";
import expected from "./fixtures/littlehouse-css-vars.json";

describe("skinCssVars", () => {
  it.each(Object.keys(expected))("%s keeps every Little House value", (id) => {
    expect(skinCssVars(getSkin(id))).toMatchObject(expected[id as keyof typeof expected]);
  });

  it("emits the same variable names for every skin and scheme", () => {
    const base = Object.keys(skinCssVars(getSkin("nha-nho"))).sort();
    for (const id of SKIN_IDS) {
      for (const scheme of ["light", "dark"] as const) {
        expect(Object.keys(skinCssVars(getSkin(id), { scheme })).sort()).toEqual(base);
      }
    }
  });

  it("ignores dark on a light-only skin", () => {
    const s = getSkin("nha-nho");
    expect(skinCssVars(s, { scheme: "dark" })).toEqual(skinCssVars(s));
  });

  it("has no undefined, NaN, MUI or lesson variable", () => {
    for (const id of SKIN_IDS) {
      for (const [k, v] of Object.entries(skinCssVars(getSkin(id), { scheme: "dark" }))) {
        expect(k).not.toMatch(/^--mui-|^--lh-lesson/);
        expect(v).toMatch(/\S/);
        expect(v).not.toMatch(/undefined|NaN/);
      }
    }
  });

  it("switches Ink & Mist surfaces and overlays in dark", () => {
    const v = skinCssVars(getSkin("ink-mist"), { scheme: "dark" });
    expect(v["--lh-surface-card"]).toBe("#161B22");
    expect(v["--lh-tooltip-bg"]).toBe("#161B22");
    expect(v["--lh-hairline"]).toBe("rgba(255,255,255,0.08)");
  });

  it("keeps white text readable across all Ink & Mist dark auth gradient stops", () => {
    const v = skinCssVars(getSkin("ink-mist"), { scheme: "dark" });
    const stops = v["--lh-auth-gradient"]!.match(/#[0-9A-Fa-f]{6}/g);
    expect(stops).toHaveLength(3);
    for (const stop of stops!) {
      expect(contrast("#FFFFFF", stop)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("emits floating layer elevation, z-index, and input border tokens", () => {
    const nha = skinCssVars(getSkin("nha-nho"));
    expect(nha["--lh-elevation-3"]).toBe(
      "0px 3px 6.6px rgba(28,36,28,0.076), 0px 2px 3px rgba(28,36,28,0.048)",
    );
    expect(nha["--lh-elevation-8"]).toBe(
      "0px 8px 17.6px rgba(28,36,28,0.136), 0px 4px 8px rgba(28,36,28,0.078)",
    );
    expect(nha["--lh-z-popup"]).toBe("1300");
    expect(nha["--lh-z-tooltip"]).toBe("1500");
    expect(nha["--lh-input-border"]).toBe("rgba(0,0,0,0.23)");

    const dark = skinCssVars(getSkin("ink-mist"), { scheme: "dark" });
    expect(dark["--lh-input-border"]).toBe("rgba(255,255,255,0.23)");
    expect(dark["--lh-z-popup"]).toBe("1300");
    expect(dark["--lh-z-tooltip"]).toBe("1500");
  });

  it("emits overlay shadows and layers", () => {
    const nha = skinCssVars(getSkin("nha-nho"));
    expect(nha["--lh-elevation-6"]).toBe(
      "0px 6px 13.2px rgba(28,36,28,0.112), 0px 3px 6px rgba(28,36,28,0.066)",
    );
    expect(nha["--lh-elevation-16"]).toBe(
      "0px 16px 35.2px rgba(28,36,28,0.232), 0px 8px 16px rgba(28,36,28,0.126)",
    );
    expect(nha["--lh-shadow-dialog"]).toBe("0 12px 40px rgba(31,92,67,0.18)");
    expect(nha["--lh-shadow-toast"]).toBe("0 10px 32px rgba(0,0,0,0.28)");
    expect(nha["--lh-scrim"]).toBe("rgba(0,0,0,0.5)");
    expect([
      nha["--lh-z-drawer"],
      nha["--lh-z-popup"],
      nha["--lh-z-overlay"],
      nha["--lh-z-toast"],
      nha["--lh-z-tooltip"],
    ]).toEqual(["1200", "1300", "1301", "1400", "1500"]);
  });

  it("emits foil gradients with accessible stops and preserves nha-nho warning foil", () => {
    const nha = skinCssVars(getSkin("nha-nho"));
    expect(nha["--lh-foil-warning"]).toBe("linear-gradient(160deg, #E1B966, #C99339)");

    for (const id of SKIN_IDS) {
      const skin = getSkin(id);
      const schemes = skin.dark ? (["light", "dark"] as const) : (["light"] as const);
      for (const scheme of schemes) {
        const v = skinCssVars(skin, { scheme });
        for (const tone of ["primary", "warning"] as const) {
          const foil = v[`--lh-foil-${tone}`]!;
          const stops = foil.match(/#[0-9A-Fa-f]{6}/g);
          expect(stops, `${id}/${scheme}/${tone} foil stops`).toHaveLength(2);
          for (const stop of stops!) {
            expect(contrast(v[`--lh-tone-${tone}-on`]!, stop)).toBeGreaterThanOrEqual(4.5);
          }
        }
      }
    }
  });
});
