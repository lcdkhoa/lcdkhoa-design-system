import { describe, expect, it } from "vitest";
import { skinCssVars, TONES } from "../src/css-vars";
import { blend, contrast, rgbToHex } from "../src/oklch";
import { getSkin, SKIN_IDS } from "../src/skins/index";
import type { Scheme } from "../src/types";

// Values inherited from Little House. Changing them changes its look, so they need the owner's yes.
const KNOWN_LOW: Record<string, number> = {
  "nha-nho/light/warning/on-hover": 2.47,
  "hoc-vui/light/warning/on-hover": 2.15,
  "hop-mau/light/warning/on-hover": 2.3,
  "muc-tim/light/warning/on-hover": 2.47,
  "bang-xanh/light/warning/on-hover": 2.54,
  "tia-sang/light/warning/on-hover": 2.52,
  "tia-sang/light/primary/text-soft@raised": 4.42,
  "tia-sang/light/info/text-soft@raised": 4.42,
};

const SURFACES = [
  ["card", "--lh-surface-card"],
  ["page", "--lh-surface-page"],
  ["raised", "--lh-surface-raised"],
] as const;

function parseRgba(value: string): { hex: string; alpha: number } {
  const m = /^rgba\(\s*(\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\s*\)$/.exec(value);
  if (!m) throw new Error(`Expected rgba() value, got: ${value}`);
  return {
    hex: rgbToHex([Number(m[1]) / 255, Number(m[2]) / 255, Number(m[3]) / 255]),
    alpha: Number(m[4]),
  };
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

describe("contrast matrix", () => {
  it("matches the exact set of known low-contrast pairs across every skin and scheme", () => {
    const low: Record<string, number> = {};

    const check = (key: string, fg: string, bg: string, min: number) => {
      const ratio = contrast(fg, bg);
      if (ratio < min) {
        low[key] = round2(ratio);
      }
    };

    for (const id of SKIN_IDS) {
      const skin = getSkin(id);
      const schemes: Scheme[] = skin.dark ? ["light", "dark"] : ["light"];

      for (const scheme of schemes) {
        const v = skinCssVars(skin, { scheme });
        const prefix = `${id}/${scheme}`;

        for (const tone of TONES) {
          const fill = v[`--lh-tone-${tone}-fill`]!;
          const fillHover = v[`--lh-tone-${tone}-fill-hover`]!;
          const on = v[`--lh-tone-${tone}-on`]!;
          const text = v[`--lh-tone-${tone}-text`]!;
          const soft = parseRgba(v[`--lh-tone-${tone}-soft`]!);

          check(`${prefix}/${tone}/on-fill`, on, fill, 4.5);
          check(`${prefix}/${tone}/on-hover`, on, fillHover, 4.5);

          for (const [surfaceName, surfaceVar] of SURFACES) {
            const bg = v[surfaceVar]!;
            check(`${prefix}/${tone}/text@${surfaceName}`, text, bg, 4.5);
            check(
              `${prefix}/${tone}/text-soft@${surfaceName}`,
              text,
              blend(soft.hex, bg, soft.alpha),
              4.5,
            );
          }
        }

        for (const [surfaceName, surfaceVar] of SURFACES) {
          const bg = v[surfaceVar]!;
          check(`${prefix}/text-primary@${surfaceName}`, v["--lh-text-primary"]!, bg, 4.5);
          check(`${prefix}/text-secondary@${surfaceName}`, v["--lh-text-secondary"]!, bg, 4.5);
        }

        check(`${prefix}/focus-ring@card`, v["--lh-focus-ring"]!, v["--lh-surface-card"]!, 3);
      }
    }

    expect(low).toEqual(KNOWN_LOW);
  });
});
