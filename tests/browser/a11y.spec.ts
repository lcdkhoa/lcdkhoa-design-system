import fs from "node:fs";
import { createRequire } from "node:module";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { listStories, openStory, readStoryA11yParameter, THEMES } from "./stories";

const require = createRequire(import.meta.url);
const baseAxeSource = fs.readFileSync(require.resolve("axe-core"), "utf8");

const PAGE_LEVEL_RULES = ["region", "page-has-heading-one", "landmark-one-main"];

const stories = listStories();

for (const theme of THEMES) {
  for (const story of stories) {
    test(`${story.id} [${theme.skin}/${theme.scheme}]`, async ({ page }) => {
      const checkErrors = await openStory(page, story.id, { theme });

      const storyA11y = await readStoryA11yParameter(page);
      const disabledRules = [...PAGE_LEVEL_RULES];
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

      const results = await new AxeBuilder({ page, axeSource })
        .disableRules(disabledRules)
        .analyze();

      checkErrors();

      const summary = results.violations.map((v) => ({
        id: v.id,
        impact: v.impact,
        description: v.description,
        nodes: v.nodes.map((n) => ({ target: n.target, failureSummary: n.failureSummary })),
      }));

      expect(
        summary,
        `axe violations in ${story.id} [${theme.skin}/${theme.scheme}]:\n${JSON.stringify(summary, null, 2)}`,
      ).toEqual([]);
    });
  }
}
