import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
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

function rewriteRelativeSpecifiers(content: string, ext: ".js" | ".cjs", fromDir: string): string {
  return content.replace(
    /((?:from|import)\s*["'])(\.[^"']+)(["'])/g,
    (match, prefix: string, specifier: string, suffix: string) => {
      if (/\.(?:[cm]?js|json|css)$/.test(specifier)) return match;
      const candidateFile = resolve(fromDir, `${specifier}.d.ts`);
      if (existsSync(candidateFile)) {
        return `${prefix}${specifier}${ext}${suffix}`;
      }
      const candidateIndex = resolve(fromDir, specifier, "index.d.ts");
      if (existsSync(candidateIndex)) {
        return `${prefix}${specifier}/index${ext}${suffix}`;
      }
      return match;
    },
  );
}

const dtsFiles = walk(distDir);
for (const file of dtsFiles) {
  const content = readFileSync(file, "utf8");
  // Sanity-check: ensure no Radix types leaked into public declarations.
  if (content.includes("@radix-ui")) {
    throw new Error(`Public declaration leaks @radix-ui: ${file}`);
  }

  const fromDir = dirname(file);
  const esmContent = rewriteRelativeSpecifiers(content, ".js", fromDir);
  const cjsContent = rewriteRelativeSpecifiers(content, ".cjs", fromDir);

  writeFileSync(file, esmContent, "utf8");
  writeFileSync(file.replace(/\.d\.ts$/, ".d.cts"), cjsContent, "utf8");
}
