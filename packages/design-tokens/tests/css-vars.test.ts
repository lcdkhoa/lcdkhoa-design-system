import { describe, expect, it } from "vitest";
import { skinCssVars } from "../src/css-vars";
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
});
