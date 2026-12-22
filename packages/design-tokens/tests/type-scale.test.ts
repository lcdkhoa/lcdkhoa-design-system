import { describe, expect, it } from "vitest";
import { typeCssVars } from "../src/type-scale";

describe("typeCssVars", () => {
  it("emits leading/tracking for h1-h4 and four properties for each non-display role", () => {
    const v = typeCssVars();
    expect(Object.keys(v)).toHaveLength(56);
    expect(v["--lh-type-h1-leading"]).toBe("1.15");
    expect(v["--lh-type-h1-tracking"]).toBe("-0.015em");
    expect(v["--lh-type-h4-tracking"]).toBe("normal");
    expect(v["--lh-type-body1-size"]).toBe("1.0625rem");
    expect(v["--lh-type-button-weight"]).toBe("700");
    expect(v["--lh-type-caption3-tracking"]).toBe("0.06em");
    expect(v["--lh-type-h5-tracking"]).toBe("normal");
  });
});
