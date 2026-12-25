import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const here = dirname(fileURLToPath(import.meta.url));
const pkgRoot = resolve(here, "..");
const distDir = resolve(pkgRoot, "dist");
const hasDist = existsSync(resolve(distDir, "index.js"));

function walk(dir: string): string[] {
  if (!existsSync(dir)) return [];
  const results: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walk(full));
    } else if (entry.isFile()) {
      results.push(full);
    }
  }
  return results;
}

const MUST_BE_SERVER = [
  "index.js",
  "index.cjs",
  "icons/index.js",
  "icons/index.cjs",
  "icons/IconBase.js",
  "icons/IconBase.cjs",
  "components/ModernNumberBadge/index.js",
  "components/ModernNumberBadge/index.cjs",
  "components/ModernEmptyState/index.js",
  "components/ModernEmptyState/index.cjs",
  "components/ModernText/index.js",
  "components/ModernText/index.cjs",
  "components/ModernSkeleton/index.js",
  "components/ModernSkeleton/index.cjs",
  "components/ModernPanel/index.js",
  "components/ModernPanel/index.cjs",
  "components/ModernGroupCard/index.js",
  "components/ModernGroupCard/index.cjs",
  "components/ModernMarginRow/index.js",
  "components/ModernMarginRow/index.cjs",
  "components/ModernStubCard/index.js",
  "components/ModernStubCard/index.cjs",
  "components/ModernStatStrip/index.js",
  "components/ModernStatStrip/index.cjs",
  "components/ModernPageHeader/index.js",
  "components/ModernPageHeader/index.cjs",
  "components/ModernPageContainer/index.js",
  "components/ModernPageContainer/index.cjs",
  "components/ModernAppPage/index.js",
  "components/ModernAppPage/index.cjs",
];

const MUST_BE_CLIENT = [
  "provider/ModernUIProvider.js",
  "provider/ModernUIProvider.cjs",
  "internal/ActionElement.js",
  "internal/ActionElement.cjs",
  "internal/Tooltip.js",
  "internal/Tooltip.cjs",
  "internal/FieldShell.js",
  "internal/FieldShell.cjs",
  "internal/ValidationProxy.js",
  "internal/ValidationProxy.cjs",
  "components/ModernButton/index.js",
  "components/ModernButton/index.cjs",
  "components/ModernIconButton/index.js",
  "components/ModernIconButton/index.cjs",
  "components/ModernChip/index.js",
  "components/ModernChip/index.cjs",
  "components/ModernAlert/index.js",
  "components/ModernAlert/index.cjs",
  "components/ModernSaveStatus/index.js",
  "components/ModernSaveStatus/index.cjs",
  "components/ModernCopyButton/index.js",
  "components/ModernCopyButton/index.cjs",
  "components/ModernShareButton/index.js",
  "components/ModernShareButton/index.cjs",
  "components/ModernHelpTooltip/index.js",
  "components/ModernHelpTooltip/index.cjs",
  "components/ModernField/index.js",
  "components/ModernField/index.cjs",
  "components/ModernTextField/index.js",
  "components/ModernTextField/index.cjs",
  "components/ModernCheckbox/index.js",
  "components/ModernCheckbox/index.cjs",
  "components/ModernRadio/index.js",
  "components/ModernRadio/index.cjs",
  "components/ModernRadioGroup/index.js",
  "components/ModernRadioGroup/index.cjs",
  "components/ModernToggle/index.js",
  "components/ModernToggle/index.cjs",
  "components/ModernSearchBar/index.js",
  "components/ModernSearchBar/index.cjs",
  "components/ModernDropzone/index.js",
  "components/ModernDropzone/index.cjs",
  "components/ModernSelect/index.js",
  "components/ModernSelect/index.cjs",
  "components/ModernDateTimePicker/index.js",
  "components/ModernDateTimePicker/index.cjs",
  "components/ModernMenu/index.js",
  "components/ModernMenu/index.cjs",
  "components/ModernImportButton/index.js",
  "components/ModernImportButton/index.cjs",
  "components/ModernPopover/index.js",
  "components/ModernPopover/index.cjs",
  "components/ModernSnackbar/index.js",
  "components/ModernSnackbar/index.cjs",
  "components/ModernLoadingOverlay/index.js",
  "components/ModernLoadingOverlay/index.cjs",
  "components/ModernDialog/index.js",
  "components/ModernDialog/index.cjs",
  "components/ModernFormDrawer/index.js",
  "components/ModernFormDrawer/index.cjs",
  "components/ModernBreadcrumb/index.js",
  "components/ModernBreadcrumb/index.cjs",
  "components/ModernLazyBoundary/index.js",
  "components/ModernLazyBoundary/index.cjs",
  "components/ModernTabs/index.js",
  "components/ModernTabs/index.cjs",
  "components/ModernPagination/index.js",
  "components/ModernPagination/index.cjs",
  "components/ModernTable/index.js",
  "components/ModernTable/index.cjs",
  "components/ModernFilter/index.js",
  "components/ModernFilter/index.cjs",
  "components/ModernSpinner/index.js",
  "components/ModernSpinner/index.cjs",
  "components/ModernProgressBar/index.js",
  "components/ModernProgressBar/index.cjs",
  "components/ModernAvatar/index.js",
  "components/ModernAvatar/index.cjs",
  "components/ModernAccordion/index.js",
  "components/ModernAccordion/index.cjs",
  "components/ModernTooltip/index.js",
  "components/ModernTooltip/index.cjs",
  "components/ModernToggleGroup/index.js",
  "components/ModernToggleGroup/index.cjs",
  "components/ModernSlider/index.js",
  "components/ModernSlider/index.cjs",
  "components/ModernDrawer/index.js",
  "components/ModernDrawer/index.cjs",
];

