import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import bangXanhEntry from "../src/skins/entries/bang-xanh";
import hocVuiEntry from "../src/skins/entries/hoc-vui";
import hopMauEntry from "../src/skins/entries/hop-mau";
import inkMistEntry from "../src/skins/entries/ink-mist";
import mucTimEntry from "../src/skins/entries/muc-tim";
import nhaNhoEntry from "../src/skins/entries/nha-nho";
import tiaSangEntry from "../src/skins/entries/tia-sang";
import { SKIN_IDS, SKINS } from "../src/skins/index";
import type { Skin, SkinId } from "../src/types";

const ENTRIES: Record<SkinId, Skin> = {
  "nha-nho": nhaNhoEntry,
  "hoc-vui": hocVuiEntry,
  "hop-mau": hopMauEntry,
  "muc-tim": mucTimEntry,
  "bang-xanh": bangXanhEntry,
  "tia-sang": tiaSangEntry,
  "ink-mist": inkMistEntry,
};

const here = dirname(fileURLToPath(import.meta.url));
const distDir = resolve(here, "../dist");
const hasDist = existsSync(resolve(distDir, "skins/ink-mist.js"));

function collectChunkContents(entryPath: string, visited = new Set<string>()): string[] {
  const abs = resolve(entryPath);
  if (visited.has(abs)) return [];
  visited.add(abs);
  const content = readFileSync(abs, "utf8");
  const chunks = [content];

  // Follow relative ESM imports and CJS requires to check code-split chunks as well.
  const specifiers = [
    ...content.matchAll(/\b(?:import|export)\b[^'"]*?\bfrom\s+["'](\.[^"']+)["']/g),
    ...content.matchAll(/\bimport\s+["'](\.[^"']+)["']/g),
    ...content.matchAll(/\brequire\(\s*["'](\.[^"']+)["']\s*\)/g),
  ];
  for (const match of specifiers) {
    const spec = match[1];
    if (!spec) continue;
    const nextPath = resolve(dirname(abs), spec);
    if (existsSync(nextPath)) {
      chunks.push(...collectChunkContents(nextPath, visited));
    }
  }
  return chunks;
}

describe("skin subpath entries", () => {
  it.each(SKIN_IDS)("%s entry default export is SKINS[%s]", (id) => {
    expect(ENTRIES[id]).toBe(SKINS[id]);
  });
});

describe.skipIf(!hasDist)("skin subpath dist isolation", () => {
  it.each(SKIN_IDS)("%s ESM and CJS outputs do not bundle any other skin", (id) => {
    const others = SKIN_IDS.filter((other) => other !== id);
    for (const ext of ["js", "cjs"] as const) {
      const entryFile = resolve(distDir, `skins/${id}.${ext}`);
      expect(existsSync(entryFile), `missing ${entryFile}`).toBe(true);
      const bundle = collectChunkContents(entryFile).join("\n");
      for (const other of others) {
        expect(bundle, `skins/${id}.${ext} must not contain "${other}"`).not.toContain(other);
      }
    }
  });
});
