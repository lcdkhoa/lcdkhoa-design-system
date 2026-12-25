import { describe, expect, it } from "vitest";
import { SHAPE_VAR_NAMES, shapeCssVars } from "../src/shape";
import { inkMist } from "../src/skins/ink-mist";
import { sampleSkin as sample } from "./helpers/sample-skin";

describe("shapeCssVars", () => {
  it("resolves sample skin to the Little House default look", () => {
    expect(shapeCssVars(sample)).toEqual({
      "--lh-radius-xs": "8px",
      "--lh-radius-sm": "12px",
      "--lh-radius-md": "18px",
      "--lh-radius-lg": "24px",
      "--lh-radius-xl": "34px",
      "--lh-radius-pill": "9999px",
      "--lh-radius-btn": "12px",
      "--lh-radius-chip": "8px",
      "--lh-input-radius": "12px",
      "--lh-input-bw": "1px",
      "--lh-input-bw-focus": "2px",
      "--lh-card-border-w": "1px",
      "--lh-card-border-c": sample.semantic.divider,
      "--lh-card-shadow": "none",
      "--lh-card-bg": sample.semantic.background.paper,
      "--lh-shadow-btn": "none",
      "--lh-density": "1",
      "--lh-h1": "2.75rem",
      "--lh-h2": "2.125rem",
      "--lh-h3": "1.6875rem",
      "--lh-h4": "1.375rem",
      "--lh-heading-wt-1": "700",
      "--lh-heading-wt": "600",
    });
  });

  it("patch overrides only its own keys", () => {
    const base = shapeCssVars(sample);
    const patched = shapeCssVars(sample, { radiusScale: 0.5 });

    expect(patched["--lh-radius-xs"]).toBe("4px");
    expect(patched["--lh-radius-sm"]).toBe("6px");
    expect(patched["--lh-radius-md"]).toBe("9px");
    expect(patched["--lh-radius-lg"]).toBe("12px");
    expect(patched["--lh-radius-xl"]).toBe("17px");
    expect(patched["--lh-radius-btn"]).toBe("6px");
    expect(patched["--lh-radius-chip"]).toBe("4px");
    expect(patched["--lh-input-radius"]).toBe("6px");

    expect(patched["--lh-card-border-w"]).toBe(base["--lh-card-border-w"]);
    expect(patched["--lh-card-border-c"]).toBe(base["--lh-card-border-c"]);
    expect(patched["--lh-card-shadow"]).toBe(base["--lh-card-shadow"]);
    expect(patched["--lh-card-bg"]).toBe(base["--lh-card-bg"]);
  });

  it("treats radiusScale 0 as a real value and skips undefined fields", () => {
    const v = shapeCssVars(sample, { radiusScale: 0, density: undefined });
    expect(v["--lh-radius-md"]).toBe("0px");
    expect(v["--lh-density"]).toBe(shapeCssVars(sample)["--lh-density"]);
  });

  it("never emits MUI variables", () => {
    expect(Object.keys(shapeCssVars(sample)).filter((k) => k.startsWith("--mui-"))).toEqual([]);
  });

  it("pill buttons and chips", () => {
    const vars = shapeCssVars(sample, { buttonShape: "pill" });
    expect(vars["--lh-radius-btn"]).toBe("9999px");
    expect(vars["--lh-radius-chip"]).toBe("9999px");
  });

  it("underline inputs have no side borders", () => {
    const vars = shapeCssVars(sample, { inputStyle: "underline" });
    expect(vars["--lh-input-radius"]).toBe("0px");
    expect(vars["--lh-input-bw"]).toBe("0 0 1px 0");
    expect(vars["--lh-input-bw-focus"]).toBe("0 0 2px 0");
  });

  it("raised + hard: ink border at bw 2 and sticker shadow", () => {
    const ink = sample.ramps.neutral[900];
    const vars = shapeCssVars(sample, {
      surface: "raised",
      shadowStyle: "hard",
      borderWidth: 2,
    });
    expect(vars["--lh-card-border-w"]).toBe("2px");
    expect(vars["--lh-card-border-c"]).toBe(ink);
    expect(vars["--lh-card-shadow"]).toBe(`3px 3px 0 ${ink}`);
    expect(vars["--lh-shadow-btn"]).toBe(`2px 2px 0 ${ink}`);
  });

  it("filled cards use background.body", () => {
    const vars = shapeCssVars(sample, { surface: "filled" });
    expect(vars["--lh-card-bg"]).toBe(sample.semantic.background.body);
  });

  it("radiusScale 0 gives square corners", () => {
    const vars = shapeCssVars(sample, { radiusScale: 0 });
    expect(vars["--lh-radius-xs"]).toBe("0px");
    expect(vars["--lh-radius-sm"]).toBe("0px");
    expect(vars["--lh-radius-md"]).toBe("0px");
    expect(vars["--lh-radius-lg"]).toBe("0px");
    expect(vars["--lh-radius-xl"]).toBe("0px");
    expect(vars["--lh-radius-btn"]).toBe("0px");
    expect(vars["--lh-radius-chip"]).toBe("0px");
    expect(vars["--lh-input-radius"]).toBe("0px");
    expect(vars["--lh-radius-pill"]).toBe("9999px");
  });

  it("SHAPE_VAR_NAMES lists exactly the emitted keys", () => {
    const keys = Object.keys(shapeCssVars(sample)).sort();
    expect([...SHAPE_VAR_NAMES].sort()).toEqual(keys);
    expect(SHAPE_VAR_NAMES.length).toBe(keys.length);
  });

  it("outlined cards keep a 1px line border even at borderWidth 0", () => {
    const outlined = shapeCssVars(sample, { surface: "outlined", borderWidth: 0 });
    expect(outlined["--lh-card-border-w"]).toBe("1px");
    expect(outlined["--lh-card-border-c"]).toBe(sample.semantic.divider);

    const raised = shapeCssVars(sample, { surface: "raised", borderWidth: 0 });
    expect(raised["--lh-card-border-w"]).toBe("0px");
    expect(raised["--lh-card-border-c"]).toBe("transparent");
  });

  it("hard shadow turns a 1px border ink", () => {
    const ink = sample.ramps.neutral[900];
    const vars = shapeCssVars(sample, {
      surface: "raised",
      borderWidth: 1,
      shadowStyle: "hard",
    });
    expect(vars["--lh-card-border-c"]).toBe(ink);
    expect(vars["--lh-card-border-w"]).toBe("1px");
    expect(vars["--lh-card-shadow"]).toBe(`3px 3px 0 ${ink}`);
    expect(vars["--lh-shadow-btn"]).toBe(`2px 2px 0 ${ink}`);
  });

  it.each([
    {
      typeRatio: 1.2 as const,
      h: ["2.375rem", "2rem", "1.625rem", "1.375rem"],
      wt1: "700",
      wt: "600",
    },
    {
      typeRatio: 1.333 as const,
      h: ["3.25rem", "2.4375rem", "1.8125rem", "1.375rem"],
      wt1: "800",
      wt: "700",
    },
  ])("typeRatio $typeRatio sets heading scale and weights", ({ typeRatio, h, wt1, wt }) => {
    const vars = shapeCssVars(sample, { typeRatio });
    expect(vars["--lh-h1"]).toBe(h[0]);
    expect(vars["--lh-h2"]).toBe(h[1]);
    expect(vars["--lh-h3"]).toBe(h[2]);
    expect(vars["--lh-h4"]).toBe(h[3]);
    expect(vars["--lh-heading-wt-1"]).toBe(wt1);
    expect(vars["--lh-heading-wt"]).toBe(wt);
  });

  it("falls back to the skin's shape values when patch fields are invalid", () => {
    const badPatch = {
      typeRatio: 1.3,
      density: "x",
      radiusScale: Number.NaN,
    } as unknown as Parameters<typeof shapeCssVars>[1];
    expect(shapeCssVars(sample, badPatch)).toEqual(shapeCssVars(sample));
  });

  it("applies skin.type heading overrides in shapeCssVars unless typeRatio is patched", () => {
    const scaled = shapeCssVars(inkMist, { radiusScale: 0.5 });
    expect(scaled["--lh-h1"]).toBe("3rem");
    expect(scaled["--lh-h2"]).toBe("2.5rem");
    expect(scaled["--lh-h3"]).toBe("2rem");
    expect(scaled["--lh-h4"]).toBe("1.75rem");
    expect(scaled["--lh-heading-wt-1"]).toBe("700");
    expect(scaled["--lh-heading-wt"]).toBe("700");

    const patched = shapeCssVars(inkMist, { typeRatio: 1.2 });
    expect(patched["--lh-h1"]).toBe("2.375rem");
    expect(patched["--lh-heading-wt-1"]).toBe("700");
    expect(patched["--lh-heading-wt"]).toBe("600");
  });
});
