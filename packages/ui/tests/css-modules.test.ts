import { describe, expect, it } from "vitest";
import { transformCssModule } from "../scripts/css-modules";

describe("transformCssModule :global()", () => {
  it("ignores closing parentheses inside strings and comments", () => {
    const input = `.root :global([data-x="a)b"] /* c)d */ .other) { color: red; }`;
    const result = transformCssModule(input, "ModernTest.module.css");
    expect(result.css).toBe(`.lcd-ModernTest-root [data-x="a)b"] /* c)d */ .other { color: red; }`);
  });

  it("throws when :global( is not closed", () => {
    expect(() =>
      transformCssModule(`.root :global(.other { color: red; }`, "ModernTest.module.css"),
    ).toThrow(/Unclosed :global\(/);
  });
});
