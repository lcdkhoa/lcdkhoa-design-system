import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { transformCssModule } from "./css-modules";

const here = dirname(fileURLToPath(import.meta.url));
const pkgRoot = resolve(here, "..");
const srcDir = resolve(pkgRoot, "src");
const distDir = resolve(pkgRoot, "dist");

function collectCssModules(dir: string): string[] {
  if (!existsSync(dir)) return [];
  const results: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectCssModules(full));
    } else if (entry.isFile() && entry.name.endsWith(".module.css")) {
      results.push(full);
    }
  }
  return results;
}

rmSync(distDir, { recursive: true, force: true });
mkdirSync(distDir, { recursive: true });

// Fixed deterministic order: icons first, then components sorted alphabetically.
const allFiles = collectCssModules(srcDir).sort((a, b) => {
  const ra = relative(srcDir, a).replaceAll("\\", "/");
  const rb = relative(srcDir, b).replaceAll("\\", "/");
  const aIsIcon = ra.startsWith("icons/");
  const bIsIcon = rb.startsWith("icons/");
  if (aIsIcon !== bIsIcon) return aIsIcon ? -1 : 1;
  return ra.localeCompare(rb);
});

const chunks: string[] = [];
for (const file of allFiles) {
  const raw = readFileSync(file, "utf8");
  const { css } = transformCssModule(raw, file);
  const trimmed = css.trim();
  if (trimmed) chunks.push(trimmed);
}

const combined = chunks.length > 0 ? `${chunks.join("\n\n")}\n` : "";
const layered = combined
  ? `@layer lcdkhoa {\n${combined
      .trimEnd()
      .split("\n")
      .map((line) => (line ? `  ${line}` : ""))
      .join("\n")}\n}\n`
  : "@layer lcdkhoa {}\n";

writeFileSync(resolve(distDir, "styles.css"), combined, "utf8");
writeFileSync(resolve(distDir, "styles.layer.css"), layered, "utf8");
writeFileSync(resolve(distDir, "css.d.ts"), "export {};\n", "utf8");
