import { skinCssVars } from "./css-vars";
import { frameCssVars, PAGE_PAD_STEPS } from "./frame";
import type { Skin } from "./types";

const FONT_FALLBACK_RE = /var\((--font-[a-z0-9-]+)\),\s*'([^']+)'/g;

function extractFontFallbacks(skins: readonly Skin[]): Record<string, string> {
  const fallbacks: Record<string, string> = {};
  for (const skin of skins) {
    for (const stack of [skin.fonts.display, skin.fonts.body, skin.fonts.mono]) {
      for (const match of stack.matchAll(FONT_FALLBACK_RE)) {
        const name = match[1];
        const family = match[2];
        if (name && family && !Object.hasOwn(fallbacks, name)) {
          fallbacks[name] = `'${family}'`;
        }
      }
    }
  }
  return fallbacks;
}

function formatBlock(selector: string, vars: Record<string, string>, indent = ""): string {
  const lines = Object.entries(vars).map(([key, value]) => `${indent}  ${key}: ${value};`);
  return `${indent}${selector} {\n${lines.join("\n")}\n${indent}}`;
}

function formatFrameSection(): string {
  const blocks = [formatBlock(":where(:root)", frameCssVars())];
  for (const step of PAGE_PAD_STEPS) {
    const inner = formatBlock(":where(:root)", { "--lh-page-pad": step.value }, "  ");
    blocks.push(`@media (min-width: ${step.minWidth}px) {\n${inner}\n}`);
  }
  return blocks.join("\n\n");
}

function formatSkinBlocks(skin: Skin): string[] {
  const lightVars: Record<string, string> = {
    "color-scheme": "light",
    ...skinCssVars(skin, { scheme: "light" }),
  };
  const blocks = [formatBlock(`[data-lh-skin="${skin.id}"]`, lightVars)];

  if (skin.dark) {
    const darkVars: Record<string, string> = {
      "color-scheme": "dark",
      ...skinCssVars(skin, { scheme: "dark" }),
    };
    blocks.push(formatBlock(`[data-lh-skin="${skin.id}"][data-lh-scheme="dark"]`, darkVars));
  }

  return blocks;
}

/** Generates the standalone CSS stylesheet for a single skin. */
export function skinCss(skin: Skin): string {
  const sections: string[] = [];
  const fonts = extractFontFallbacks([skin]);
  if (Object.keys(fonts).length > 0) {
    sections.push(formatBlock(":where(:root)", fonts));
  }
  sections.push(formatFrameSection());
  sections.push(...formatSkinBlocks(skin));
  return `${sections.join("\n\n")}\n`;
}

/** Generates a single combined CSS stylesheet containing every provided skin. */
export function allSkinsCss(skins: readonly Skin[]): string {
  const sections: string[] = [];
  const fonts = extractFontFallbacks(skins);
  if (Object.keys(fonts).length > 0) {
    sections.push(formatBlock(":where(:root)", fonts));
  }
  sections.push(formatFrameSection());
  for (const skin of skins) {
    sections.push(...formatSkinBlocks(skin));
  }
  return `${sections.join("\n\n")}\n`;
}
