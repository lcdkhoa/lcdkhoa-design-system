import { describe, expect, it } from "vitest";
import {
  buildPagePattern,
  DEFAULT_PATTERN_INTENSITY,
  isPatternIntensity,
  PAGE_PATTERN_KEYS,
  PATTERN_INTENSITY,
  type PagePatternKey,
} from "../src/page-pattern";
import { sampleSkin } from "./helpers/sample-skin";

const KEYS: PagePatternKey[] = ["linen", "clouds", "crayon", "ruled", "chalk", "grid"];

describe("buildPagePattern", () => {
  it("derives every pattern from the skin's own ramp, never a hardcoded hex", () => {
    const recoloured = {
      ...sampleSkin.ramps,
      primary: { ...sampleSkin.ramps.primary, 600: "#ABCDEF" },
    };
    for (const key of KEYS) {
      const before = buildPagePattern(key, sampleSkin.ramps).image;
      const after = buildPagePattern(key, recoloured).image;
      expect(after, `${key} ignored the ramp`).not.toBe(before);
      expect(after, `${key} kept the old primary`).toContain("171,205,239");
    }
  });

  it("emits no image for `none` so a skin can opt out explicitly", () => {
    expect(buildPagePattern("none", sampleSkin.ramps)).toEqual({ image: "none", size: "auto" });
  });

  it("gives linen a repeating weave and ruled a 28px line rhythm", () => {
    expect(buildPagePattern("linen", sampleSkin.ramps).image).toContain(
      "repeating-linear-gradient(45deg",
    );
    expect(buildPagePattern("linen", sampleSkin.ramps).size).toBe("auto");
    expect(buildPagePattern("clouds", sampleSkin.ramps).size).toBe("100% 100%");
    expect(buildPagePattern("ruled", sampleSkin.ramps).size).toBe("100% 28px, 100% 100%");
    expect(buildPagePattern("crayon", sampleSkin.ramps).size).toBe("68px 68px");
    expect(buildPagePattern("chalk", sampleSkin.ramps).size).toBe("auto, 100% 100%");
    expect(buildPagePattern("grid", sampleSkin.ramps).size).toBe("32px 32px, 32px 32px");
  });

  it("uses the accent and premium ramps where the design calls for them", () => {
    const recoloured = {
      ...sampleSkin.ramps,
      accent: { ...sampleSkin.ramps.accent, 600: "#ABCDEF" },
      premium: { ...sampleSkin.ramps.premium, 500: "#FEDCBA" },
    };
    const crayon = buildPagePattern("crayon", recoloured).image;
    expect(crayon).toContain("171,205,239");
    expect(crayon).toContain("254,220,186");
    expect(buildPagePattern("ruled", recoloured).image).toContain("171,205,239");
  });

  it("never emits `undefined` or `NaN` inside a CSS string", () => {
    for (const key of PAGE_PATTERN_KEYS) {
      const { image, size } = buildPagePattern(key, sampleSkin.ramps);
      expect(image, key).not.toMatch(/undefined|NaN/);
      expect(size, key).not.toMatch(/undefined|NaN/);
    }
  });

  it("lists web-safe keys for page patterns", () => {
    expect([...PAGE_PATTERN_KEYS]).toEqual([
      "linen",
      "clouds",
      "crayon",
      "ruled",
      "chalk",
      "grid",
      "none",
    ]);
  });
});

describe("intensity", () => {
  it("maps the three user choices onto real opacities", () => {
    expect(PATTERN_INTENSITY).toEqual({ flat: "0", soft: "0.55", bold: "1" });
    expect(DEFAULT_PATTERN_INTENSITY).toBe("soft");
  });

  it("rejects anything that is not one of the three", () => {
    expect(isPatternIntensity("soft")).toBe(true);
    expect(isPatternIntensity("flat")).toBe(true);
    expect(isPatternIntensity("bold")).toBe(true);
    expect(isPatternIntensity("0.55")).toBe(false);
    expect(isPatternIntensity("SOFT")).toBe(false);
    expect(isPatternIntensity(null)).toBe(false);
    expect(isPatternIntensity(undefined)).toBe(false);
    expect(isPatternIntensity(0.55)).toBe(false);
  });
});
