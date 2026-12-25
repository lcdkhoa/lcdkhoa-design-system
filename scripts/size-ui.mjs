import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import { build } from "vite";

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, "..");
const uiDir = resolve(repoRoot, "packages/ui");
const distDir = resolve(uiDir, "dist");
const budgetPath = resolve(uiDir, "size-budget.json");

const ENTRIES = [
  { name: "ModernUIProvider", file: resolve(distDir, "provider/ModernUIProvider.js") },
  { name: "ModernButton", file: resolve(distDir, "components/ModernButton/index.js") },
  { name: "ModernIconButton", file: resolve(distDir, "components/ModernIconButton/index.js") },
  { name: "ModernChip", file: resolve(distDir, "components/ModernChip/index.js") },
  { name: "ModernNumberBadge", file: resolve(distDir, "components/ModernNumberBadge/index.js") },
  { name: "ModernAlert", file: resolve(distDir, "components/ModernAlert/index.js") },
  { name: "ModernEmptyState", file: resolve(distDir, "components/ModernEmptyState/index.js") },
  { name: "ModernSaveStatus", file: resolve(distDir, "components/ModernSaveStatus/index.js") },
  { name: "ModernCopyButton", file: resolve(distDir, "components/ModernCopyButton/index.js") },
  { name: "ModernShareButton", file: resolve(distDir, "components/ModernShareButton/index.js") },
  { name: "ModernHelpTooltip", file: resolve(distDir, "components/ModernHelpTooltip/index.js") },
  { name: "ModernField", file: resolve(distDir, "components/ModernField/index.js") },
  { name: "ModernTextField", file: resolve(distDir, "components/ModernTextField/index.js") },
  { name: "ModernCheckbox", file: resolve(distDir, "components/ModernCheckbox/index.js") },
  { name: "ModernRadio", file: resolve(distDir, "components/ModernRadio/index.js") },
  { name: "ModernRadioGroup", file: resolve(distDir, "components/ModernRadioGroup/index.js") },
  { name: "ModernToggle", file: resolve(distDir, "components/ModernToggle/index.js") },
  { name: "ModernSearchBar", file: resolve(distDir, "components/ModernSearchBar/index.js") },
  { name: "ModernDropzone", file: resolve(distDir, "components/ModernDropzone/index.js") },
  { name: "ModernSelect", file: resolve(distDir, "components/ModernSelect/index.js") },
  {
    name: "ModernDateTimePicker",
    file: resolve(distDir, "components/ModernDateTimePicker/index.js"),
  },
  { name: "ModernMenu", file: resolve(distDir, "components/ModernMenu/index.js") },
  { name: "ModernImportButton", file: resolve(distDir, "components/ModernImportButton/index.js") },
  { name: "ModernPopover", file: resolve(distDir, "components/ModernPopover/index.js") },
  { name: "ModernSnackbar", file: resolve(distDir, "components/ModernSnackbar/index.js") },
  {
    name: "ModernLoadingOverlay",
    file: resolve(distDir, "components/ModernLoadingOverlay/index.js"),
  },
  { name: "ModernDialog", file: resolve(distDir, "components/ModernDialog/index.js") },
  { name: "ModernFormDrawer", file: resolve(distDir, "components/ModernFormDrawer/index.js") },
  { name: "ModernText", file: resolve(distDir, "components/ModernText/index.js") },
  { name: "ModernSkeleton", file: resolve(distDir, "components/ModernSkeleton/index.js") },
  { name: "ModernPanel", file: resolve(distDir, "components/ModernPanel/index.js") },
  { name: "ModernGroupCard", file: resolve(distDir, "components/ModernGroupCard/index.js") },
  { name: "ModernMarginRow", file: resolve(distDir, "components/ModernMarginRow/index.js") },
  { name: "ModernStubCard", file: resolve(distDir, "components/ModernStubCard/index.js") },
  { name: "ModernStatStrip", file: resolve(distDir, "components/ModernStatStrip/index.js") },
  { name: "ModernBreadcrumb", file: resolve(distDir, "components/ModernBreadcrumb/index.js") },
  { name: "ModernPageHeader", file: resolve(distDir, "components/ModernPageHeader/index.js") },
  {
    name: "ModernPageContainer",
    file: resolve(distDir, "components/ModernPageContainer/index.js"),
  },
  { name: "ModernAppPage", file: resolve(distDir, "components/ModernAppPage/index.js") },
  { name: "ModernLazyBoundary", file: resolve(distDir, "components/ModernLazyBoundary/index.js") },
  { name: "ModernTabs", file: resolve(distDir, "components/ModernTabs/index.js") },
  { name: "ModernPagination", file: resolve(distDir, "components/ModernPagination/index.js") },
  { name: "ModernTable", file: resolve(distDir, "components/ModernTable/index.js") },
  { name: "ModernFilter", file: resolve(distDir, "components/ModernFilter/index.js") },
  { name: "ModernSpinner", file: resolve(distDir, "components/ModernSpinner/index.js") },
  { name: "ModernProgressBar", file: resolve(distDir, "components/ModernProgressBar/index.js") },
  { name: "ModernAvatar", file: resolve(distDir, "components/ModernAvatar/index.js") },
  { name: "ModernAccordion", file: resolve(distDir, "components/ModernAccordion/index.js") },
  { name: "ModernTooltip", file: resolve(distDir, "components/ModernTooltip/index.js") },
  { name: "ModernToggleGroup", file: resolve(distDir, "components/ModernToggleGroup/index.js") },
  { name: "ModernSlider", file: resolve(distDir, "components/ModernSlider/index.js") },
  { name: "ModernDrawer", file: resolve(distDir, "components/ModernDrawer/index.js") },
  { name: "SingleIcon(ArrowIcon)", file: resolve(distDir, "icons/ArrowIcon.js") },
  { name: "AllIcons", file: resolve(distDir, "icons/index.js") },
];

