import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, "..");
const tokensDir = resolve(repoRoot, "packages/design-tokens");
const uiDir = resolve(repoRoot, "packages/ui");
const isWin = process.platform === "win32";
const npmCmd = isWin ? "npm.cmd" : "npm";

const COMPONENTS = [
  "ModernUIProvider",
  "ModernButton",
  "ModernIconButton",
  "ModernChip",
  "ModernNumberBadge",
  "ModernAlert",
  "ModernEmptyState",
  "ModernSaveStatus",
  "ModernCopyButton",
  "ModernShareButton",
  "ModernHelpTooltip",
  "ModernField",
  "ModernTextField",
  "ModernCheckbox",
  "ModernRadio",
  "ModernRadioGroup",
  "ModernToggle",
  "ModernSearchBar",
  "ModernDropzone",
  "ModernSelect",
  "ModernDateTimePicker",
  "ModernMenu",
  "ModernImportButton",
  "ModernPopover",
  "ModernSnackbar",
  "ModernLoadingOverlay",
  "ModernDialog",
  "ModernFormDrawer",
  "ModernText",
  "ModernSkeleton",
  "ModernPanel",
  "ModernGroupCard",
  "ModernMarginRow",
  "ModernStubCard",
  "ModernStatStrip",
  "ModernBreadcrumb",
  "ModernPageHeader",
  "ModernPageContainer",
  "ModernAppPage",
  "ModernLazyBoundary",
  "ModernTabs",
  "ModernPagination",
  "ModernTable",
  "ModernFilter",
  "ModernSpinner",
  "ModernProgressBar",
  "ModernAvatar",
  "ModernAccordion",
  "ModernTooltip",
  "ModernToggleGroup",
  "ModernSlider",
  "ModernDrawer",
];

function run(cmd, args, cwd) {
  return execFileSync(cmd, args, {
    cwd,
    encoding: "utf8",
    shell: isWin && cmd.endsWith(".cmd"),
    stdio: ["ignore", "pipe", "pipe"],
  });
}

function runInherit(cmd, args, cwd) {
  execFileSync(cmd, args, {
    cwd,
    shell: isWin && cmd.endsWith(".cmd"),
    stdio: "inherit",
  });
}

const tempDir = mkdtempSync(join(tmpdir(), "lcdkhoa-ui-smoke-"));

