import { existsSync, readdirSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { cleanup, render } from "@testing-library/react";
import { createElement, type ComponentType } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { ModernUIProvider } from "../src/provider/ModernUIProvider";

const here = dirname(fileURLToPath(import.meta.url));
const srcDir = resolve(here, "../src");
const componentsDir = resolve(srcDir, "components");

interface StoryModule {
  default: {
    component?: ComponentType<Record<string, unknown>>;
    args?: Record<string, unknown>;
    render?: (args: Record<string, unknown>, context: Record<string, unknown>) => unknown;
  };
  [key: string]: unknown;
}

interface StoryObject {
  args?: Record<string, unknown>;
  render?: (args: Record<string, unknown>, context: Record<string, unknown>) => unknown;
}

function collectStoryFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectStoryFiles(full));
    } else if (entry.isFile() && entry.name.endsWith(".stories.tsx")) {
      results.push(full);
    }
  }
  return results.sort();
}

const storyFiles = collectStoryFiles(srcDir);

afterEach(cleanup);

describe("stories", () => {
  it("requires every Modern* component folder to have a <Name>.stories.tsx file", () => {
    const folders = readdirSync(componentsDir, { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && entry.name.startsWith("Modern"))
      .map((entry) => entry.name)
      .sort();

    expect(folders.length).toBeGreaterThan(0);

    for (const name of folders) {
      const storyPath = resolve(componentsDir, name, `${name}.stories.tsx`);
      expect(existsSync(storyPath), `Missing ${name}.stories.tsx`).toBe(true);
    }
  });

  it("finds at least one story file", () => {
    expect(storyFiles.length).toBeGreaterThan(0);
  });

  it.each(storyFiles.map((filePath) => [relative(srcDir, filePath), filePath] as const))(
    "renders every exported story in %s without throwing",
    async (_relPath, filePath) => {
      const mod = (await import(filePath)) as StoryModule;
      const meta = mod.default;
      const MetaComponent = meta.component;

      let renderedCount = 0;

      for (const [exportName, exported] of Object.entries(mod)) {
        if (exportName === "default" || exportName === "__namedExportsOrder") continue;
        const story = (exported ?? {}) as StoryObject;
        const mergedArgs = { ...(meta.args ?? {}), ...(story.args ?? {}) };
        const renderFn = story.render ?? meta.render;

        const node = renderFn
          ? renderFn(mergedArgs, { args: mergedArgs, name: exportName })
          : MetaComponent
            ? createElement(MetaComponent, mergedArgs)
            : null;

        expect(node, `Story ${filePath}#${exportName} produced nothing to render`).not.toBeNull();

        expect(() => {
          render(createElement(ModernUIProvider, null, node as never));
        }, `Story ${filePath}#${exportName} threw while rendering`).not.toThrow();

        cleanup();
        renderedCount += 1;
      }

      expect(renderedCount, `Story file ${filePath} rendered no stories`).toBeGreaterThan(0);
    },
  );
});
