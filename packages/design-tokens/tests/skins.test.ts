import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { contrast } from "../src/oklch";
import { bangXanh } from "../src/skins/bang-xanh";
import { hocVui } from "../src/skins/hoc-vui";
import { hopMau } from "../src/skins/hop-mau";
import { getSkin, resolveScheme, SKIN_IDS, SKINS } from "../src/skins/index";
import { inkMist } from "../src/skins/ink-mist";
import { mucTim } from "../src/skins/muc-tim";
import { tiaSang } from "../src/skins/tia-sang";
import type { NeutralRamp, Ramp, Skin, SkinRamps, SemanticScheme } from "../src/types";

const __dirname = dirname(fileURLToPath(import.meta.url));
const skinsDir = join(__dirname, "..", "src", "skins");

const REQUIRED_RAMP_SHADES = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900] as const;
const REQUIRED_NEUTRAL_SHADES = [0, 50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const;

function verifyPaletteStructure(ramps: SkinRamps, semantic: SemanticScheme, name: string) {
  const rampKeys = ["primary", "accent", "premium", "success", "error", "info"] as const;

  for (const rampKey of rampKeys) {
    const ramp = ramps[rampKey] as Ramp;
    expect(ramp, `${name} missing ramp ${rampKey}`).toBeDefined();
    for (const shade of REQUIRED_RAMP_SHADES) {
      expect(ramp[shade], `${name} ${rampKey}[${shade}] missing`).toMatch(/^#[0-9A-Fa-f]{6}$/);
    }
  }

  const neutral = ramps.neutral as NeutralRamp;
  expect(neutral, `${name} missing neutral ramp`).toBeDefined();
  for (const shade of REQUIRED_NEUTRAL_SHADES) {
    expect(neutral[shade], `${name} neutral[${shade}] missing`).toMatch(/^#[0-9A-Fa-f]{6}$/);
  }

  const semanticColors = ["primary", "secondary", "success", "warning", "error", "info"] as const;
  for (const colorKey of semanticColors) {
    const sem = semantic[colorKey];
    expect(sem, `${name} missing semantic.${colorKey}`).toBeDefined();
    const ratio = contrast(sem.main, sem.contrastText);
    expect(
      ratio,
      `${name} semantic.${colorKey} contrast ratio ${ratio.toFixed(2)}:1 is below 4.5:1 (main: ${sem.main}, text: ${sem.contrastText})`,
    ).toBeGreaterThanOrEqual(4.5);
  }
}

function verifySkinStructure(skin: Skin, name: string) {
  verifyPaletteStructure(skin.ramps, skin.semantic, name);
  if (skin.dark) {
    verifyPaletteStructure(skin.dark.ramps, skin.dark.semantic, `${name}.dark`);
  }
}

const LH_THEME_SKINS = [
  { id: "hoc-vui", skin: hocVui, name: "hocVui" },
  { id: "hop-mau", skin: hopMau, name: "hopMau" },
  { id: "muc-tim", skin: mucTim, name: "mucTim" },
  { id: "bang-xanh", skin: bangXanh, name: "bangXanh" },
  { id: "tia-sang", skin: tiaSang, name: "tiaSang" },
] as const;

const STRUCTURE_SKINS = [
  { id: "nha-nho", skin: getSkin("nha-nho"), name: "nhaNho" },
  ...LH_THEME_SKINS,
  { id: "ink-mist", skin: inkMist, name: "inkMist" },
] as const;

describe("Theme Skins", () => {
  for (const { skin, name } of STRUCTURE_SKINS) {
    it(`${name} skin satisfies all ramp and contrast ratio requirements`, () => {
      verifySkinStructure(skin, name);
    });
  }

  it.each([null, undefined, "", "khong-co", "constructor", "__proto__"])(
    "falls back for id %s",
    (id) => {
      expect(getSkin(id).id).toBe("nha-nho");
    },
  );

  it("keeps a light-only skin light", () => {
    expect(resolveScheme(getSkin("nha-nho"), "dark")).toBe("light");
  });

  it("allows dark scheme on ink-mist and lists 7 skins with nha-nho first", () => {
    expect(resolveScheme(getSkin("ink-mist"), "dark")).toBe("dark");
    expect(SKIN_IDS).toHaveLength(7);
    expect(SKIN_IDS[0]).toBe("nha-nho");
  });
});

const CLAIM_RE =
  /"(#[0-9A-Fa-f]{6})",\s*\/\/.*?([\d.]+):1(?:\s+(?:on white|with dark contrast text\s+(#[0-9A-Fa-f]{6})))/;

describe("documented contrast ratios match the measured value", () => {
  for (const { id } of LH_THEME_SKINS) {
    it(`${id}: every "N:1" comment is the real measurement`, () => {
      const src = readFileSync(join(skinsDir, `${id}.ts`), "utf8").split("\n");
      const checked: string[] = [];

      src.forEach((line, idx) => {
        const m = CLAIM_RE.exec(line);
        if (!m) return;
        const [, hex, claimed, against] = m;
        const actual = contrast(hex!, against ?? "#FFFFFF");
        checked.push(`${id}.ts:${idx + 1}`);
        expect(
          Number(claimed),
          `${id}.ts:${idx + 1} documents ${claimed}:1 for ${hex} vs ${against ?? "#FFFFFF"} but it measures ${actual.toFixed(2)}:1`,
        ).toBeCloseTo(actual, 1);
      });

      expect(checked.length, `no ratio comments found in ${id}.ts — regex drifted`).toBe(8);
    });
  }
});

describe("Theme Skin Font Stacks", () => {
  it("every skin defines display, body, and mono font stacks referencing CSS variables", () => {
    for (const { skin, name } of LH_THEME_SKINS) {
      expect(skin.fonts.display, `${name} display font missing var`).toContain("var(--font-");
      expect(skin.fonts.body, `${name} body font missing var`).toContain("var(--font-");
      expect(skin.fonts.mono, `${name} mono font missing var`).toContain("var(--font-");
    }
  });

  it("nha-nho uses bricolage display font", () => {
    expect(getSkin("nha-nho").fonts.display).toContain("var(--font-bricolage)");
  });

  it("hop-mau retains baloo2 display font", () => {
    expect(hopMau.fonts.display).toContain("var(--font-baloo2)");
  });

  it("bang-xanh uses roboto-slab display font", () => {
    expect(bangXanh.fonts.display).toContain("var(--font-roboto-slab)");
  });

  it("muc-tim uses literata display font", () => {
    expect(mucTim.fonts.display).toContain("var(--font-literata)");
  });

  it("tia-sang uses space-grotesk display font", () => {
    expect(tiaSang.fonts.display).toContain("var(--font-space-grotesk)");
  });

  it("never self-references var(--font-mono) and uses each skin's own mono variable", () => {
    const skins = Object.values(SKINS);
    expect(skins.length).toBeGreaterThan(0);

    for (const skin of skins) {
      expect(skin.fonts.mono).not.toContain("var(--font-mono)");
      if (skin.id === "ink-mist") {
        expect(skin.fonts.mono).toContain("var(--font-jetbrains-mono)");
      } else {
        expect(skin.fonts.mono).toContain("var(--font-plex-mono)");
      }
    }
  });
});

const TINT_PAIRS = [
  { semanticKey: "primary", rampKey: "primary" },
  { semanticKey: "secondary", rampKey: "accent" },
  { semanticKey: "success", rampKey: "success" },
  { semanticKey: "warning", rampKey: "premium" },
  { semanticKey: "error", rampKey: "error" },
  { semanticKey: "info", rampKey: "info" },
] as const;

describe("text on a tint", () => {
  for (const id of SKIN_IDS) {
    it(`${id}: semantic text on tint 50 and 100 achieves >= 4.5:1 contrast`, () => {
      const skin = getSkin(id);
      for (const { semanticKey, rampKey } of TINT_PAIRS) {
        const textColor = skin.semantic[semanticKey].text ?? skin.semantic[semanticKey].dark;
        const ramp = skin.ramps[rampKey] as Ramp;
        const ratio50 = contrast(textColor, ramp[50]);
        const ratio100 = contrast(textColor, ramp[100]);
        expect(
          ratio50,
          `${id} ${semanticKey}.text (${textColor}) on ${rampKey}[50] (${ramp[50]}) ratio ${ratio50.toFixed(2)}:1 is below 4.5:1`,
        ).toBeGreaterThanOrEqual(4.5);
        expect(
          ratio100,
          `${id} ${semanticKey}.text (${textColor}) on ${rampKey}[100] (${ramp[100]}) ratio ${ratio100.toFixed(2)}:1 is below 4.5:1`,
        ).toBeGreaterThanOrEqual(4.5);
      }
      if (skin.dark) {
        for (const { semanticKey, rampKey } of TINT_PAIRS) {
          const textColor =
            skin.dark.semantic[semanticKey].text ?? skin.dark.semantic[semanticKey].dark;
          const ramp = skin.dark.ramps[rampKey] as Ramp;
          const ratio50 = contrast(textColor, ramp[50]);
          const ratio100 = contrast(textColor, ramp[100]);
          expect(
            ratio50,
            `${id}.dark ${semanticKey}.text (${textColor}) on ${rampKey}[50] (${ramp[50]}) ratio ${ratio50.toFixed(2)}:1 is below 4.5:1`,
          ).toBeGreaterThanOrEqual(4.5);
          expect(
            ratio100,
            `${id}.dark ${semanticKey}.text (${textColor}) on ${rampKey}[100] (${ramp[100]}) ratio ${ratio100.toFixed(2)}:1 is below 4.5:1`,
          ).toBeGreaterThanOrEqual(4.5);
        }
      }
    });
  }
});

const EXPECTED_PRESETS: Record<
  string,
  {
    radiusScale: number;
    buttonShape: string;
    inputStyle: string;
    borderWidth: number;
    shadowStyle: string;
    surface: string;
    density: string;
    typeRatio: number;
    radius?: { xs: number; sm: number; md: number; lg: number; xl: number; pill: number };
  }
> = {
  "nha-nho": {
    radiusScale: 1,
    buttonShape: "radius",
    inputStyle: "outlined",
    borderWidth: 1,
    shadowStyle: "soft",
    surface: "outlined",
    density: "regular",
    typeRatio: 1.25,
  },
  "hoc-vui": {
    radiusScale: 1.5,
    buttonShape: "pill",
    inputStyle: "outlined",
    borderWidth: 0,
    shadowStyle: "cloud",
    surface: "raised",
    density: "airy",
    typeRatio: 1.25,
  },
  "hop-mau": {
    radiusScale: 1.3,
    buttonShape: "pill",
    inputStyle: "outlined",
    borderWidth: 2,
    shadowStyle: "hard",
    surface: "raised",
    density: "airy",
    typeRatio: 1.333,
  },
  "muc-tim": {
    radiusScale: 0.35,
    buttonShape: "radius",
    inputStyle: "underline",
    borderWidth: 1,
    shadowStyle: "none",
    surface: "outlined",
    density: "regular",
    typeRatio: 1.2,
  },
  "bang-xanh": {
    radiusScale: 0.2,
    buttonShape: "radius",
    inputStyle: "outlined",
    borderWidth: 1,
    shadowStyle: "none",
    surface: "filled",
    density: "compact",
    typeRatio: 1.2,
  },
  "tia-sang": {
    radiusScale: 0.55,
    buttonShape: "radius",
    inputStyle: "outlined",
    borderWidth: 1,
    shadowStyle: "crisp",
    surface: "outlined",
    density: "compact",
    typeRatio: 1.25,
  },
  "ink-mist": {
    radiusScale: 1,
    buttonShape: "radius",
    inputStyle: "outlined",
    borderWidth: 1,
    shadowStyle: "soft",
    surface: "outlined",
    density: "regular",
    typeRatio: 1.25,
    radius: { xs: 8, sm: 12, md: 12, lg: 20, xl: 28, pill: 9999 },
  },
};

describe("skin shape presets", () => {
  it.each(SKIN_IDS)("%s ships its preset", (id) => {
    expect(getSkin(id).shape).toMatchObject(EXPECTED_PRESETS[id]!);
  });
});