try {
  // Pack both workspace packages.
  const tokensPack = JSON.parse(
    run(npmCmd, ["pack", "--json", "--pack-destination", tempDir], tokensDir),
  );
  const uiPack = JSON.parse(run(npmCmd, ["pack", "--json", "--pack-destination", tempDir], uiDir));
  const tokensTgz = join(tempDir, tokensPack[0].filename);
  const uiTgz = join(tempDir, uiPack[0].filename);

  for (const [label, info] of [
    ["design-tokens", tokensPack[0]],
    ["ui", uiPack[0]],
  ]) {
    const filePaths = info.files.map((x) => x.path);
    assert.ok(filePaths.includes("LICENSE"), `${label} tarball must contain LICENSE`);
    for (const f of filePaths) {
      assert.ok(!f.startsWith("src/"), `${label} tarball must not contain src/: ${f}`);
      assert.ok(!f.startsWith("tests/"), `${label} tarball must not contain tests/: ${f}`);
      assert.ok(!/(^|\/)\.env/.test(f), `${label} tarball must not contain .env*: ${f}`);
    }
  }

  // Scaffold a minimal Next 16 App Router + React 19 + Tailwind v4 app.
  const appDir = join(tempDir, "next-app");
  mkdirSync(join(appDir, "app/components"), { recursive: true });

  writeFileSync(
    join(appDir, "package.json"),
    JSON.stringify(
      {
        name: "lcdkhoa-ui-smoke-next",
        private: true,
        scripts: { build: "next build" },
      },
      null,
      2,
    ),
    "utf8",
  );

  writeFileSync(
    join(appDir, "postcss.config.mjs"),
    `export default { plugins: { "@tailwindcss/postcss": {} } };\n`,
    "utf8",
  );

  writeFileSync(
    join(appDir, "next.config.mjs"),
    `/** @type {import('next').NextConfig} */\nconst nextConfig = {};\nexport default nextConfig;\n`,
    "utf8",
  );

  writeFileSync(
    join(appDir, "tsconfig.json"),
    JSON.stringify(
      {
        compilerOptions: {
          target: "ES2022",
          lib: ["dom", "dom.iterable", "esnext"],
          allowJs: true,
          skipLibCheck: true,
          strict: true,
          noEmit: true,
          esModuleInterop: true,
          module: "esnext",
          moduleResolution: "bundler",
          resolveJsonModule: true,
          isolatedModules: true,
          jsx: "react-jsx",
          incremental: true,
          plugins: [{ name: "next" }],
        },
        include: ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
        exclude: ["node_modules"],
      },
      null,
      2,
    ),
    "utf8",
  );

  writeFileSync(
    join(appDir, "app/globals.css"),
    [
      "@layer theme, base, lcdkhoa, components, utilities;",
      '@import "tailwindcss";',
      '@import "@lcdkhoa/design-tokens/css/all.css";',
      '@import "@lcdkhoa/ui/styles.layer.css";',
      "",
    ].join("\n"),
    "utf8",
  );

  // Client wrapper required by React Server Components (functions cannot cross the
  // Server -> Client boundary directly from app/layout.tsx).
  writeFileSync(
    join(appDir, "app/providers.tsx"),
    [
      '"use client";',
      'import Link from "next/link";',
      'import type { ReactNode } from "react";',
      'import { ModernUIProvider } from "@lcdkhoa/ui";',
      "",
      "export function Providers({ children }: { children: ReactNode }) {",
      "  return (",
      '    <ModernUIProvider locale="vi" LinkComponent={Link}>',
      "      {children}",
      "    </ModernUIProvider>",
      "  );",
      "}",
      "",
    ].join("\n"),
    "utf8",
  );

  // Server Component layout wrapping children in the Client Providers component.
  writeFileSync(
    join(appDir, "app/layout.tsx"),
    [
      'import type { ReactNode } from "react";',
      'import { Providers } from "./providers";',
      'import "./globals.css";',
      "",
      "export default function RootLayout({ children }: { children: ReactNode }) {",
      "  return (",
      '    <html lang="vi" data-lh-skin="nha-nho" data-lh-scheme="light">',
      "      <body>",
      "        <Providers>{children}</Providers>",
      "      </body>",
      "    </html>",
      "  );",
      "}",
      "",
    ].join("\n"),
    "utf8",
  );

  // Client Component using onClick + form controls.
  writeFileSync(
    join(appDir, "app/components/CounterButton.tsx"),
    [
      '"use client";',
      'import { useState } from "react";',
      'import { ModernButton } from "@lcdkhoa/ui/ModernButton";',
      'import { ModernCheckbox } from "@lcdkhoa/ui/ModernCheckbox";',
      'import { ModernDateTimePicker } from "@lcdkhoa/ui/ModernDateTimePicker";',
      'import { ModernSelect } from "@lcdkhoa/ui/ModernSelect";',
      'import { ModernTextField } from "@lcdkhoa/ui/ModernTextField";',
      'import { ModernToggle } from "@lcdkhoa/ui/ModernToggle";',
      "",
      "export function CounterButton() {",
      "  const [count, setCount] = useState(0);",
      "  return (",
      "    <form onSubmit={(e) => { e.preventDefault(); setCount((c) => c + 1); }}>",
      '      <ModernTextField name="title" label="Course title" />',
      '      <ModernSelect name="subject" label="Subject" options={[{ value: "", label: "All" }, { value: "math", label: "Math" }]} />',
      '      <ModernDateTimePicker mode="date" name="dueDate" label="Due date" presets={false} />',
      '      <ModernCheckbox name="agree" label="Agree" />',
      '      <ModernToggle name="notify" label="Notify" />',
      '      <ModernButton type="submit">',
      "        Clicked {count}",
      "      </ModernButton>",
      "    </form>",
      "  );",
      "}",
      "",
    ].join("\n"),
    "utf8",
  );

  // Server Component page using icon, ModernEmptyState, ModernButton (link), and Client Component.
  writeFileSync(
    join(appDir, "app/page.tsx"),
    [
      'import { ModernButton, ModernEmptyState, ModernNumberBadge } from "@lcdkhoa/ui";',
      'import { BookIcon } from "@lcdkhoa/ui/icons";',
      'import { CounterButton } from "./components/CounterButton";',
      "",
      "export default function HomePage() {",
      "  return (",
      '    <main className="p-6">',
      "      <ModernNumberBadge n={1} />",
      "      <ModernEmptyState",
      "        icon={<BookIcon size={32} />}",
      '        title="Empty Course"',
      '        description="Start by adding a lesson."',
      "        action={",
      '          <ModernButton href="/start" withArrow>',
      "            Get started",
      "          </ModernButton>",
      "        }",
      "      />",
      "      <CounterButton />",
      "    </main>",
      "  );",
      "}",
      "",
    ].join("\n"),
    "utf8",
  );

  console.log("Installing Next.js smoke dependencies in temp folder...");
  runInherit(
    npmCmd,
    [
      "install",
      "--ignore-scripts",
      "--no-audit",
      "--no-fund",
      tokensTgz,
      uiTgz,
      "next@16",
      "react@19",
      "react-dom@19",
      "tailwindcss@4",
      "@tailwindcss/postcss@4",
      "postcss@8",
      "typescript@5",
      "@types/node@24",
      "@types/react@19",
      "@types/react-dom@19",
    ],
    appDir,
  );

  console.log("Running next build...");
  runInherit(npmCmd, ["run", "build"], appDir);

  // Verify prerendered HTML contains the button, link, and icon SVG.
  const htmlPath = join(appDir, ".next/server/app/index.html");
  const html = readFileSync(htmlPath, "utf8");
  assert.ok(html.includes("Get started"), "Prerendered HTML missing ModernButton link label");
  assert.ok(html.includes("Clicked"), "Prerendered HTML missing Client Component button");
  assert.ok(html.includes("<svg"), "Prerendered HTML missing icon SVG");
  assert.ok(
    html.includes("lcd-ModernEmptyState-root"),
    "Prerendered HTML missing EmptyState class",
  );

  // Verify ESM import & CJS require of every subpath.
  writeFileSync(
    join(appDir, "verify-subpaths.mjs"),
    [
      'import assert from "node:assert/strict";',
      'import { createRequire } from "node:module";',
      `const components = ${JSON.stringify(COMPONENTS)};`,
      "const req = createRequire(import.meta.url);",
      'const rootEsm = await import("@lcdkhoa/ui");',
      'const rootCjs = req("@lcdkhoa/ui");',
      "for (const name of components) {",
      '  assert.equal(typeof rootEsm[name], "function", `root ESM missing ${name}`);',
      '  assert.equal(typeof rootCjs[name], "function", `root CJS missing ${name}`);',
      "  const subEsm = await import(`@lcdkhoa/ui/${name}`);",
      "  const subCjs = req(`@lcdkhoa/ui/${name}`);",
      '  assert.equal(typeof subEsm[name], "function", `subpath ESM missing ${name}`);',
      '  assert.equal(typeof subCjs[name], "function", `subpath CJS missing ${name}`);',
      "}",
      'const iconsEsm = await import("@lcdkhoa/ui/icons");',
      'const iconsCjs = req("@lcdkhoa/ui/icons");',
      'assert.equal(typeof iconsEsm.BookIcon, "function", "icons ESM missing BookIcon");',
      'assert.equal(typeof iconsCjs.BookIcon, "function", "icons CJS missing BookIcon");',
    ].join("\n"),
    "utf8",
  );
  execFileSync(process.execPath, [join(appDir, "verify-subpaths.mjs")], {
    cwd: appDir,
    stdio: "inherit",
  });

  // Verify TypeScript checks under both bundler and nodenext resolution.
  const tscBin = join(appDir, "node_modules/typescript/bin/tsc");
  writeFileSync(
    join(appDir, "typecheck-imports.ts"),
    [
      'import "@lcdkhoa/design-tokens/css/all.css";',
      'import "@lcdkhoa/ui/styles.css";',
      'import "@lcdkhoa/ui/styles.layer.css";',
      ...COMPONENTS.map((name) => `import { ${name} } from "@lcdkhoa/ui/${name}";`),
      'import { BookIcon } from "@lcdkhoa/ui/icons";',
      `void [${COMPONENTS.join(", ")}, BookIcon];`,
      "",
    ].join("\n"),
    "utf8",
  );

  for (const moduleResolution of ["bundler", "nodenext"]) {
    const moduleMode = moduleResolution === "nodenext" ? "nodenext" : "esnext";
    execFileSync(
      process.execPath,
      [
        tscBin,
        "--noEmit",
        "--strict",
        "--skipLibCheck",
        "--noUncheckedSideEffectImports",
        "--module",
        moduleMode,
        "--moduleResolution",
        moduleResolution,
        join(appDir, "typecheck-imports.ts"),
      ],
      { cwd: appDir, stdio: "inherit" },
    );
  }

  console.log(
    "smoke-ui passed: Next 16 build, client next/link provider, HTML, ESM/CJS subpaths, and bundler/nodenext types verified.",
  );
} finally {
  rmSync(tempDir, { recursive: true, force: true });
}