describe.skipIf(!hasDist)("ui build output", () => {
  it("preserves 'use client' strictly on client modules and keeps server modules clean", () => {
    for (const rel of MUST_BE_SERVER) {
      const full = resolve(distDir, rel);
      expect(existsSync(full), `${rel} is missing from dist`).toBe(true);
      const content = readFileSync(full, "utf8");
      expect(
        content.trimStart().startsWith('"use client"'),
        `${rel} must NOT start with "use client"`,
      ).toBe(false);
    }

    for (const rel of MUST_BE_CLIENT) {
      const full = resolve(distDir, rel);
      expect(existsSync(full), `${rel} is missing from dist`).toBe(true);
      const content = readFileSync(full, "utf8");
      expect(content.startsWith('"use client";'), `${rel} MUST start with "use client";`).toBe(
        true,
      );
    }

    // Individual icons must never carry "use client"
    const iconsDir = resolve(distDir, "icons");
    if (existsSync(iconsDir)) {
      for (const file of walk(iconsDir)) {
        if (!file.endsWith(".js") && !file.endsWith(".cjs")) continue;
        const content = readFileSync(file, "utf8");
        const rel = relative(distDir, file).replaceAll("\\", "/");
        expect(
          content.trimStart().startsWith('"use client"'),
          `${rel} must NOT start with "use client"`,
        ).toBe(false);
      }
    }
  });

  it("emits identical CSS content in styles.css and styles.layer.css", () => {
    const plain = readFileSync(resolve(distDir, "styles.css"), "utf8");
    const layered = readFileSync(resolve(distDir, "styles.layer.css"), "utf8");

    if (!plain.trim()) {
      expect(layered.trim()).toBe("@layer lcdkhoa {}");
      return;
    }

    expect(layered.startsWith("@layer lcdkhoa {\n")).toBe(true);
    expect(layered.endsWith("\n}\n")).toBe(true);
    const unwrapped =
      layered
        .slice("@layer lcdkhoa {\n".length, -"\n}\n".length)
        .split("\n")
        .map((line) => (line.startsWith("  ") ? line.slice(2) : line))
        .join("\n") + "\n";
    expect(unwrapped).toBe(plain);
  });

  it("defines every lcd-* class referenced by built JS inside styles.css", () => {
    const css = readFileSync(resolve(distDir, "styles.css"), "utf8");
    const jsFiles = walk(distDir).filter((f) => f.endsWith(".js") || f.endsWith(".cjs"));
    const classRegex = /["'](lcd-[A-Za-z0-9_-]+)["']/g;
    const referenced = new Set<string>();

    for (const file of jsFiles) {
      const content = readFileSync(file, "utf8");
      // JS must never import CSS files directly.
      expect(content).not.toMatch(/\.module\.css/);
      for (const match of content.matchAll(classRegex)) {
        referenced.add(match[1]!);
      }
    }

    for (const cls of referenced) {
      expect(css, `Class .${cls} referenced in JS is missing from dist/styles.css`).toContain(
        `.${cls}`,
      );
    }
  });

  it("orders each component's CSS after every component it imports in styles.css", () => {
    const css = readFileSync(resolve(distDir, "styles.css"), "utf8");
    const componentsDir = resolve(pkgRoot, "src/components");
    const components = readdirSync(componentsDir, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)
      .sort();

    const checkedPairs: Array<[string, string]> = [];

    for (const comp of components) {
      const entryFile = resolve(componentsDir, comp, "index.tsx");
      const compCss = resolve(componentsDir, comp, `${comp}.module.css`);
      if (!existsSync(entryFile) || !existsSync(compCss)) continue;

      const source = readFileSync(entryFile, "utf8");
      const importRegex = /from\s+["']\.\.\/(Modern[A-Za-z0-9]+)(?:\/[^"']*)?["']/g;
      for (const match of source.matchAll(importRegex)) {
        const dep = match[1]!;
        if (dep === comp) continue;
        const depCss = resolve(componentsDir, dep, `${dep}.module.css`);
        if (!existsSync(depCss)) continue;

        const compIdx = css.search(new RegExp(`^\\.lcd-${comp}-`, "m"));
        const depIdx = css.search(new RegExp(`^\\.lcd-${dep}-`, "m"));
        expect(depIdx, `First rule for ${dep} missing in styles.css`).toBeGreaterThanOrEqual(0);
        expect(compIdx, `First rule for ${comp} missing in styles.css`).toBeGreaterThanOrEqual(0);
        expect(
          compIdx,
          `${comp} imports ${dep}, so .lcd-${comp}- must come after .lcd-${dep}- in styles.css`,
        ).toBeGreaterThan(depIdx);
        checkedPairs.push([comp, dep]);
      }
    }

    expect(checkedPairs.length).toBeGreaterThan(0);
  });

  it("never leaks @radix-ui or date-fns into public .d.ts or .d.cts files", () => {
    const dtsFiles = walk(distDir).filter((f) => f.endsWith(".d.ts") || f.endsWith(".d.cts"));
    expect(dtsFiles.length).toBeGreaterThan(0);
    for (const file of dtsFiles) {
      const content = readFileSync(file, "utf8");
      const rel = relative(distDir, file).replaceAll("\\", "/");
      expect(content, `${rel} leaks @radix-ui`).not.toContain("@radix-ui");
      expect(content, `${rel} leaks date-fns`).not.toContain("date-fns");
    }
  });

  it("imports only date-fns/locale/vi and date-fns/locale/en-US in built JS", () => {
    const jsFiles = walk(distDir).filter((f) => f.endsWith(".js") || f.endsWith(".cjs"));
    for (const file of jsFiles) {
      const content = readFileSync(file, "utf8");
      const matches = content.matchAll(/date-fns\/locale(?:\/([^"']+))?/g);
      for (const m of matches) {
        const sub = m[1];
        expect(sub === "vi" || sub === "en-US", `unexpected date-fns locale import: ${m[0]}`).toBe(
          true,
        );
      }
    }
  });

  it("includes data-auto-grow (with contain: inline-size) and data-search-clear hooks in styles.css", () => {
    const css = readFileSync(resolve(distDir, "styles.css"), "utf8");
    const supportsIdx = css.indexOf("@supports (field-sizing: content)");
    expect(supportsIdx).toBeGreaterThanOrEqual(0);
    const supportsBlock = css.slice(supportsIdx, css.indexOf("\n}", supportsIdx) + 2);
    expect(supportsBlock).toContain('data-auto-grow="true"');
    expect(supportsBlock).toContain("contain: inline-size");
    expect(css).toContain('data-search-clear="true"');

    const taRuleMatch = /\.lcd-FieldShell-root\s*>\s*textarea:not\(\[cols\]\)\s*\{([^}]*)\}/.exec(
      css,
    );
    expect(taRuleMatch, "missing .lcd-FieldShell-root > textarea:not([cols]) rule").not.toBeNull();
    expect(taRuleMatch![1]).toContain("contain: inline-size");
    expect(taRuleMatch![1]).toContain("contain-intrinsic-inline-size: calc(13.176em - 28px)");

    // Ensure no textarea rule sets a fixed em width.
    const ruleRegex = /([^{}]*textarea[^{]*)\{([^}]*)\}/gi;
    for (const match of css.matchAll(ruleRegex)) {
      expect(match[2], `textarea rule ${match[1]!.trim()} must not set fixed em width`).not.toMatch(
        /\bwidth\s*:\s*[\d.]+em\b/,
      );
    }
  });

  it("sizes FieldShell buttons with contain: inline-size and styles :has(> button:disabled)", () => {
    const css = readFileSync(resolve(distDir, "styles.css"), "utf8");
    const btnRuleMatch = /\.lcd-FieldShell-root\s*>\s*button\s*\{([^}]*)\}/.exec(css);
    expect(btnRuleMatch, "missing .lcd-FieldShell-root > button rule").not.toBeNull();
    expect(btnRuleMatch![1]).toContain("contain: inline-size");
    expect(btnRuleMatch![1]).toContain("contain-intrinsic-inline-size: calc(13.176em - 28px)");
    expect(css).toContain(":has(> button:disabled)");
    expect(css).toMatch(/\.lcd-ModernSelect-trigger:disabled\s*\{/);
  });

  it("includes mobile full-width day grid and non-wrapping date picker footer buttons in styles.css", () => {
    const css = readFileSync(resolve(distDir, "styles.css"), "utf8");
    expect(css).toContain("grid-template-columns: repeat(7, 1fr)");
    expect(css).toContain("flex: 1 1 0");
    expect(css).toContain("white-space: nowrap");
    expect(css).toContain("padding-inline: 10px");
    expect(css).toContain("forced-color-adjust: none");
    expect(css).toContain("border-block: 2px solid Highlight");
    expect(css).toContain("outline: 2px solid Highlight");
    expect(css).toContain("border-color: Highlight");
  });

  it("keeps overlay z-index, forced-colors highlight, and safe-area hooks in styles.css", () => {
    const css = readFileSync(resolve(distDir, "styles.css"), "utf8");
    expect(css).toContain("z-index: var(--lh-z-overlay)");
    expect(css).toContain("z-index: var(--lh-z-toast)");
    const modalZRule =
      /\.lcd-ModalShell-dialog,\s*\.lcd-ModalShell-drawer\s*\{\s*z-index:\s*(var\(--lh-z-[^)]+\));/.exec(
        css,
      );
    expect(modalZRule, "dialog and drawer must share the same z-index variable").not.toBeNull();
    expect(modalZRule![1]).toBe("var(--lh-z-popup)");
    expect(css).toContain("100dvh");
    expect(css).toMatch(/prefers-reduced-motion:\s*no-preference[\s\S]*lcdModalDialogIn/);
    expect(css).toMatch(/\.lcd-ModernMenu-item\[data-highlighted\]\s*\{[^}]*Highlight/);
    expect(css).toContain("env(safe-area-inset-bottom)");
  });

  it("resets ModernAccordion and ModernToggleGroup tokens inside both ModernStubCard foils", () => {
    const css = readFileSync(resolve(distDir, "styles.css"), "utf8");
    expect(css).toContain(".lcd-ModernStubCard-foilPrimary .lcd-ModernAccordion-root");
    expect(css).toContain(".lcd-ModernStubCard-foilWarning .lcd-ModernAccordion-root");
    expect(css).toContain(".lcd-ModernStubCard-foilPrimary .lcd-ModernToggleGroup-root");
    expect(css).toContain(".lcd-ModernStubCard-foilWarning .lcd-ModernToggleGroup-root");
  });

  it("uses only declared --lh-* and --font-* variables when no fallback is provided", () => {
    const uiCss = readFileSync(resolve(distDir, "styles.css"), "utf8");
    const tokensCss = readFileSync(resolve(pkgRoot, "../design-tokens/dist/css/all.css"), "utf8");

    const declared = new Set<string>();
    for (const src of [tokensCss, uiCss]) {
      for (const m of src.matchAll(/(--(?:lh|font)-[A-Za-z0-9_-]+)\s*:/g)) {
        declared.add(m[1]!);
      }
    }

    const missing = new Set<string>();
    for (const m of uiCss.matchAll(/var\(\s*(--(?:lh|font)-[A-Za-z0-9_-]+)\s*\)/g)) {
      const name = m[1]!;
      if (!declared.has(name)) {
        missing.add(name);
      }
    }

    expect([...missing].sort()).toEqual([]);
  });
});
