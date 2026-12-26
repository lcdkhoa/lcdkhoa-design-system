import { expect, test } from "@playwright/test";
import { openStory, pressOutside } from "./stories";

test.describe("ModernDrawer layout and behavior", () => {
  test("positions left/right edges at viewport boundary with full height", async ({ page }) => {
    const checkErrors = await openStory(page, "ui-moderndrawer--default");
    await page.getByRole("button", { name: "Mở menu trái" }).click();
    const leftDialog = page.getByRole("dialog", { name: "Menu chính" });
    await expect(leftDialog).toBeVisible();
    const vp = page.viewportSize()!;
    const leftBox = (await leftDialog.boundingBox())!;
    expect(Math.abs(leftBox.x)).toBeLessThan(1);
    expect(Math.abs(leftBox.height - vp.height)).toBeLessThan(1);
    await page.keyboard.press("Escape");

    await page.getByRole("button", { name: "Mở mục lục phải" }).click();
    const rightDialog = page.getByRole("dialog", { name: "Mục lục" });
    await expect(rightDialog).toBeVisible();
    const rightBox = (await rightDialog.boundingBox())!;
    expect(Math.abs(rightBox.x + rightBox.width - vp.width)).toBeLessThan(1);
    expect(Math.abs(rightBox.height - vp.height)).toBeLessThan(1);
    checkErrors();
  });

  test("caps width at 280px on desktop and 86vw on 320px screen, clicking remaining backdrop closes", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    const checkErrors = await openStory(page, "ui-moderndrawer--default");
    await page.getByRole("button", { name: "Mở menu trái" }).click();
    const dialog = page.getByRole("dialog", { name: "Menu chính" });
    await expect(dialog).toBeVisible();
    const desktopBox = (await dialog.boundingBox())!;
    expect(Math.abs(desktopBox.width - 280)).toBeLessThan(1);
    await page.keyboard.press("Escape");

    await page.setViewportSize({ width: 320, height: 640 });
    await page.getByRole("button", { name: "Mở menu rộng 320" }).click();
    const mobileDialog = page.getByRole("dialog", { name: "Menu rộng" });
    await expect(mobileDialog).toBeVisible();
    const mobileBox = (await mobileDialog.boundingBox())!;
    expect(Math.abs(mobileBox.width - 320 * 0.86)).toBeLessThan(1.5);
    await pressOutside(page, 310, 300);
    await expect(mobileDialog).toBeHidden();
    checkErrors();
  });

  test("scrolls long content inside drawer while keeping page scroll locked and supports height: 100% child", async ({
    page,
  }) => {
    const checkErrors = await openStory(page, "ui-moderndrawer--long-content");

    // Verify page behind actually scrolls when drawer is closed
    await page.mouse.move(500, 300);
    await page.mouse.wheel(0, 300);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);

    await page.getByRole("button", { name: "Mở nội dung dài" }).click();
    const dialog = page.getByRole("dialog", { name: "Danh sách dài" });
    await expect(dialog).toBeVisible();

    const scrollWhileOpen = await page.evaluate(() => window.scrollY);

    // Turning mouse wheel over backdrop must not scroll the page behind
    await page.mouse.move(800, 300);
    await page.mouse.wheel(0, 400);
    await page.waitForTimeout(100);
    expect(await page.evaluate(() => window.scrollY)).toBe(scrollWhileOpen);

    const scrollMetrics = await dialog.evaluate((el) => {
      const scrollable = el.querySelector<HTMLElement>('[class*="scrollRegion"]')!;
      scrollable.scrollTop = 400;
      return {
        scrollHeight: scrollable.scrollHeight,
        clientHeight: scrollable.clientHeight,
        scrollTop: scrollable.scrollTop,
        pageScrollY: window.scrollY,
      };
    });
    expect(scrollMetrics.scrollHeight).toBeGreaterThan(scrollMetrics.clientHeight);
    expect(scrollMetrics.scrollTop).toBeGreaterThan(0);
    expect(scrollMetrics.pageScrollY).toBe(scrollWhileOpen);

    await page.keyboard.press("Escape");

    await page.getByRole("button", { name: "Mở con full height" }).click();
    const fullDialog = page.getByRole("dialog", { name: "Full height" });
    await expect(fullDialog).toBeVisible();
    const fullCheck = await fullDialog.evaluate((el) => {
      const child = el.querySelector<HTMLElement>('[data-testid="full-height-child"]')!;
      return {
        dialogHeight: el.getBoundingClientRect().height,
        childHeight: child.getBoundingClientRect().height,
      };
    });
    expect(Math.abs(fullCheck.childHeight - fullCheck.dialogHeight)).toBeLessThan(2);
    checkErrors();
  });

  test("hides close button until first Tab focus and keeps it inside viewport even after scrolling", async ({
    page,
  }) => {
    const checkErrors = await openStory(page, "ui-moderndrawer--long-content");
    await page.getByRole("button", { name: "Mở nội dung dài" }).click();
    const dialog = page.getByRole("dialog", { name: "Danh sách dài" });
    await expect(dialog).toBeVisible();
    const closeBtn = dialog.getByRole("button", { name: "Đóng" });

    const hiddenBox = (await closeBtn.boundingBox())!;
    expect(hiddenBox.width).toBeLessThanOrEqual(2);

    await dialog.evaluate((el) => {
      const scrollable = el.querySelector<HTMLElement>('[class*="scrollRegion"]')!;
      scrollable.scrollTop = 500;
    });

    await page.keyboard.press("Tab");
    await expect(closeBtn).toBeFocused();
    const visibleBox = (await closeBtn.boundingBox())!;
    const dialogBox = (await dialog.boundingBox())!;
    expect(visibleBox.width).toBeGreaterThanOrEqual(24);
    expect(visibleBox.y).toBeGreaterThanOrEqual(dialogBox.y);
    expect(visibleBox.x + visibleBox.width).toBeLessThanOrEqual(dialogBox.x + dialogBox.width + 1);
    const inScrollRegion = await closeBtn.evaluate(
      (el) => el.closest('[class*="scrollRegion"]') !== null,
    );
    expect(inScrollRegion, "close button must stay outside the scrollable region").toBe(false);
    checkErrors();
  });

  test("closes on Escape returning focus to opener and handles nested ModernDialog in order", async ({
    page,
  }) => {
    const checkErrors = await openStory(page, "ui-moderndrawer--with-dialog");
    const opener = page.getByRole("button", { name: "Mở ngăn có dialog" });
    await opener.click();
    const drawer = page.getByRole("dialog", { name: "Ngăn có hộp thoại" });
    await expect(drawer).toBeVisible();

    await page.getByRole("button", { name: "Mở hộp thoại xác nhận" }).click();
    const innerDialog = page.getByRole("dialog", { name: "Xác nhận" });
    await expect(innerDialog).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(innerDialog).toBeHidden();
    await expect(drawer).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(drawer).toBeHidden();
    await expect(opener).toBeFocused();
    checkErrors();
  });

  test("animates from -100% on left, 100% on right and on ModernFormDrawer", async ({ page }) => {
    // Use page.goto directly (not openStory) so animations are NOT disabled.
    const checkAnimation = async (storyId: string, triggerName: string, expectedFrom: string) => {
      await page.goto(
        `/iframe.html?id=${encodeURIComponent(storyId)}&viewMode=story&globals=skin:nha-nho;scheme:light;locale:vi`,
        { waitUntil: "domcontentloaded" },
      );
      const trigger = page.getByRole("button", { name: triggerName });
      await expect(trigger).toBeVisible();
      // Freeze CSS animations so getAnimations() still reports them on a busy machine.
      await page.addStyleTag({
        content: "*, *::before, *::after { animation-play-state: paused !important; }",
      });
      await trigger.click();
      const dialog = page.getByRole("dialog").first();
      await expect(dialog).toBeAttached();
      const firstTransform = await dialog.evaluate((el) => {
        const anim = el.getAnimations()[0];
        if (!anim || !anim.effect || !("getKeyframes" in anim.effect)) return null;
        const frames = (anim.effect as KeyframeEffect).getKeyframes();
        return frames[0]?.transform ?? null;
      });
      expect(firstTransform, `${storyId} (${triggerName})`).toBe(expectedFrom);
    };

    await checkAnimation("ui-moderndrawer--default", "Mở menu trái", "translateX(-100%)");
    await checkAnimation("ui-moderndrawer--default", "Mở mục lục phải", "translateX(100%)");
    await checkAnimation("ui-modernformdrawer--default", "Mở ngăn biểu mẫu", "translateX(100%)");
  });
});
