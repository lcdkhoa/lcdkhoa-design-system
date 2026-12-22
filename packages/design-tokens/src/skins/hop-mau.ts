// Skin "Hộp Màu" (`hop-mau`).
// Identity: crayon teal (#0C7A6F), vermillion orange (#C6421F), straw gold (#D9930D).
// Note: `success` (#0D806D) is the tightest pair at 4.85:1. Darken it, do not lighten it.

import type { Skin } from "../types";
import { DEFAULT_SHAPE } from "./default-shape";

const primary = {
  50: "#E8F7F4",
  100: "#CDEDE7",
  200: "#A1DFD4",
  300: "#65CABD",
  400: "#2FA898",
  500: "#178F82",
  600: "#0C7A6F", // main — 5.21:1 on white
  700: "#0A6058",
  800: "#084943",
  900: "#05322E",
} as const;

const accent = {
  50: "#FDF1EE",
  100: "#F9DDD6",
  200: "#F5B8AA",
  300: "#F0906E",
  400: "#E76842",
  500: "#DA502A",
  600: "#C6421F", // main — 5.00:1 on white
  700: "#A03417",
  800: "#7A2710",
  900: "#561A0B",
} as const;

const premium = {
  50: "#FBF4E4",
  100: "#F6E7C6",
  200: "#EDD298",
  300: "#E1B966",
  400: "#D5A44A",
  500: "#D9930D", // main — 5.44:1 with dark contrast text #16302C
  600: "#AF7409",
  700: "#875806",
  800: "#613E03",
  900: "#412901",
} as const;

const neutral = {
  0: "#FFFFFF",
  50: "#F7FCFB", // page background
  100: "#ECF6F4", // body surface
  200: "#DBEAE7", // divider
  300: "#C0D5D1",
  400: "#98B3AD",
  500: "#72908A",
  600: "#5A7370", // secondary text — 5.10:1 on white
  700: "#3F5350",
  800: "#283936",
  900: "#16302C", // primary text — 14.06:1 on white
  950: "#0D1C1A",
} as const;

const success = {
  50: "#E6F7F3",
  100: "#C3EDE3",
  200: "#98E0D1",
  300: "#65CEBA",
  400: "#36B9A1",
  500: "#118875",
  600: "#0D806D", // main — 4.85:1 on white
  700: "#0A6556",
  800: "#074B40",
  900: "#04332B",
} as const;

const error = {
  50: "#FAEBEE",
  100: "#F4CFD6",
  200: "#EAA7B3",
  300: "#DE7387",
  400: "#CE4A62",
  500: "#BE2E44", // main — 5.73:1 on white
  600: "#A62839",
  700: "#8F2334",
  800: "#6B1A27",
  900: "#4A121B",
} as const;

const info = {
  50: "#EAF2F8",
  100: "#CFE2EF",
  200: "#A9CCE2",
  300: "#78A9C8",
  400: "#4E88AC",
  500: "#2E6D95", // main — 5.62:1 on white
  600: "#285F82",
  700: "#22526F",
  800: "#193C52",
  900: "#112A3A",
} as const;

export const hopMau: Skin = {
  id: "hop-mau",
  ramps: { primary, accent, premium, neutral, success, error, info },
  semantic: {
    primary: {
      main: primary[600], // 5.21:1 on white
      light: primary[400],
      dark: primary[700],
      contrastText: "#FFFFFF",
    },
    secondary: {
      main: accent[600], // 5.00:1 on white
      light: accent[300],
      dark: accent[700],
      contrastText: "#FFFFFF",
    },
    success: {
      main: success[600], // 4.85:1 on white
      light: success[300],
      dark: success[700],
      contrastText: "#FFFFFF",
    },
    warning: {
      main: premium[500], // 5.44:1 with dark text #16302C
      light: premium[300],
      dark: premium[700],
      contrastText: "#16302C",
    },
    error: {
      main: error[500], // 5.73:1 on white
      light: error[300],
      dark: error[700],
      contrastText: "#FFFFFF",
    },
    info: {
      main: info[500], // 5.62:1 on white
      light: info[300],
      dark: info[700],
      contrastText: "#FFFFFF",
    },
    background: {
      default: neutral[50],
      paper: neutral[0],
      body: neutral[100],
      header: "rgba(247,252,251,0.80)",
      footer: neutral[100],
      pattern: "crayon",
    },
    text: {
      primary: neutral[900],
      secondary: neutral[600],
      disabled: neutral[400],
    },
    divider: neutral[200],
    action: {
      hover: "rgba(12,122,111,0.06)",
      selected: "rgba(12,122,111,0.10)",
      focus: "rgba(12,122,111,0.18)",
    },
    table: {
      headerBg: primary[50],
      headerText: primary[800],
      rowBg: neutral[0],
    },
  },
  shadowRgbLight: "10,50,45",
  shape: {
    ...DEFAULT_SHAPE,
    radiusScale: 1.3,
    buttonShape: "pill",
    inputStyle: "outlined",
    borderWidth: 2,
    shadowStyle: "hard",
    surface: "raised",
    density: "airy",
    typeRatio: 1.333,
  },
  fonts: {
    display: "var(--font-baloo2), 'Baloo 2', system-ui, sans-serif",
    body: "var(--font-nunito), 'Nunito', system-ui, sans-serif",
    mono: "var(--font-plex-mono), 'IBM Plex Mono', ui-monospace, 'SFMono-Regular', Menlo, monospace",
  },
};
