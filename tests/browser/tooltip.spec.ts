import { expect, test } from "@playwright/test";
import { openStory } from "./stories";

test.describe("ModernTooltip browser behavior", () => {
  test("hover shows tooltip and leaving hides it", async ({ page }) => {
    const checkErrors = await openStory(page, "ui-moderntooltip--default");
    const button = page.getByRole("button", { name: /Bấm/ });

    await button.hover();
    await expect(page.getByRole("tooltip")).toBeVisible();
    await expect(page.getByRole("tooltip")).toContainText("Gợi ý phía trên nút");

    await page.mouse.move(500, 300, { steps: 5 });
    await expect(page.getByRole("tooltip")).toHaveCount(0);
    checkErrors();
  });

  test("tapping a button runs it and never mounts a tooltip", async ({ browser }) => {
    const context = await browser.newContext({ hasTouch: true });
    const page = await context.newPage();
    try {
      const checkErrors = await openStory(page, "ui-moderntooltip--default");
      const button = page.getByRole("button", { name: /Bấm \(0\)/ });

      await page.evaluate(() => {
        (window as unknown as { __tooltipSeen: boolean }).__tooltipSeen = false;
        const obs = new MutationObserver(() => {
          if (document.querySelector('[role="tooltip"]')) {
            (window as unknown as { __tooltipSeen: boolean }).__tooltipSeen = true;
          }
        });
        obs.observe(document.body, { childList: true, subtree: true });
        (window as unknown as { __tooltipObs: MutationObserver }).__tooltipObs = obs;
      });

      await button.tap();
      await page.waitForTimeout(500);

      await expect(page.getByRole("button", { name: /Bấm \(1\)/ })).toBeVisible();
      const tooltipSeen = await page.evaluate(() => {
        const w = window as unknown as { __tooltipSeen: boolean; __tooltipObs: MutationObserver };
        w.__tooltipObs.disconnect();
        return w.__tooltipSeen;
      });
      expect(tooltipSeen).toBe(false);
      checkErrors();
    } finally {
      await context.close();
    }
  });

  test("disabled button wrapped in span shows tooltip on hover", async ({ page }) => {
    const checkErrors = await openStory(page, "ui-moderntooltip--disabled-button");
    const wrapper = page.locator("span", { has: page.getByRole("button", { name: "Tiếp tục" }) });

    await wrapper.hover();
    await expect(page.getByRole("tooltip")).toBeVisible();
    await expect(page.getByRole("tooltip")).toContainText("Cần hoàn thành bài học trước");
    checkErrors();
  });
});