async function measureGzip(entryFile) {
  const result = await build({
    logLevel: "silent",
    build: {
      write: false,
      minify: "oxc",
      lib: {
        entry: entryFile,
        formats: ["es"],
        fileName: "bundle",
      },
      rolldownOptions: {
        external: (id) =>
          id === "react" ||
          id.startsWith("react/") ||
          id === "react-dom" ||
          id.startsWith("react-dom/"),
      },
    },
  });

  const outputs = Array.isArray(result) ? result : [result];
  let total = 0;
  for (const out of outputs) {
    if ("output" in out) {
      for (const chunk of out.output) {
        if (chunk.type === "chunk") {
          total += gzipSync(chunk.code).length;
        }
      }
    }
  }
  return total;
}

const measured = {};
for (const entry of ENTRIES) {
  if (!existsSync(entry.file)) {
    throw new Error(`Missing built file for size check: ${entry.file}. Run npm run build first.`);
  }
  measured[entry.name] = await measureGzip(entry.file);
}

// Guard: importing one icon must never pull the full icon set.
const singleIconSize = measured["SingleIcon(ArrowIcon)"];
const allIconsSize = measured["AllIcons"];
if (singleIconSize > allIconsSize * 0.2) {
  throw new Error(
    `SingleIcon(ArrowIcon) (${singleIconSize} B) is unexpectedly large vs AllIcons (${allIconsSize} B) — tree-shaking may be broken.`,
  );
}

const shouldWrite = process.argv.includes("--write") || !existsSync(budgetPath);
if (shouldWrite) {
  const budget = {};
  for (const [name, bytes] of Object.entries(measured)) {
    budget[name] = Math.ceil(bytes * 1.1);
  }
  writeFileSync(budgetPath, JSON.stringify(budget, null, 2) + "\n", "utf8");
  console.log("Wrote packages/ui/size-budget.json (measured + 10%).");
}

const budget = JSON.parse(readFileSync(budgetPath, "utf8"));
let failed = false;

console.log("Component / Entry        | Measured (gzip) | Budget (+10%) | Status");
console.log("-------------------------|-----------------|---------------|-------");
for (const [name, bytes] of Object.entries(measured)) {
  const limit = budget[name];
  const ok = typeof limit === "number" && bytes <= limit;
  if (!ok) failed = true;
  console.log(
    `${name.padEnd(24)} | ${`${bytes} B`.padStart(15)} | ${`${limit ?? "MISSING"} B`.padStart(13)} | ${ok ? "OK" : "OVER"}`,
  );
}

if (failed) {
  process.exitCode = 1;
}
