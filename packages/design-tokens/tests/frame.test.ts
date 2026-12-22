import { describe, expect, it } from "vitest";
import { frameCssVars, PAGE_PAD_STEPS } from "../src/frame";

describe("frameCssVars", () => {
  it("emits the page frame", () => {
    expect(frameCssVars()).toEqual({
      "--lh-rail-w": "248px",
      "--lh-rail-w-collapsed": "72px",
      "--lh-topbar-h": "64px",
      "--lh-control-h": "36px",
      "--lh-nav-row": "40px",
      "--lh-page-max": "1440px",
      "--lh-page-pad": "16px",
    });
    expect(PAGE_PAD_STEPS).toEqual([
      { minWidth: 900, value: "24px" },
      { minWidth: 1200, value: "32px" },
    ]);
  });
});
