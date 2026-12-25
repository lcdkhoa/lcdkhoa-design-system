import { blend, contrast, hexToRgb } from "./oklch";
import { buildPagePattern } from "./page-pattern";
import { shapeCssVars, TYPE_RATIOS, type ShapePatch, type TypeRatio } from "./shape";
import { resolveScheme } from "./skins/index";
import { typeCssVars } from "./type-scale";
import type { Scheme, SemanticColor, Skin } from "./types";

export const TONES = ["primary", "accent", "success", "warning", "error", "info"] as const;

export type Tone = (typeof TONES)[number];

function rgbaFromHex(hex: string, alpha: number): string {
  const [r, g, b] = hexToRgb(hex).map((c) => Math.round(c * 255));
  return `rgba(${r},${g},${b},${alpha})`;
}

/** Matches Little House's `buildShadows(shadowStrength)` formula. */
function buildElevation(level: number, strength: number, rgb: string): string {
  const blur1 = Number((level * 2.2).toFixed(1));
  const y2 = Math.round(level / 2);
  const a1 = ((0.04 + level * 0.012) * strength).toFixed(3);
  const a2 = ((0.03 + level * 0.006) * strength).toFixed(3);
  return `0px ${level}px ${blur1}px rgba(${rgb},${a1}), 0px ${y2}px ${level}px rgba(${rgb},${a2})`;
}

/**
 * Builds a 160deg foil gradient from the tone's `light` stop to `main`,
 * mixing `light` toward `main` in steps until `contrastText` reaches 4.5:1.
 */
function foilGradient(c: SemanticColor): string {
  let start = c.light;
  for (let step = 0; step <= 20; step++) {
    const candidate = step === 0 ? c.light : blend(c.main, c.light, step / 20);
    start = candidate;
    if (contrast(c.contrastText, candidate) >= 4.5) break;
  }
  return `linear-gradient(160deg, ${start}, ${c.main})`;
}

