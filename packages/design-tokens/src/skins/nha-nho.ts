// Skin "Ngôi Nhà Nhỏ" — the default skin.
// Identity: pine green, linen paper, son vermillion accent, straw gold warning.

import type { Skin } from "../types";
import { DEFAULT_SHAPE } from "./default-shape";

/** Primary — pine. The action color. */
const primary = {
  50: "#EEF5F0",
  100: "#D9EAE0",
  200: "#B5D6C4",
  300: "#8ABBA1",
  400: "#5C9C7C",
  500: "#38795B",
  600: "#1F5C43", // main (light mode) — 7.9:1 on white
  700: "#174935",
  800: "#113828",
  900: "#0C2A1E",
  950: "#071D14",
} as const;

/** Accent — vermillion. Celebratory highlights only, not error. */
const accent = {
  50: "#FBEEE9",
  100: "#F7D9CE",
  200: "#EFB4A0",
  300: "#E68D6F",
  400: "#DD6A47",
  500: "#D34A2F",
  600: "#B93E22", // main (light mode) — 5.6:1 on white
  700: "#96311B",
  800: "#732715",
  900: "#521D10",
} as const;

/** Premium — straw gold. Doubles as warning. */
const premium = {
  50: "#FBF4E4",
  100: "#F6E7C6",
  200: "#EDD298",
  300: "#E1B966",
  400: "#D5A44A",
  500: "#C99339", // main — 5.5:1 with dark contrast text #2E2410
  600: "#A67526",
  700: "#82591D",
  800: "#604214",
  900: "#422D0E",
} as const;

/** Neutral — linen. Warm tinted grays for grounds, text, and borders. */
const neutral = {
  0: "#FFFFFF",
  50: "#FAF7F2", // page background (light)
  100: "#F2EEE6",
  200: "#E7E1D6",
  300: "#D3CCBD",
  400: "#B0A997",
  500: "#8A8371",
  600: "#6B6557",
  700: "#4E4A3F",
  800: "#33302A",
  900: "#211F1B",
  950: "#141813", // darkest ground
} as const;

/** Success — leaf green. Progress and correct states. */
const success = {
  50: "#E9F6EE",
  100: "#CDEBD9",
  200: "#A8DCBE",
  300: "#6FBE8F",
  400: "#43A369",
  500: "#23814B",
  600: "#1E6E40",
  700: "#1A5E38",
  800: "#154A2C",
  900: "#0F3520",
} as const;

/** Error — crimson. Cool red distinct from the vermillion accent. */
const error = {
  50: "#FAEBEE",
  100: "#F4CFD6",
  200: "#EAA7B3",
  300: "#DE7387",
  400: "#CE4A62",
  500: "#BE2E44",
  600: "#A62839",
  700: "#8F2334",
  800: "#6B1A27",
  900: "#4A121B",
} as const;

/** Info — lake. Muted slate blue. */
const info = {
  50: "#EAF2F8",
  100: "#CFE2EF",
  200: "#A9CCE2",
  300: "#78A9C8",
  400: "#4E88AC",
  500: "#2E6D95",
  600: "#285F82",
  700: "#22526F",
  800: "#193C52",
  900: "#112A3A",
} as const;

export const nhaNho: Skin = {
  id: "nha-nho",
  ramps: { primary, accent, premium, neutral, success, error, info },
  semantic: {
    primary: {
      main: primary[600], // pine — 7.9:1 on white
      light: primary[400],
      dark: primary[700],
      contrastText: "#FFFFFF",
    },
    secondary: {
      main: accent[600], // 5.6:1 on white
      light: accent[300],
      dark: accent[700],
      contrastText: "#FFFFFF",
    },
    success: {
      main: success[500], // leaf — 4.9:1 on white
      light: success[300],
      dark: success[700],
      contrastText: "#FFFFFF",
    },
    warning: {
      main: premium[500], // 5.5:1 with dark contrast text #2E2410
      light: premium[300],
      dark: premium[700],
      contrastText: "#2E2410",
    },
    error: {
      main: error[500], // crimson — 5.7:1 on white
      light: error[300],
      dark: error[700],
      contrastText: "#FFFFFF",
    },
    info: {
      main: info[500], // lake — 5.6:1 on white
      light: info[300],
      dark: info[700],
      contrastText: "#FFFFFF",
    },
    background: {
      default: neutral[50], // linen page
      paper: neutral[0], // cards
      body: neutral[100], // subtle raised surface
      header: "rgba(250,247,242,0.80)",
      footer: neutral[100],
      pattern: "linen",
    },
    text: {
      primary: "#24211B", // warm near-black ink
      secondary: neutral[600], // 5.8:1 on white
      disabled: neutral[400],
    },
    divider: neutral[200],
    action: {
      hover: "rgba(31,92,67,0.06)",
      selected: "rgba(31,92,67,0.10)",
      focus: "rgba(31,92,67,0.18)",
    },
    table: {
      headerBg: primary[50],
      headerText: primary[800],
      rowBg: neutral[0],
    },
  },
  shape: DEFAULT_SHAPE,
  shadowRgbLight: "28,36,28",
  fonts: {
    display: "var(--font-bricolage), 'Bricolage Grotesque', system-ui, sans-serif",
    body: "var(--font-bevn), 'Be Vietnam Pro', -apple-system, 'Segoe UI', system-ui, sans-serif",
    mono: "var(--font-plex-mono), 'IBM Plex Mono', ui-monospace, 'SFMono-Regular', Menlo, monospace",
  },
};
