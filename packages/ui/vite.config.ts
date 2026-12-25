import { existsSync, readFileSync } from "node:fs";
import { dirname, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig, type Plugin } from "vite";
import { transformCssModule } from "./scripts/css-modules";

const here = dirname(fileURLToPath(import.meta.url));
const srcDir = resolve(here, "src");

// Add a single line here when adding a new component or subpath entry.
const ENTRIES: Record<string, string> = {
  index: resolve(srcDir, "index.ts"),
  "provider/ModernUIProvider": resolve(srcDir, "provider/ModernUIProvider.tsx"),
  "icons/index": resolve(srcDir, "icons/index.ts"),
  "components/ModernButton/index": resolve(srcDir, "components/ModernButton/index.tsx"),
  "components/ModernIconButton/index": resolve(srcDir, "components/ModernIconButton/index.tsx"),
  "components/ModernChip/index": resolve(srcDir, "components/ModernChip/index.tsx"),
  "components/ModernNumberBadge/index": resolve(srcDir, "components/ModernNumberBadge/index.tsx"),
  "components/ModernAlert/index": resolve(srcDir, "components/ModernAlert/index.tsx"),
  "components/ModernEmptyState/index": resolve(srcDir, "components/ModernEmptyState/index.tsx"),
  "components/ModernSaveStatus/index": resolve(srcDir, "components/ModernSaveStatus/index.tsx"),
  "components/ModernCopyButton/index": resolve(srcDir, "components/ModernCopyButton/index.tsx"),
  "components/ModernShareButton/index": resolve(srcDir, "components/ModernShareButton/index.tsx"),
  "components/ModernHelpTooltip/index": resolve(srcDir, "components/ModernHelpTooltip/index.tsx"),
  "components/ModernField/index": resolve(srcDir, "components/ModernField/index.tsx"),
  "components/ModernTextField/index": resolve(srcDir, "components/ModernTextField/index.tsx"),
  "components/ModernCheckbox/index": resolve(srcDir, "components/ModernCheckbox/index.tsx"),
  "components/ModernRadio/index": resolve(srcDir, "components/ModernRadio/index.tsx"),
  "components/ModernRadioGroup/index": resolve(srcDir, "components/ModernRadioGroup/index.tsx"),
  "components/ModernToggle/index": resolve(srcDir, "components/ModernToggle/index.tsx"),
  "components/ModernSearchBar/index": resolve(srcDir, "components/ModernSearchBar/index.tsx"),
  "components/ModernDropzone/index": resolve(srcDir, "components/ModernDropzone/index.tsx"),
  "components/ModernSelect/index": resolve(srcDir, "components/ModernSelect/index.tsx"),
  "components/ModernDateTimePicker/index": resolve(
    srcDir,
    "components/ModernDateTimePicker/index.tsx",
  ),
  "components/ModernMenu/index": resolve(srcDir, "components/ModernMenu/index.tsx"),
  "components/ModernImportButton/index": resolve(srcDir, "components/ModernImportButton/index.tsx"),
  "components/ModernPopover/index": resolve(srcDir, "components/ModernPopover/index.tsx"),
  "components/ModernSnackbar/index": resolve(srcDir, "components/ModernSnackbar/index.tsx"),
  "components/ModernLoadingOverlay/index": resolve(
    srcDir,
    "components/ModernLoadingOverlay/index.tsx",
  ),
  "components/ModernDialog/index": resolve(srcDir, "components/ModernDialog/index.tsx"),
  "components/ModernFormDrawer/index": resolve(srcDir, "components/ModernFormDrawer/index.tsx"),
  "components/ModernText/index": resolve(srcDir, "components/ModernText/index.tsx"),
  "components/ModernSkeleton/index": resolve(srcDir, "components/ModernSkeleton/index.tsx"),
  "components/ModernPanel/index": resolve(srcDir, "components/ModernPanel/index.tsx"),
  "components/ModernGroupCard/index": resolve(srcDir, "components/ModernGroupCard/index.tsx"),
  "components/ModernMarginRow/index": resolve(srcDir, "components/ModernMarginRow/index.tsx"),
  "components/ModernStubCard/index": resolve(srcDir, "components/ModernStubCard/index.tsx"),
  "components/ModernStatStrip/index": resolve(srcDir, "components/ModernStatStrip/index.tsx"),
  "components/ModernBreadcrumb/index": resolve(srcDir, "components/ModernBreadcrumb/index.tsx"),
  "components/ModernPageHeader/index": resolve(srcDir, "components/ModernPageHeader/index.tsx"),
  "components/ModernPageContainer/index": resolve(
    srcDir,
    "components/ModernPageContainer/index.tsx",
  ),
  "components/ModernAppPage/index": resolve(srcDir, "components/ModernAppPage/index.tsx"),
  "components/ModernLazyBoundary/index": resolve(srcDir, "components/ModernLazyBoundary/index.tsx"),
  "components/ModernTabs/index": resolve(srcDir, "components/ModernTabs/index.tsx"),
  "components/ModernPagination/index": resolve(srcDir, "components/ModernPagination/index.tsx"),
  "components/ModernTable/index": resolve(srcDir, "components/ModernTable/index.tsx"),
  "components/ModernFilter/index": resolve(srcDir, "components/ModernFilter/index.tsx"),
  "components/ModernSpinner/index": resolve(srcDir, "components/ModernSpinner/index.tsx"),
  "components/ModernProgressBar/index": resolve(srcDir, "components/ModernProgressBar/index.tsx"),
  "components/ModernAvatar/index": resolve(srcDir, "components/ModernAvatar/index.tsx"),
  "components/ModernAccordion/index": resolve(srcDir, "components/ModernAccordion/index.tsx"),
  "components/ModernTooltip/index": resolve(srcDir, "components/ModernTooltip/index.tsx"),
  "components/ModernToggleGroup/index": resolve(srcDir, "components/ModernToggleGroup/index.tsx"),
  "components/ModernSlider/index": resolve(srcDir, "components/ModernSlider/index.tsx"),
  "components/ModernDrawer/index": resolve(srcDir, "components/ModernDrawer/index.tsx"),
};

