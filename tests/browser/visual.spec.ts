import fs from "node:fs";
import path from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { listStories, openLayer, openStory, THEMES, waitForStableBox } from "./stories";

const IS_LINUX = process.platform === "linux";
const SKIP_REASON =
  "Visual snapshot tests run only on Linux (mcr.microsoft.com/playwright container) because Windows renders fonts differently. Use npm run visual:check locally.";

if (!IS_LINUX) {
  if (process.env.CI) {
    throw new Error("Visual snapshot tests cannot be skipped in CI.");
  }
  console.log(`[visual.spec.ts] Skipping on ${process.platform}: ${SKIP_REASON}`);
}

const MAX_HEIGHT = 2000;
const FIXED_TIME = new Date("2026-06-15T09:00:00Z");

const PATTERN_STORY_IDS = new Set([
  "patterns-list-page--default",
  "patterns-page-layout--overview",
]);

async function verifyFontsLoaded(page: Page, storyId: string): Promise<void> {
  const result = await page.evaluate(async () => {
    await document.fonts.ready;
    const errored = Array.from(document.fonts)
      .filter((f) => f.status === "error")
      .map((f) => f.family);

    const bodyFontVar = window
      .getComputedStyle(document.documentElement)
      .getPropertyValue("--font-body")
      .trim();
    const firstFamily = bodyFontVar.split(",")[0]?.replace(/['"]/g, "").trim() ?? "";

    // Check if any visible text element inside #storybook-root actually uses the skin's body font.
    const root = document.getElementById("storybook-root");
    let usesBodyFont = false;
    if (root && firstFamily && !firstFamily.startsWith("var(")) {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      let node: Node | null;
      while ((node = walker.nextNode())) {
        if (!node.textContent?.trim()) continue;
        const el = node.parentElement;
        if (!el) continue;
        const fam = window.getComputedStyle(el).fontFamily.toLowerCase();
        if (fam.includes(firstFamily.toLowerCase())) {
          usesBodyFont = true;
          break;
        }
      }
    }

    const loadedFamilies = new Set(
      Array.from(document.fonts)
        .filter((f) => f.status === "loaded")
        .map((f) => f.family.replace(/['"]/g, "").trim().toLowerCase()),
    );

    const isLoaded =
      !usesBodyFont ||
      loadedFamilies.has(firstFamily.toLowerCase()) ||
      Array.from(loadedFamilies).some((fam) => fam.includes(firstFamily.toLowerCase()));

    return { errored, firstFamily, usesBodyFont, isLoaded };
  });

  expect(result.errored, `Font faces failed to load in ${storyId}`).toEqual([]);
  expect(
    result.isLoaded,
    `Expected skin body font "${result.firstFamily}" to be loaded in ${storyId}`,
  ).toBe(true);
}

async function captureStory(
  page: Page,
  storyId: string,
  theme: (typeof THEMES)[number],
  width: number,
  suffix = "",
): Promise<void> {
  await page.setViewportSize({ width, height: 720 });
  await page.clock.setFixedTime(FIXED_TIME);

  const checkErrors = await openStory(page, storyId, { theme });
  await verifyFontsLoaded(page, storyId);

  // Give the viewport its final height BEFORE opening any layer so Radix poppers
  // are never dismissed by a post-open resize and fixed overlays fill the viewport.
  const scrollHeight = await page.evaluate(() => document.documentElement.scrollHeight);
  const finalHeight = Math.min(Math.max(scrollHeight, 720), MAX_HEIGHT);
  if (finalHeight !== 720) {
    await page.setViewportSize({ width, height: finalHeight });
    await waitForStableBox(page.locator("#storybook-root"));
  }

  const layer = await openLayer(page, storyId);
  const name = `${storyId}--${theme.skin}-${theme.scheme}${suffix}.png`;

  await expect(page).toHaveScreenshot(name, {
    fullPage: false,
    maxDiffPixels: 0,
    threshold: 0.02,
    animations: "disabled",
    caret: "hide",
  });

  if (layer) {
    await expect(layer, `Layer closed during screenshot of ${storyId}`).toBeVisible();
  }

  checkErrors();
}

const stories = listStories();
const visualStories = stories.filter((s) => s.tags.includes("visual"));

test.describe("Visual snapshots", () => {
  test.skip(!IS_LINUX, SKIP_REASON);

  test("every Modern* component has exactly one visual story and both pattern pages are tagged", () => {
    const componentsDir = path.resolve(process.cwd(), "packages/ui/src/components");
    const components = fs
      .readdirSync(componentsDir)
      .filter(
        (name) =>
          name.startsWith("Modern") && fs.statSync(path.join(componentsDir, name)).isDirectory(),
      )
      .sort();

    const problems: string[] = [];
    for (const comp of components) {
      const matches = visualStories.filter((s) => s.title.endsWith(`/${comp}`));
      if (matches.length === 0) {
        problems.push(`${comp}: missing visual story`);
      } else if (matches.length > 1) {
        problems.push(
          `${comp}: expected 1 visual story, found ${matches.length} (${matches.map((m) => m.id).join(", ")})`,
        );
      }
    }

    for (const patternId of PATTERN_STORY_IDS) {
      if (!visualStories.some((s) => s.id === patternId)) {
        problems.push(`Pattern ${patternId}: missing visual tag`);
      }
    }

    expect(problems, `Visual tag coverage errors:\n${problems.join("\n")}`).toEqual([]);
  });

  for (const theme of THEMES) {
    for (const story of visualStories) {
      test(`${story.id} [${theme.skin}/${theme.scheme}]`, async ({ page }) => {
        await captureStory(page, story.id, theme, 1000);
      });

      if (PATTERN_STORY_IDS.has(story.id)) {
        test(`${story.id} [${theme.skin}/${theme.scheme}] @390px`, async ({ page }) => {
          await captureStory(page, story.id, theme, 390, "-390");
        });
      }
    }
  }
});
