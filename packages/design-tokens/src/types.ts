import type { PagePatternKey } from "./page-pattern";
import type { ShapeTokens } from "./shape";
import type { SkinTypeScale } from "./type-scale";

export type Scheme = "light" | "dark";

export type SkinId =
  "nha-nho" | "hoc-vui" | "hop-mau" | "muc-tim" | "bang-xanh" | "tia-sang" | "ink-mist";

export type RampShade = 50 | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900;

/** A tier-1 color ramp (50 -> 900, optionally 950). */
export type Ramp = Record<RampShade, string> & { 950?: string };

/** The neutral ramp additionally carries pure white/card ground (0) and the darkest ground (950). */
export type NeutralRamp = Record<RampShade, string> & { 0: string; 950: string };

export interface SkinRamps {
  primary: Ramp;
  accent: Ramp;
  premium: Ramp;
  success: Ramp;
  error: Ramp;
  info: Ramp;
  neutral: NeutralRamp;
}

export interface SemanticColor {
  main: string;
  light: string;
  dark: string;
  contrastText: string;
  hover?: string;
  text?: string;
}

export interface SkinShape extends ShapeTokens {
  radius: { xs: number; sm: number; md: number; lg: number; xl: number; pill: number };
  text: { "2xs": string; xs: string; sm: string; md: string; base: string; lg: string; xl: string };
  /** Multiplier for elevation shadow opacity. 1 = default strength. */
  shadowStrength: number;
}

/** Tier-2 semantic scheme. Every main/contrastText pair is verified for AA contrast. */
export interface SemanticScheme {
  primary: SemanticColor;
  secondary: SemanticColor;
  success: SemanticColor;
  warning: SemanticColor;
  error: SemanticColor;
  info: SemanticColor;
  background: {
    default: string;
    paper: string;
    body: string;
    header: string;
    footer: string;
    /** Explicit page background pattern key; use `"none"` to opt out. */
    pattern: PagePatternKey;
  };
  text: {
    primary: string;
    secondary: string;
    disabled: string;
  };
  divider: string;
  action: {
    hover: string;
    selected: string;
    focus: string;
  };
  table: {
    headerBg: string;
    headerText: string;
    rowBg: string;
  };
  focusRing?: string;
}

export interface SkinDark {
  ramps: SkinRamps;
  semantic: SemanticScheme;
  /** `r,g,b` triple tinting elevation shadows in dark mode. */
  shadowRgb: string;
}

export interface Skin {
  id: SkinId;
  ramps: SkinRamps;
  semantic: SemanticScheme;
  /** `r,g,b` triple tinting elevation shadows in light mode. */
  shadowRgbLight: string;
  /** Font family stacks referencing app-supplied CSS variables (e.g. `--font-plex-mono`). */
  fonts: { display: string; body: string; mono: string };
  shape: SkinShape;
  type?: SkinTypeScale;
  dark?: SkinDark;
}
