import { defineConfig } from "tsup";

const SKIN_IDS = [
  "nha-nho",
  "hoc-vui",
  "hop-mau",
  "muc-tim",
  "bang-xanh",
  "tia-sang",
  "ink-mist",
] as const;

const skinEntries = Object.fromEntries(
  SKIN_IDS.map((id) => [`skins/${id}`, `src/skins/entries/${id}.ts`]),
);

export default defineConfig({
  entry: {
    index: "src/index.ts",
    ...skinEntries,
  },
  format: ["esm", "cjs"],
  dts: true,
  clean: true,
  outDir: "dist",
});
