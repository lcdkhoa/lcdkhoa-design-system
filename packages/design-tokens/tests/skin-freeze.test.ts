import { describe, expect, it } from "vitest";
import { skinCssVars } from "../src/css-vars";
import { getSkin } from "../src/skins/index";
import type { Scheme } from "../src/types";
import fixture from "./fixtures/skin-css-vars-0.2.0.json";

const SIX_SKINS = ["nha-nho", "hoc-vui", "hop-mau", "muc-tim", "bang-xanh", "tia-sang"] as const;

type SkinFixture = Partial<Record<Scheme, Record<string, string>>>;
const FROZEN: Record<string, SkinFixture> = fixture;

describe("skin freeze (0.2.0)", () => {
  it.each(SIX_SKINS)("%s keeps every 0.2.0 CSS variable unchanged", (id) => {
    const skin = getSkin(id);
    const saved = FROZEN[id];
    expect(saved, `missing fixture for ${id}`).toBeDefined();
    if (!saved) return;

    const schemes: Scheme[] = skin.dark ? ["light", "dark"] : ["light"];
    expect(Object.keys(saved).sort()).toEqual([...schemes].sort());

    for (const scheme of schemes) {
      const expected = saved[scheme];
      expect(expected, `missing ${id}/${scheme} in fixture`).toBeDefined();
      if (!expected) return;
      expect(expected["--lh-type-body1-size"]).toBeDefined();

      const actual = skinCssVars(skin, { scheme });
      for (const [key, value] of Object.entries(expected)) {
        expect(actual[key], `${id}/${scheme} ${key}`).toBe(value);
      }
      for (const key of Object.keys(actual)) {
        if (!(key in expected)) {
          expect(
            key.startsWith("--lh-type-overline-"),
            `${id}/${scheme} unexpected new key ${key}`,
          ).toBe(true);
        }
      }
    }
  });
});
