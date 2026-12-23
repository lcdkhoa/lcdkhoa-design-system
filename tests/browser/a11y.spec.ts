import fs from "node:fs";
import { createRequire } from "node:module";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import {
  listStories,
  OPEN_LAYERS,
  openLayer,
  openStory,
  readStoryA11yParameter,
  THEMES,
} from "./stories";

const require = createRequire(import.meta.url);
const baseAxeSource = fs.readFileSync(require.resolve("axe-core"), "utf8");

const PAGE_LEVEL_RULES = ["region", "page-has-heading-one", "landmark-one-main"];

async function runAxeCheck(
  page: Page,
  label: string,
  extraDisabledRules: string[] = [],
): Promise<void> {
  const storyA11y = await readStoryA11yParameter(page);
  const disabledRules = [...PAGE_LEVEL_RULES, ...extraDisabledRules];
  const rulesWithSelector: Array<{ id: string; enabled?: boolean; selector?: string }> = [];

  if (storyA11y?.config?.rules) {
    for (const rule of storyA11y.config.rules) {
      if (rule.selector) {
        rulesWithSelector.push(rule);
      } else if (rule.enabled === false) {
        disabledRules.push(rule.id);
      }
    }
  }

  const axeSource =
    rulesWithSelector.length > 0
      ? `${baseAxeSource}\nwindow.axe.configure(${JSON.stringify({ rules: rulesWithSelector })});`
      : baseAxeSource;

  const results = await new AxeBuilder({ page, axeSource }).disableRules(disabledRules).analyze();

  const summary = results.violations.map((v) => ({
    id: v.id,
    impact: v.impact,
    description: v.description,
    nodes: v.nodes.map((n) => ({ target: n.target, failureSummary: n.failureSummary })),
  }));

  expect(summary, `axe violations in ${label}:\n${JSON.stringify(summary, null, 2)}`).toEqual([]);
}

const stories = listStories();

for (const theme of THEMES) {
  for (const story of stories) {
    test(`${story.id} [${theme.skin}/${theme.scheme}]`, async ({ page }) => {
      const checkErrors = await openStory(page, story.id, { theme });
      await runAxeCheck(page, `${story.id} [${theme.skin}/${theme.scheme}]`);
      checkErrors();
    });

    if (Object.hasOwn(OPEN_LAYERS, story.id)) {
      test(`${story.id} [${theme.skin}/${theme.scheme}] [open layer]`, async ({ page }) => {
        const checkErrors = await openStory(page, story.id, { theme });
        const layer = await openLayer(page, story.id);
        expect(layer, `Expected open layer for ${story.id}`).not.toBeNull();
        const waitRole = OPEN_LAYERS[story.id]!.waitRole;
        // Radix hideOthers sets aria-hidden="true" (not inert) on #storybook-root while
        // keeping focus inside open menu/listbox layers; keyboard.spec.ts verifies Tab and
        // Shift+Tab stay inside all three. Dialogs keep aria-hidden-focus enabled.
        const extraDisabled =
          waitRole === "menu" || waitRole === "listbox" ? ["aria-hidden-focus"] : [];
        await runAxeCheck(
          page,
          `${story.id} [${theme.skin}/${theme.scheme}] [open layer]`,
          extraDisabled,
        );
        await expect(layer!).toBeVisible();
        checkErrors();
      });
    }
  }
}
