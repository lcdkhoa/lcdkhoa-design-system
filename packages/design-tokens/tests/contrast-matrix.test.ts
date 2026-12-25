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
  const m = /^rgba?\(\s*(\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\s*\)$/.exec(value);
  if (!m) throw new Error(`Expected rgb()/rgba() value, got: ${value}`);
  return {
    hex: rgbToHex([Number(m[1]) / 255, Number(m[2]) / 255, Number(m[3]) / 255]),
    alpha: m[4] === undefined ? 1 : Number(m[4]),
  };
}

function blendColor(fgValue: string, bg: string): string {
  if (fgValue.startsWith("#")) return fgValue;
  const parsed = parseRgba(fgValue);
  return blend(parsed.hex, bg, parsed.alpha);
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

        for (const foilTone of ["primary", "warning"] as const) {
          const foil = v[`--lh-foil-${foilTone}`]!;
          const on = v[`--lh-tone-${foilTone}-on`]!;
          const stops = foil.match(/#[0-9A-Fa-f]{6}/g) ?? [];
          for (const [i, stop] of stops.entries()) {
            check(`${prefix}/foil-${foilTone}/on-stop${i}`, on, stop, 4.5);
          }
        }

        // Component-specific contrast pairs on page and card (minimum 4.5:1)
        const primaryFill = v["--lh-tone-primary-fill"]!;
        const primaryText = v["--lh-tone-primary-text"]!;
        const successFill = v["--lh-tone-success-fill"]!;
        const errorFill = v["--lh-tone-error-fill"]!;
        const textPrimary = v["--lh-text-primary"]!;
        const textSecondary = v["--lh-text-secondary"]!;
        const stateHover = v["--lh-state-hover"]!;
        const stateSelected = v["--lh-state-selected"]!;
        const cardBg = v["--lh-surface-card"]!;

        // Overlay menu item contrast pairs on card (minimum 4.5:1)
        check(
          `${prefix}/overlay/text-primary@selected-card`,
          textPrimary,
          blendColor(stateSelected, cardBg),
          4.5,
        );
        check(
          `${prefix}/overlay/text-primary@hover-card`,
          textPrimary,
          blendColor(stateHover, cardBg),
          4.5,
        );
        check(
          `${prefix}/overlay/error-text@hover-card`,
          v["--lh-tone-error-text"]!,
          blendColor(stateHover, cardBg),
          4.5,
        );

        for (const [surfaceName, surfaceVar] of [
          ["page", "--lh-surface-page"],
          ["card", "--lh-surface-card"],
        ] as const) {
          const bg = v[surfaceVar]!;
          const hoverBg = blendColor(stateHover, bg);

          check(`${prefix}/component/primary-fill@${surfaceName}`, primaryFill, bg, 4.5);
          check(`${prefix}/component/primary-fill@hover-${surfaceName}`, primaryFill, hoverBg, 4.5);
          check(
            `${prefix}/component/primary-text@primary-9pct-${surfaceName}`,
            primaryText,
            blend(primaryFill, bg, 0.09),
            4.5,
          );
          check(
            `${prefix}/component/primary-text@primary-12pct-${surfaceName}`,
            primaryText,
            blend(primaryFill, bg, 0.12),
            4.5,
          );
          check(`${prefix}/component/datepicker-today@${surfaceName}`, primaryText, bg, 4.5);
          check(
            `${prefix}/component/datepicker-inrange-text@${surfaceName}`,
            v["--lh-text-primary"]!,
            blend(primaryFill, bg, 0.16),
            4.5,
          );
          check(`${prefix}/component/success-fill@${surfaceName}`, successFill, bg, 4.5);
          check(
            `${prefix}/component/text-secondary@hover-${surfaceName}`,
            textSecondary,
            hoverBg,
            4.5,
          );
          check(`${prefix}/component/error-fill@${surfaceName}`, errorFill, bg, 4.5);
          check(
            `${prefix}/component/form-error-text@${surfaceName}`,
            v["--lh-tone-error-text"]!,
            bg,
            4.5,
          );
          check(
            `${prefix}/component/form-helper-label-placeholder@${surfaceName}`,
            textSecondary,
            bg,
            4.5,
          );
          // Toggle off track uses color-mix(in srgb, --lh-text-secondary 80%, transparent)
          check(
            `${prefix}/component/toggle-off-track@${surfaceName}`,
            blend(textSecondary, bg, 0.8),
            bg,
            3,
          );
          // Help tooltip icon contrast against page and card (minimum 3:1)
          for (const [variant, iconVar] of [
            ["help", "--lh-tone-info-fill"],
            ["info", "--lh-tone-info-fill"],
            ["warning", "--lh-tone-warning-text"],
            ["error", "--lh-tone-error-fill"],
          ] as const) {
            check(`${prefix}/component/help-icon-${variant}@${surfaceName}`, v[iconVar]!, bg, 3);
          }

          for (const alertTone of ["success", "error", "warning", "info"] as const) {
            const alertFill = v[`--lh-tone-${alertTone}-fill`]!;
            const alertText = v[`--lh-tone-${alertTone}-text`]!;
            check(
              `${prefix}/component/alert-${alertTone}-text@${surfaceName}`,
              alertText,
              blend(alertFill, bg, 0.1),
              4.5,
            );
          }
        }

        // ProgressBar fill contrast against --lh-track blended over --lh-surface-card (minimum 3:1)
        const trackOnCard = blendColor(v["--lh-track"]!, cardBg);
        for (const [progressTone, progressVar] of [
          ["primary", "--lh-tone-primary-fill"],
          ["success", "--lh-tone-success-fill"],
          ["warning", "--lh-tone-warning-text"],
          ["error", "--lh-tone-error-fill"],
        ] as const) {
          check(
            `${prefix}/component/progressbar-${progressTone}@track-card`,
            v[progressVar]!,
            trackOnCard,
            3,
          );
        }

        // Slider fill/thumb contrast against page, card, raised and track blended over each (minimum 3:1)
        for (const [surfaceName, surfaceVar] of SURFACES) {
          const bg = v[surfaceVar]!;
          check(`${prefix}/component/slider-primary@${surfaceName}`, primaryFill, bg, 3);
          check(
            `${prefix}/component/slider-primary@track-${surfaceName}`,
            primaryFill,
            blendColor(v["--lh-track"]!, bg),
            3,
          );
        }
      }
    }

    expect(low).toEqual(KNOWN_LOW);
  });
});
