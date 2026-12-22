import { copyFileSync, existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const distDir = resolve(here, "../dist");

function walk(dir: string): string[] {
  if (!existsSync(dir)) return [];
  const results: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walk(full));
    } else if (entry.isFile() && entry.name.endsWith(".d.ts") && entry.name !== "css.d.ts") {
      results.push(full);
    }
  }
  return results;
}

const dtsFiles = walk(distDir);
for (const file of dtsFiles) {
  const target = file.replace(/\.d\.ts$/, ".d.cts");
  copyFileSync(file, target);
  // Sanity-check: ensure no Radix types leaked into public declarations.
  const content = readFileSync(file, "utf8");
  if (content.includes("@radix-ui")) {
    throw new Error(`Public declaration leaks @radix-ui: ${file}`);
  }
}
