// Shared workspace frame dimensions, spacing, layout, and motion tokens.

export const CHROME = {
  railWidth: 248,
  railWidthCollapsed: 72,
  topbarHeight: 64,
  controlHeight: 36,
  controlRadius: 10,
  navRow: 40,
  pageMax: 1440,
  pagePad: { xs: 16, md: 24, lg: 32 },
  railBreakpoint: "md",
} as const;

export const PAGE_PAD_STEPS: readonly { minWidth: number; value: string }[] = [
  { minWidth: 900, value: `${CHROME.pagePad.md}px` },
  { minWidth: 1200, value: `${CHROME.pagePad.lg}px` },
];

export function frameCssVars(): Record<string, string> {
  return {
    "--lh-rail-w": `${CHROME.railWidth}px`,
    "--lh-rail-w-collapsed": `${CHROME.railWidthCollapsed}px`,
    "--lh-topbar-h": `${CHROME.topbarHeight}px`,
    "--lh-control-h": `${CHROME.controlHeight}px`,
    "--lh-nav-row": `${CHROME.navRow}px`,
    "--lh-page-max": `${CHROME.pageMax}px`,
    "--lh-page-pad": `${CHROME.pagePad.xs}px`,
  };
}

// 4px base spacing scale.
export const space = {
  0: 0,
  px: 1,
  0.5: 2,
  1: 4,
  1.5: 6,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  8: 32,
  10: 40,
  12: 48,
  16: 64,
  20: 80,
  24: 96,
  32: 128,
} as const;

export const layout = {
  reading: 720, // optimal lesson measure (~70ch)
  content: 1080, // standard content column
  wide: 1280, // full-width shell
  gutter: 24,
} as const;

export const motion = {
  fast: "120ms",
  base: "200ms",
  slow: "320ms",
  // Gentle, friendly ease with slight overshoot.
  ease: "cubic-bezier(0.2, 0.8, 0.2, 1)",
} as const;
