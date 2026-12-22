// Page background patterns built purely from CSS gradients derived from skin ramps.
// Kept separate from `background.default` so flat surfaces do not inherit stripes.

import type { SkinRamps } from "./types";

/** Pattern keys a skin can declare. `none` explicitly opts out. */
export const PAGE_PATTERN_KEYS = [
  "linen",
  "clouds",
  "crayon",
  "ruled",
  "chalk",
  "grid",
  "none",
] as const;

export type PagePatternKey = (typeof PAGE_PATTERN_KEYS)[number];

/** User-selectable pattern intensity levels. */
export const PATTERN_INTENSITIES = ["flat", "soft", "bold"] as const;

export type PatternIntensity = (typeof PATTERN_INTENSITIES)[number];

/** Maps each intensity choice to its CSS opacity value. */
export const PATTERN_INTENSITY: Record<PatternIntensity, string> = {
  flat: "0",
  soft: "0.55",
  bold: "1",
};

/** Default intensity when the user has not chosen one yet. */
export const DEFAULT_PATTERN_INTENSITY: PatternIntensity = "soft";

export function isPatternIntensity(value: unknown): value is PatternIntensity {
  return typeof value === "string" && (PATTERN_INTENSITIES as readonly string[]).includes(value);
}

/** Resolves a stored value (possibly null or deprecated) to a valid intensity. */
export function resolvePatternIntensity(value: unknown): PatternIntensity {
  return isPatternIntensity(value) ? value : DEFAULT_PATTERN_INTENSITY;
}

/** Converts `#RRGGBB` to `rgba(r,g,b,a)`. */
function rgba(hex: string, alpha: number): string {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

export interface PagePattern {
  /** Value for `background-image`. */
  image: string;
  /** Value for `background-size` (one entry per gradient layer). */
  size: string;
}

/** Builds a pattern from the skin's own color ramps. */
export function buildPagePattern(key: PagePatternKey, ramps: SkinRamps): PagePattern {
  const p = ramps.primary[600];
  const a = ramps.accent[600];
  const gold = ramps.premium[500];
  const white = ramps.neutral[0];

  switch (key) {
    // Linen cross-hatch weave.
    case "linen":
      return {
        image: [
          `repeating-linear-gradient(45deg, ${rgba(p, 0.05)} 0 1px, transparent 1px 7px)`,
          `repeating-linear-gradient(-45deg, ${rgba(p, 0.04)} 0 1px, transparent 1px 7px)`,
        ].join(", "),
        size: "auto",
      };

    // Soft clouds brightening toward the top edge.
    case "clouds":
      return {
        image: [
          `radial-gradient(120% 62% at 50% -12%, ${rgba(p, 0.16)} 0%, transparent 62%)`,
          `radial-gradient(46% 28% at 14% 20%, ${rgba(white, 0.95)} 0%, transparent 72%)`,
          `radial-gradient(38% 22% at 84% 32%, ${rgba(white, 0.9)} 0%, transparent 72%)`,
        ].join(", "),
        size: "100% 100%",
      };

    // Crayon flecks using primary, accent, and premium ramps.
    case "crayon":
      return {
        image: [
          `radial-gradient(circle at 15% 20%, ${rgba(p, 0.2)} 0 2.5px, transparent 3px)`,
          `radial-gradient(circle at 62% 46%, ${rgba(a, 0.18)} 0 2.5px, transparent 3px)`,
          `radial-gradient(circle at 88% 78%, ${rgba(gold, 0.22)} 0 2.5px, transparent 3px)`,
          `radial-gradient(circle at 34% 84%, ${rgba(p, 0.14)} 0 2px, transparent 2.5px)`,
        ].join(", "),
        size: "68px 68px",
      };

    // Ruled notebook lines (28px) with a vertical margin rule.
    case "ruled":
      return {
        image: [
          `linear-gradient(${rgba(p, 0.12)} 1px, transparent 1px)`,
          `linear-gradient(90deg, transparent 0 46px, ${rgba(a, 0.3)} 46px 47px, transparent 47px)`,
        ].join(", "),
        size: "100% 28px, 100% 100%",
      };

    // Subtle chalk streaks with a bright upper corner glow.
    case "chalk":
      return {
        image: [
          `repeating-linear-gradient(102deg, ${rgba(p, 0.055)} 0 2px, transparent 2px 9px)`,
          `radial-gradient(88% 52% at 18% -4%, ${rgba(white, 0.8)}, transparent 68%)`,
        ].join(", "),
        size: "auto, 100% 100%",
      };

    // 32px square coordinate grid for technical/STEM skins.
    case "grid":
      return {
        image: [
          `linear-gradient(${rgba(p, 0.08)} 1px, transparent 1px)`,
          `linear-gradient(90deg, ${rgba(p, 0.08)} 1px, transparent 1px)`,
        ].join(", "),
        size: "32px 32px, 32px 32px",
      };

    case "none":
      return { image: "none", size: "auto" };
  }
}