/**
 * Replaces `*.module.css` imports with deterministic `lcd-<Component>-<class>`
 * maps so built JS never imports CSS files and class names match `styles.css`.
 */
function deterministicCssModulesPlugin(): Plugin {
  const prefix = "\0lcd-css-module:";
  const idToPath = new Map<string, string>();
  return {
    name: "lcd-deterministic-css-modules",
    enforce: "pre",
    resolveId(source, importer) {
      if (source.endsWith(".module.css") && importer) {
        const realPath = resolve(dirname(importer), source);
        const rel = relative(srcDir, realPath)
          .replaceAll("\\", "/")
          .replace(/\.module\.css$/, ".css-map.js");
        const virtualId = `${prefix}${rel}`;
        idToPath.set(virtualId, realPath);
        return virtualId;
      }
      return null;
    },
    load(id) {
      if (!id.startsWith(prefix)) return null;
      const realPath = idToPath.get(id);
      if (!realPath) return null;
      const raw = readFileSync(realPath, "utf8");
      const { classes } = transformCssModule(raw, realPath);
      return `export default ${JSON.stringify(classes)};\n`;
    },
  };
}

/**
 * Preserves top-level `"use client"` directive strictly on the exact output
 * modules whose source file began with `"use client"`.
 */
function preserveUseClientPlugin(): Plugin {
  const clientFiles = new Set<string>();
  return {
    name: "lcd-preserve-use-client",
    enforce: "pre",
    transform(code, id) {
      if (/^\s*["']use client["'];?/.test(code)) {
        clientFiles.add(id);
      }
      return null;
    },
    generateBundle(_options, bundle) {
      for (const chunk of Object.values(bundle)) {
        if (chunk.type !== "chunk") continue;
        const facade = chunk.facadeModuleId;
        if (facade && clientFiles.has(facade)) {
          if (!/^\s*["']use client["'];?/.test(chunk.code)) {
            chunk.code = `"use client";\n${chunk.code}`;
          }
        }
      }
    },
  };
}

const activeEntries = Object.fromEntries(
  Object.entries(ENTRIES).filter(([, file]) => existsSync(file)),
);

export default defineConfig({
  plugins: [deterministicCssModulesPlugin(), preserveUseClientPlugin()],
  build: {
    outDir: "dist",
    emptyOutDir: false,
    minify: false,
    sourcemap: false,
    lib: {
      entry: activeEntries,
    },
    rolldownOptions: {
      external: (id) => {
        if (id === "react" || id.startsWith("react/")) return true;
        if (id === "react-dom" || id.startsWith("react-dom/")) return true;
        if (id === "@lcdkhoa/design-tokens" || id.startsWith("@lcdkhoa/design-tokens/")) {
          return true;
        }
        if (id.startsWith("@radix-ui/")) return true;
        if (id === "date-fns" || id.startsWith("date-fns/")) return true;
        return false;
      },
      output: [
        {
          format: "es",
          preserveModules: true,
          preserveModulesRoot: "src",
          entryFileNames: "[name].js",
        },
        {
          format: "cjs",
          preserveModules: true,
          preserveModulesRoot: "src",
          entryFileNames: "[name].cjs",
        },
      ],
    },
  },
});
