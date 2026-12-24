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

  test("menu trigger tooltip hides while open and suppresses refocus after all 3 close methods", async ({
    page,
  }) => {
    const checkErrors = await openStory(page, "patterns-overlays--tooltip-on-trigger");
    const menuBtn = page.getByRole("button", { name: "Tài khoản" });

    // Hover -> tooltip shows; click -> menu opens & tooltip disappears
    await menuBtn.hover();
    await expect(page.getByRole("tooltip")).toBeVisible();
    await menuBtn.click();
    await expect(page.getByRole("menu")).toBeVisible();
    await expect(page.getByRole("tooltip")).toHaveCount(0);

    // 1. Close by Escape
    await page.keyboard.press("Escape");
    await expect(page.getByRole("menu")).toHaveCount(0);
    await expect(menuBtn).toBeFocused();
    await page.waitForTimeout(500);
    await expect(page.getByRole("tooltip")).toHaveCount(0);

    // 2. Close by selecting an item
    await page.keyboard.press("Enter");
    await expect(page.getByRole("menu")).toBeVisible();
    await page.getByRole("menuitem", { name: "Hồ sơ" }).click();
    await expect(page.getByRole("menu")).toHaveCount(0);
    await expect(menuBtn).toBeFocused();
    await page.waitForTimeout(500);
    await expect(page.getByRole("tooltip")).toHaveCount(0);

    // 3. Close by clicking outside (modal menu sets aria-hidden on background,
    // so click outside by coordinates instead of accessible role).
    await menuBtn.click();
    await expect(page.getByRole("menu")).toBeVisible();
    // Radix attaches its document pointerdown listener in a setTimeout after mount.
    await page.waitForTimeout(100);
    await page.mouse.click(400, 300);
    await expect(page.getByRole("menu")).toHaveCount(0);
    await expect(menuBtn).toBeFocused();
    await page.waitForTimeout(500);
    await expect(page.getByRole("tooltip")).toHaveCount(0);

    // Tab away and Shift+Tab back -> tooltip shows
    await page.keyboard.press("Tab");
    await expect(page.getByRole("button", { name: "Bộ lọc" })).toBeFocused();
    await page.keyboard.press("Shift+Tab");
    await expect(menuBtn).toBeFocused();
    await expect(page.getByRole("tooltip")).toBeVisible();
    await expect(page.getByRole("tooltip")).toContainText("Mở menu tài khoản");

    checkErrors();
  });

  test("popover closed by clicking another button allows tooltip on Shift+Tab back", async ({
    page,
  }) => {
    const checkErrors = await openStory(page, "patterns-overlays--tooltip-on-trigger");
    const filterBtn = page.getByRole("button", { name: "Bộ lọc" });
    const otherBtn = page.getByRole("button", { name: "Nút khác" });

    await filterBtn.click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await expect(page.getByRole("tooltip")).toHaveCount(0);

    // Wait for the outside-press listener to attach after mount.
    await page.waitForTimeout(100);
    await otherBtn.click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(otherBtn).toBeFocused();

    await page.keyboard.press("Shift+Tab");
    await expect(filterBtn).toBeFocused();
    await expect(page.getByRole("tooltip")).toBeVisible();
    await expect(page.getByRole("tooltip")).toContainText("Lọc danh sách");
    checkErrors();
  });

  test("popover closed by Escape after keyboard or mouse open keeps tooltip quiet until Tab cycle", async ({
    page,
  }) => {
    const checkErrors = await openStory(page, "patterns-overlays--tooltip-on-trigger");
    const filterBtn = page.getByRole("button", { name: "Bộ lọc" });

    // Open with keyboard (Enter), close with Escape
    await filterBtn.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(filterBtn).toBeFocused();
    await page.waitForTimeout(500);
    await expect(page.getByRole("tooltip")).toHaveCount(0);

    // Open with mouse (click), close with Escape
    await filterBtn.click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(filterBtn).toBeFocused();
    await page.waitForTimeout(500);
    await expect(page.getByRole("tooltip")).toHaveCount(0);

    // Tab away and Shift+Tab back -> tooltip shows
    await page.keyboard.press("Tab");
    await expect(page.getByRole("button", { name: "Nút khác" })).toBeFocused();
    await page.keyboard.press("Shift+Tab");
    await expect(filterBtn).toBeFocused();
    await expect(page.getByRole("tooltip")).toBeVisible();
    await expect(page.getByRole("tooltip")).toContainText("Lọc danh sách");
    checkErrors();
  });

  test("pen pointer hover opens tooltip while touch pointer does not", async ({ page }) => {
    const checkErrors = await openStory(page, "ui-moderntooltip--default");
    const button = page.getByRole("button", { name: /Bấm/ });

    await button.evaluate((el) => {
      const rect = el.getBoundingClientRect();
      const opts = {
        bubbles: true,
        cancelable: true,
        clientX: rect.left + rect.width / 2,
        clientY: rect.top + rect.height / 2,
        pointerType: "touch",
      };
      el.dispatchEvent(new PointerEvent("pointerenter", opts));
      el.dispatchEvent(new PointerEvent("pointermove", opts));
    });
    await page.waitForTimeout(250);
    await expect(page.getByRole("tooltip")).toHaveCount(0);

    await button.evaluate((el) => {
      const rect = el.getBoundingClientRect();
      const opts = {
        bubbles: true,
        cancelable: true,
        clientX: rect.left + rect.width / 2,
        clientY: rect.top + rect.height / 2,
        pointerType: "pen",
      };
      el.dispatchEvent(new PointerEvent("pointerenter", opts));
      el.dispatchEvent(new PointerEvent("pointermove", opts));
    });
    await expect(page.getByRole("tooltip")).toBeVisible();
    await expect(page.getByRole("tooltip")).toContainText("Gợi ý phía trên nút");
    checkErrors();
  });

  test("keyboard Enter and ArrowDown open menu with tooltip trigger", async ({ page }) => {
    const checkErrors = await openStory(page, "patterns-overlays--tooltip-on-trigger");
    const menuBtn = page.getByRole("button", { name: "Tài khoản" });

    await menuBtn.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("menu")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("menu")).toHaveCount(0);

    await page.keyboard.press("ArrowDown");
    await expect(page.getByRole("menu")).toBeVisible();
    await page.keyboard.press("Escape");
    checkErrors();
  });

  test("tapping menu trigger with tooltip opens menu and never mounts tooltip", async ({
    browser,
  }) => {
    const context = await browser.newContext({ hasTouch: true });
    const page = await context.newPage();
    try {
      const checkErrors = await openStory(page, "patterns-overlays--tooltip-on-trigger");
      const menuBtn = page.getByRole("button", { name: "Tài khoản" });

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

      await menuBtn.tap();
      await expect(page.getByRole("menu")).toBeVisible();
      await page.waitForTimeout(500);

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
});
