import { describe, expect, it } from "vitest";
import { typeCssVars } from "../src/type-scale";

describe("typeCssVars", () => {
  it("emits four properties for each text role", () => {
    const v = typeCssVars();
    expect(Object.keys(v)).toHaveLength(48);
    expect(v["--lh-type-body1-size"]).toBe("1.0625rem");
    expect(v["--lh-type-button-weight"]).toBe("700");
    expect(v["--lh-type-caption3-tracking"]).toBe("0.06em");
    expect(v["--lh-type-h5-tracking"]).toBe("normal");
  });
});
