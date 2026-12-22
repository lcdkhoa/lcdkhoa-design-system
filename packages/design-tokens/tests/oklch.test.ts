import { describe, expect, it } from "vitest";
import {
  blend,
  contrast,
  hexToRgb,
  maxChroma,
  oklchToHex,
  rgbToHex,
  srgbToOklch,
} from "../src/oklch";

describe("oklch", () => {
  it("round-trips hex -> rgb -> hex losslessly", () => {
    for (const hex of ["#000000", "#FFFFFF", "#1F5C43", "#026597", "#C2410C"]) {
      expect(rgbToHex(hexToRgb(hex))).toBe(hex);
    }
  });

  it("returns L=0 for black and L~1 for white", () => {
    expect(srgbToOklch("#000000").L).toBeCloseTo(0, 3);
    expect(srgbToOklch("#FFFFFF").L).toBeCloseTo(1, 2);
  });

  it("round-trips OkLCH -> hex -> OkLCH preserving hue and L", () => {
    const a = srgbToOklch("#1F5C43");
    const b = srgbToOklch(oklchToHex(a.L, a.C, a.h));
    expect(b.L).toBeCloseTo(a.L, 2);
    expect(b.h).toBeCloseTo(a.h, 0);
  });

  it("maxChroma stays within sRGB and higher values clamp to gamut", () => {
    const L = 0.5;
    const h = 200;
    const C = maxChroma(L, h);
    expect(C).toBeGreaterThan(0);
    const over = srgbToOklch(oklchToHex(L, C + 0.1, h));
    expect(over.C).toBeLessThan(C + 0.1);
  });

  it("contrast matches known WCAG values", () => {
    expect(contrast("#FFFFFF", "#000000")).toBeCloseTo(21, 1);
    expect(contrast("#FFFFFF", "#FFFFFF")).toBeCloseTo(1, 5);
    expect(contrast("#767676", "#FFFFFF")).toBeGreaterThanOrEqual(4.5);
    expect(contrast("#777777", "#FFFFFF")).toBeLessThan(4.6);
  });

  it("matches known WCAG ratios", () => {
    expect(contrast("#FFFFFF", "#000000")).toBeCloseTo(21, 1);
    expect(contrast("#FFFFFF", "#1E88E5")).toBeCloseTo(3.68, 2);
  });

  it("contrast is symmetric", () => {
    expect(contrast("#1F5C43", "#FFFFFF")).toBeCloseTo(contrast("#FFFFFF", "#1F5C43"), 6);
  });

  it("blend alpha=0 returns background and alpha=1 returns foreground", () => {
    expect(blend("#1F5C43", "#FFFFFF", 0)).toBe("#FFFFFF");
    expect(blend("#1F5C43", "#FFFFFF", 1)).toBe("#1F5C43");
  });

  it("blend 12% on white produces a near-white color distinct from white", () => {
    const wash = blend("#1F5C43", "#FFFFFF", 0.12);
    expect(wash).not.toBe("#FFFFFF");
    expect(contrast(wash, "#FFFFFF")).toBeLessThan(1.3);
  });
});
