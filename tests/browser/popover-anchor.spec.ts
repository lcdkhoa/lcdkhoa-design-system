import { expect, test, type Locator } from "@playwright/test";
import { openStory, pressOutside } from "./stories";

async function expectAligned(field: Locator, panel: Locator) {
  await expect(async () => {
    const [fieldBox, panelBox] = await Promise.all([field.boundingBox(), panel.boundingBox()]);

    expect(fieldBox).not.toBeNull();
    expect(panelBox).not.toBeNull();

    const fieldRect = fieldBox!;
    const panelRect = panelBox!;

    expect(Math.abs(panelRect.x - fieldRect.x)).toBeLessThanOrEqual(1);
    expect(Math.abs(panelRect.width - fieldRect.width)).toBeLessThanOrEqual(1);
    expect(panelRect.y).toBeGreaterThanOrEqual(fieldRect.y + fieldRect.height);
  }).toPass({ timeout: 3000 });
}

test("the panel is as wide as the field and sits under it", async ({ page }) => {
  const finish = await openStory(page, "ui-modernpopover--anchored-to-field");

  const field = page.getByTestId("url-field");
  const trigger = field.getByRole("button", { name: "Liên kết gần đây" });
  const panel = page.getByRole("dialog", { name: "Liên kết gần đây" });

  const fieldBox = await field.boundingBox();
  expect(fieldBox).not.toBeNull();
  expect(Math.round(fieldBox!.width)).toBe(320);

  await trigger.click();
  await expect(panel).toBeVisible();
  await expectAligned(field, panel);

  await finish();
});

test("the panel follows the field when the viewport shrinks", async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 700 });
  const finish = await openStory(page, "ui-modernpopover--anchored-to-field");

  const field = page.getByTestId("url-field");
  const trigger = field.getByRole("button", { name: "Liên kết gần đây" });
  const panel = page.getByRole("dialog", { name: "Liên kết gần đây" });

  await field.evaluate((el) => {
    el.style.width = "50vw";
  });

  await trigger.click();
  await expect(panel).toBeVisible();
  await expectAligned(field, panel);

  await page.setViewportSize({ width: 500, height: 700 });

  await expect
    .poll(async () => {
      const box = await field.boundingBox();
      return box ? Math.round(box.width) : 0;
    })
    .toBe(250);

  await expectAligned(field, panel);

  await finish();
});

test("in a dialog, the panel closes alone on an outside press and on Escape", async ({ page }) => {
  const finish = await openStory(page, "ui-modernpopover--anchored-in-dialog");

  await page.getByRole("button", { name: "Mở trong hộp thoại" }).click();

  const dialog = page.getByRole("dialog", { name: "Kiểm tra liên kết" });
  await expect(dialog).toBeVisible();

  const field = dialog.getByTestId("url-field");
  const trigger = field.getByRole("button", { name: "Liên kết gần đây" });
  const panel = page.getByRole("dialog", { name: "Liên kết gần đây" });

  await trigger.click();
  await expect(panel).toBeVisible();
  await expectAligned(field, panel);

  await pressOutside(page, 4, 4);
  await expect(panel).toBeHidden();
  await expect(dialog).toBeVisible();

  await trigger.click();
  await expect(panel).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(panel).toBeHidden();
  await expect(dialog).toBeVisible();

  await finish();
});

test("keyboard: Enter moves focus into the panel, Escape returns it", async ({ page }) => {
  const finish = await openStory(page, "ui-modernpopover--anchored-to-field");

  const field = page.getByTestId("url-field");
  const trigger = field.getByRole("button", { name: "Liên kết gần đây" });
  const panel = page.getByRole("dialog", { name: "Liên kết gần đây" });

  await trigger.focus();
  await expect(trigger).toBeFocused();

  await page.keyboard.press("Enter");
  await expect(panel).toBeVisible();

  await expect.poll(() => panel.evaluate((el) => el.contains(document.activeElement))).toBe(true);

  await page.keyboard.press("Escape");
  await expect(panel).toBeHidden();
  await expect(trigger).toBeFocused();

  await finish();
});

test("pressing the trigger inside the field closes the panel for good", async ({ page }) => {
  const finish = await openStory(page, "ui-modernpopover--anchored-to-field");

  const field = page.getByTestId("url-field");
  const trigger = field.getByRole("button", { name: "Liên kết gần đây" });
  const panel = page.getByRole("dialog", { name: "Liên kết gần đây" });

  await trigger.click();
  await expect(panel).toBeVisible();

  await page.waitForTimeout(100);
  await trigger.click();
  await expect(panel).toBeHidden();

  await page.waitForTimeout(200);
  await expect(panel).toBeHidden();

  await finish();
});
