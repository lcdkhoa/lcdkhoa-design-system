import { describe, expect, it } from "vitest";
import { typeCssVars } from "../src/type-scale";

describe("typeCssVars", () => {
  it("emits leading/tracking for h1-h4 and four properties for each non-display role", () => {
    const v = typeCssVars();
    expect(Object.keys(v)).toHaveLength(60);
    expect(v["--lh-type-h1-leading"]).toBe("1.15");
    expect(v["--lh-type-h1-tracking"]).toBe("-0.015em");
    expect(v["--lh-type-h4-tracking"]).toBe("normal");
    expect(v["--lh-type-body1-size"]).toBe("1.0625rem");
    expect(v["--lh-type-button-weight"]).toBe("700");
    expect(v["--lh-type-overline-size"]).toBe("0.75rem");
    expect(v["--lh-type-overline-weight"]).toBe("600");
    expect(v["--lh-type-overline-leading"]).toBe("1.6");
    expect(v["--lh-type-overline-tracking"]).toBe("0.08em");
    expect(v["--lh-type-caption3-tracking"]).toBe("0.06em");
    expect(v["--lh-type-h5-tracking"]).toBe("normal");
  });

  it("overrides only declared fields and keeps defaults for the rest", () => {
    const base = typeCssVars();
    const v = typeCssVars({ body1: { size: "1rem" }, h1: { leading: "1.2" } });
    expect(Object.keys(v)).toHaveLength(60);
    expect(v["--lh-type-body1-size"]).toBe("1rem");
    expect(v["--lh-type-body1-weight"]).toBe(base["--lh-type-body1-weight"]);
    expect(v["--lh-type-body1-leading"]).toBe(base["--lh-type-body1-leading"]);
    expect(v["--lh-type-body1-tracking"]).toBe(base["--lh-type-body1-tracking"]);
    expect(v["--lh-type-h1-leading"]).toBe("1.2");
    expect(v["--lh-type-h1-tracking"]).toBe(base["--lh-type-h1-tracking"]);
    for (const val of Object.values(v)) {
      expect(val).toBeDefined();
      expect(val).not.toBe("undefined");
    }
  });
});