/** Projects a skin (with optional scheme and shape overrides) into CSS custom properties. */
export function skinCssVars(
  skin: Skin,
  options?: { scheme?: Scheme | null; shapePatch?: ShapePatch | null },
): Record<string, string> {
  const activeScheme = resolveScheme(skin, options?.scheme);
  const isDark = activeScheme === "dark";
  const active = isDark && skin.dark ? skin.dark : null;

  const s = active ? active.semantic : skin.semantic;
  const ramps = active ? active.ramps : skin.ramps;
  const shadowRgb = active ? active.shadowRgb : skin.shadowRgbLight;
  const { neutral } = ramps;
  const pattern = buildPagePattern(s.background.pattern, ramps);

  const toneColors: Record<Tone, SemanticColor> = {
    primary: s.primary,
    accent: s.secondary,
    success: s.success,
    warning: s.warning,
    error: s.error,
    info: s.info,
  };

  const toneVars: Record<string, string> = {};
  for (const tone of TONES) {
    const c = toneColors[tone];
    const alpha = isDark || tone === "accent" || tone === "warning" ? 0.16 : 0.14;
    toneVars[`--lh-tone-${tone}-fill`] = c.main;
    toneVars[`--lh-tone-${tone}-on`] = c.contrastText;
    toneVars[`--lh-tone-${tone}-fill-hover`] = c.hover ?? c.dark;
    toneVars[`--lh-tone-${tone}-text`] = c.text ?? c.dark;
    toneVars[`--lh-tone-${tone}-soft`] = rgbaFromHex(c.main, alpha);
  }

  const hasPatchedTypeRatio =
    options?.shapePatch?.typeRatio !== undefined &&
    TYPE_RATIOS.includes(options.shapePatch.typeRatio as TypeRatio);

  const headingOverrides: Record<string, string> = {};
  if (!hasPatchedTypeRatio && skin.type) {
    if (skin.type.h1?.size !== undefined) headingOverrides["--lh-h1"] = skin.type.h1.size;
    if (skin.type.h2?.size !== undefined) headingOverrides["--lh-h2"] = skin.type.h2.size;
    if (skin.type.h3?.size !== undefined) headingOverrides["--lh-h3"] = skin.type.h3.size;
    if (skin.type.h4?.size !== undefined) headingOverrides["--lh-h4"] = skin.type.h4.size;
    if (skin.type.h1?.weight !== undefined)
      headingOverrides["--lh-heading-wt-1"] = skin.type.h1.weight;
    const hWeight = skin.type.h2?.weight ?? skin.type.h3?.weight ?? skin.type.h4?.weight;
    if (hWeight !== undefined) headingOverrides["--lh-heading-wt"] = hWeight;
  }

  return {
    "--lh-surface-page": s.background.default,
    "--lh-surface-card": s.background.paper,
    "--lh-surface-raised": s.background.body,
    "--lh-text-primary": s.text.primary,
    "--lh-text-secondary": s.text.secondary,
    "--lh-text-disabled": s.text.disabled,
    "--lh-border-subtle": s.divider,
    "--lh-action-primary": s.primary.main,
    "--lh-action-primary-strong": s.primary.dark,
    "--lh-action-on-primary": s.primary.contrastText,
    "--lh-accent": s.secondary.main,
    "--lh-feedback-success": s.success.main,
    "--lh-feedback-warning": s.warning.main,
    "--lh-feedback-error": s.error.main,
    "--lh-feedback-info": s.info.main,
    "--lh-course-accent": s.primary.main,
    "--lh-selection-bg": ramps.primary[100],
    "--lh-tooltip-bg": neutral[0],
    "--lh-tooltip-text": neutral[900],
    "--lh-tooltip-border": neutral[200],
    "--lh-shadow-rgb": shadowRgb,
    "--lh-elevation-1": buildElevation(1, skin.shape.shadowStrength, shadowRgb),
    "--lh-elevation-3": buildElevation(3, skin.shape.shadowStrength, shadowRgb),
    "--lh-elevation-6": buildElevation(6, skin.shape.shadowStrength, shadowRgb),
    "--lh-elevation-8": buildElevation(8, skin.shape.shadowStrength, shadowRgb),
    "--lh-elevation-16": buildElevation(16, skin.shape.shadowStrength, shadowRgb),
    "--lh-shadow-dialog": `0 12px 40px ${rgbaFromHex(s.primary.main, 0.18)}`,
    "--lh-shadow-toast": "0 10px 32px rgba(0,0,0,0.28)",
    "--lh-z-drawer": "1200",
    "--lh-z-popup": "1300",
    "--lh-z-overlay": "1301",
    "--lh-z-toast": "1400",
    "--lh-z-tooltip": "1500",
    "--lh-input-border": isDark ? "rgba(255,255,255,0.23)" : "rgba(0,0,0,0.23)",
    "--lh-overlay-faint": isDark ? "rgba(255,255,255,0.02)" : "rgba(0,0,0,0.01)",
    "--lh-overlay-soft": isDark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.02)",
    "--lh-track": isDark ? "rgba(255,255,255,0.10)" : "rgba(0,0,0,0.05)",
    "--lh-hairline": isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.05)",
    "--lh-hero-gradient": `linear-gradient(135deg, ${ramps.primary[50]} 0%, ${ramps.accent[50]} 100%)`,
    "--lh-media-gradient": `linear-gradient(135deg, ${ramps.primary[50]} 0%, ${ramps.primary[100]} 100%)`,
    "--lh-auth-gradient": isDark
      ? `linear-gradient(155deg, ${ramps.primary[200]} 0%, ${ramps.primary[300]} 45%, ${ramps.primary[400]} 100%)`
      : `linear-gradient(155deg, ${ramps.primary[700]} 0%, ${ramps.primary[600]} 45%, ${ramps.primary[500]} 100%)`,
    "--lh-foil-primary": foilGradient(s.primary),
    "--lh-foil-warning": foilGradient(s.warning),
    "--lh-card-glass": neutral[0],
    "--lh-page-pattern": pattern.image,
    "--lh-page-pattern-size": pattern.size,
    ...shapeCssVars(skin, options?.shapePatch, activeScheme),
    ...headingOverrides,
    "--lh-text-2xs": skin.shape.text["2xs"],
    "--lh-text-xs": skin.shape.text.xs,
    "--lh-text-sm": skin.shape.text.sm,
    "--lh-text-md": skin.shape.text.md,
    "--lh-text-base": skin.shape.text.base,
    "--lh-text-lg": skin.shape.text.lg,
    "--lh-text-xl": skin.shape.text.xl,
    "--font-display": skin.fonts.display,
    "--font-body": skin.fonts.body,
    "--font-mono": skin.fonts.mono,
    ...typeCssVars(skin.type),
    ...toneVars,
    "--lh-state-hover": s.action.hover,
    "--lh-state-selected": s.action.selected,
    "--lh-state-focus": s.action.focus,
    "--lh-table-header-bg": s.table.headerBg,
    "--lh-table-header-text": s.table.headerText,
    "--lh-table-row-bg": s.table.rowBg,
    "--lh-focus-ring": s.focusRing ?? s.primary.main,
    "--lh-scrim": isDark ? "rgba(0,0,0,0.7)" : "rgba(0,0,0,0.5)",
  };
}
