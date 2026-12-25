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

  it.each(["light", "dark"] as const)(
    "applies Ink & Mist type scale overrides in %s while keeping caption default",
    (scheme) => {
      const v = skinCssVars(getSkin("ink-mist"), { scheme });
      expect(v["--lh-h1"]).toBe("3rem");
      expect(v["--lh-heading-wt-1"]).toBe("700");
      expect(v["--lh-type-h1-leading"]).toBe("1.2");
      expect(v["--lh-type-h1-tracking"]).toBe("-0.02em");
      expect(v["--lh-h2"]).toBe("2.5rem");
      expect(v["--lh-heading-wt"]).toBe("700");
      expect(v["--lh-type-h2-leading"]).toBe("1.3");
      expect(v["--lh-type-h2-tracking"]).toBe("-0.01em");
      expect(v["--lh-h3"]).toBe("2rem");
      expect(v["--lh-type-h3-leading"]).toBe("1.3");
      expect(v["--lh-type-h3-tracking"]).toBe("-0.01em");
      expect(v["--lh-h4"]).toBe("1.75rem");
      expect(v["--lh-type-h4-leading"]).toBe("1.4");
      expect(v["--lh-type-h4-tracking"]).toBe("normal");
      expect(v["--lh-type-h5-size"]).toBe("1.5rem");
      expect(v["--lh-type-h5-weight"]).toBe("700");
      expect(v["--lh-type-h5-leading"]).toBe("1.4");
      expect(v["--lh-type-h5-tracking"]).toBe("normal");
      expect(v["--lh-type-h6-size"]).toBe("1.25rem");
      expect(v["--lh-type-h6-weight"]).toBe("700");
      expect(v["--lh-type-h6-leading"]).toBe("1.5");
      expect(v["--lh-type-h6-tracking"]).toBe("normal");
      expect(v["--lh-type-body1-size"]).toBe("1rem");
      expect(v["--lh-type-body1-weight"]).toBe("400");
      expect(v["--lh-type-body1-leading"]).toBe("1.7");
      expect(v["--lh-type-body1-tracking"]).toBe("0.01em");
      expect(v["--lh-type-body2-size"]).toBe("0.9375rem");
      expect(v["--lh-type-body2-weight"]).toBe("400");
      expect(v["--lh-type-body2-leading"]).toBe("1.7");
      expect(v["--lh-type-body2-tracking"]).toBe("0.01em");
      expect(v["--lh-type-body3-size"]).toBe("0.75rem");
      expect(v["--lh-type-body3-weight"]).toBe("400");
      expect(v["--lh-type-body3-leading"]).toBe("1.6");
      expect(v["--lh-type-body3-tracking"]).toBe("normal");
      expect(v["--lh-type-caption-size"]).toBe("0.8125rem");
    },
  );

  it("lets a valid shapePatch.typeRatio override the skin heading scale", () => {
    const skin = getSkin("ink-mist");
    const patched = skinCssVars(skin, { shapePatch: { typeRatio: 1.2 } });
    expect(patched["--lh-h1"]).toBe("2.375rem");
    expect(patched["--lh-heading-wt-1"]).toBe("700");
    expect(patched["--lh-heading-wt"]).toBe("600");

    const invalid = skinCssVars(skin, {
      shapePatch: { typeRatio: 1.5 as never },
    });
    expect(invalid["--lh-h1"]).toBe("3rem");
    expect(invalid["--lh-heading-wt"]).toBe("700");

    const undef = skinCssVars(skin, { shapePatch: { typeRatio: undefined } });
    expect(undef["--lh-h1"]).toBe("3rem");
    expect(undef["--lh-heading-wt"]).toBe("700");
  });

  it("requires h2, h3 and h4 to all declare the same weight when any of them does", () => {
    for (const id of SKIN_IDS) {
      const t = getSkin(id).type;
      if (!t) continue;
      const weights = [t.h2?.weight, t.h3?.weight, t.h4?.weight];
      const declared = weights.filter((w): w is string => w !== undefined);
      if (declared.length > 0) {
        expect(declared, `${id} must declare weight on all of h2, h3, h4`).toHaveLength(3);
        expect(new Set(declared).size, `${id} h2/h3/h4 weights must match`).toBe(1);
      }
    }
  });

  it("keeps defaults and emits no undefined values when skin.type heading roles are partial or empty", () => {
    const base = getSkin("nha-nho");
    const baseVars = skinCssVars(base);
    const partialSkin = {
      ...base,
      type: {
        h1: { size: "3rem" },
        h2: {},
        h3: { leading: "1.25" },
        h4: { weight: "700" },
      },
    };
    const v = skinCssVars(partialSkin);
    for (const [k, val] of Object.entries(v)) {
      expect(val, `${k} must be defined`).toBeDefined();
      expect(val, `${k} must not be literal undefined`).not.toBe("undefined");
    }
    expect(v["--lh-h1"]).toBe("3rem");
    expect(v["--lh-heading-wt-1"]).toBe(baseVars["--lh-heading-wt-1"]);
    expect(v["--lh-h2"]).toBe(baseVars["--lh-h2"]);
    expect(v["--lh-type-h2-leading"]).toBe(baseVars["--lh-type-h2-leading"]);
    expect(v["--lh-h3"]).toBe(baseVars["--lh-h3"]);
    expect(v["--lh-type-h3-leading"]).toBe("1.25");
    expect(v["--lh-h4"]).toBe(baseVars["--lh-h4"]);
    expect(v["--lh-heading-wt"]).toBe("700");
  });
});
