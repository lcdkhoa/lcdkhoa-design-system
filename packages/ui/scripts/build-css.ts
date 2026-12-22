import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { basename, dirname, join, relative, resolve } from "node:path";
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

function compareByPath(a: string, b: string): number {
  const ra = relative(srcDir, a).replaceAll("\\", "/");
  const rb = relative(srcDir, b).replaceAll("\\", "/");
  const aIsIcon = ra.startsWith("icons/");
  const bIsIcon = rb.startsWith("icons/");
  if (aIsIcon !== bIsIcon) return aIsIcon ? -1 : 1;
  return ra.localeCompare(rb);
}

function resolveRelativeImport(fromFile: string, specifier: string): string | null {
  const base = resolve(dirname(fromFile), specifier);
  const candidates = [
    base,
    `${base}.tsx`,
    `${base}.ts`,
    join(base, "index.tsx"),
    join(base, "index.ts"),
  ];
  for (const candidate of candidates) {
    if (existsSync(candidate) && candidate.startsWith(srcDir)) {
      if (
        candidate.endsWith(".ts") ||
        candidate.endsWith(".tsx") ||
        candidate.endsWith(".module.css")
      ) {
        return candidate;
      }
    }
  }
  return null;
}

const IMPORT_FROM_RE = /(?:import|export)\s+(?:type\s+)?(?:[\s\S]*?\s+from\s+)?["'](\.[^"']+)["']/g;

function getCompanionSources(cssFile: string): string[] {
  const dir = dirname(cssFile);
  const stem = basename(cssFile).replace(/\.module\.css$/, "");
  const candidates = [
    join(dir, `${stem}.tsx`),
    join(dir, `${stem}.ts`),
    join(dir, "index.tsx"),
    join(dir, "index.ts"),
  ];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const file of candidates) {
    if (!seen.has(file) && existsSync(file)) {
      seen.add(file);
      out.push(file);
    }
  }
  return out;
}

function sortCssModulesByDependency(files: string[]): string[] {
  const fileSet = new Set(files);
  const deps = new Map<string, Set<string>>();
  const dependents = new Map<string, Set<string>>();
  const inDegree = new Map<string, number>();

  for (const file of files) {
    deps.set(file, new Set());
    dependents.set(file, new Set());
    inDegree.set(file, 0);
  }

  for (const cssFile of files) {
    const visited = new Set<string>();
    const queue = getCompanionSources(cssFile);

    while (queue.length > 0) {
      const current = queue.shift()!;
      if (visited.has(current)) continue;
      visited.add(current);

      const content = readFileSync(current, "utf8");
      for (const match of content.matchAll(IMPORT_FROM_RE)) {
        const spec = match[1]!;
        const target = resolveRelativeImport(current, spec);
        if (!target) continue;

        if (target.endsWith(".module.css")) {
          if (target !== cssFile && fileSet.has(target)) {
            deps.get(cssFile)!.add(target);
          }
          continue;
        }

        if (!visited.has(target)) {
          queue.push(target);
        }
      }
    }
  }

  for (const [file, fileDeps] of deps) {
    inDegree.set(file, fileDeps.size);
    for (const dep of fileDeps) {
      dependents.get(dep)!.add(file);
    }
  }

  const ready = files.filter((f) => inDegree.get(f) === 0).sort(compareByPath);
  const ordered: string[] = [];

  while (ready.length > 0) {
    const current = ready.shift()!;
    ordered.push(current);

    let added = false;
    for (const next of dependents.get(current)!) {
      const remaining = inDegree.get(next)! - 1;
      inDegree.set(next, remaining);
      if (remaining === 0) {
        ready.push(next);
        added = true;
      }
    }
    if (added) ready.sort(compareByPath);
  }

  if (ordered.length !== files.length) {
    const remaining = files
      .filter((f) => !ordered.includes(f))
      .map((f) => relative(srcDir, f).replaceAll("\\", "/"));
    throw new Error(`Circular CSS module dependency detected: ${remaining.join(", ")}`);
  }

  return ordered;
}

rmSync(distDir, { recursive: true, force: true });
mkdirSync(distDir, { recursive: true });

// Order by component/module import dependency; ties alphabetical (icons first).
const allFiles = sortCssModulesByDependency(collectCssModules(srcDir));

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
