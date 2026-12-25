import { expect, test } from "@playwright/test";
import { openStory } from "./stories";

const storyId = "ui-moderndialog--full-screen-without-header";

const viewports = [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
];

for (const viewport of viewports) {
  test(`fullScreen fills a ${viewport.width}x${viewport.height} viewport`, async ({ page }) => {
    await page.setViewportSize(viewport);
    const checkErrors = await openStory(page, storyId);

    await page.getByRole("button", { name: "Mở hộp thoại toàn màn hình" }).click();

    const dialog = page.getByRole("dialog", { name: "Xem hồ sơ" });
    await expect(dialog).toBeVisible();

    await expect
      .poll(async () => {
        const box = await dialog.boundingBox();
        if (!box) return null;

        return {
          x: Math.round(box.x),
          y: Math.round(box.y),
          width: Math.round(box.width),
          height: Math.round(box.height),
        };
      })
      .toEqual({
        x: 0,
        y: 0,
        width: viewport.width,
        height: viewport.height,
      });

    await expect
      .poll(() => dialog.evaluate((el) => getComputedStyle(el).borderTopLeftRadius))
      .toBe("0px");

    await expect
      .poll(() => dialog.evaluate((el) => getComputedStyle(el).borderTopWidth))
      .toBe("0px");

    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth))
      .toBe(true);

    await checkErrors();
  });
}

test("hideHeader keeps focus inside and returns it on Escape", async ({ page }) => {
  const checkErrors = await openStory(page, storyId);

  const opener = page.getByRole("button", { name: "Mở hộp thoại toàn màn hình" });
  await opener.focus();
  await page.keyboard.press("Enter");

  const dialog = page.getByRole("dialog", { name: "Xem hồ sơ" });
  await expect(dialog).toBeVisible();

  for (let index = 0; index < 4; index += 1) {
    await page.keyboard.press("Tab");

    await expect
      .poll(() => dialog.evaluate((el) => el.contains(document.activeElement)))
      .toBe(true);
  }

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
  await expect(page.getByLabel("Số lần đóng")).toHaveText("1");

  await checkErrors();
});
