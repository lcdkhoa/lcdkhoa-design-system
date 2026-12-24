import { expect, test, type Locator } from "@playwright/test";
import { openStory, pressOutside } from "./stories";

async function expectAfterInDom(modal: Locator, layer: Locator) {
  const isFollowing = await modal.evaluate(
    (modalEl, layerEl) =>
      Boolean(modalEl.compareDocumentPosition(layerEl) & Node.DOCUMENT_POSITION_FOLLOWING),
    await layer.elementHandle(),
  );
  expect(isFollowing, "expected floating layer to follow [data-lcd-modal] in DOM order").toBe(true);
}

test("nested dialog keeps focus set in a child's useEffect", async ({ page }) => {
  const finish = await openStory(page, "patterns-overlays--nested-dialog-focus");

  await page.getByRole("button", { name: "Mở hộp thoại ngoài" }).click();
  await page.getByRole("button", { name: "Mở hộp thoại trong" }).click();

  await expect(page.getByRole("textbox", { name: "Tên khoá học" })).toBeFocused();
  finish();
});

for (const scenario of [
  {
    button: "Hộp thoại có khung nổi",
    layerRole: "dialog" as const,
    layerName: "Gợi ý",
    canClickInside: "Đã hiểu",
  },
  {
    button: "Ngăn kéo có khung nổi",
    layerRole: "dialog" as const,
    layerName: "Gợi ý",
    canClickInside: "Đã hiểu",
  },
  {
    button: "Hộp thoại có menu",
    layerRole: "menu" as const,
    layerName: undefined,
    canClickInside: undefined,
  },
]) {
  test(`a layer that is open when its modal mounts is above the modal: ${scenario.button}`, async ({
    page,
  }) => {
    const finish = await openStory(page, "patterns-overlays--layers-open-on-mount");

    await page.getByRole("button", { name: scenario.button }).click();

    const modal = page.locator("[data-lcd-modal]").first();
    const layer = scenario.layerName
      ? page.getByRole(scenario.layerRole, { name: scenario.layerName })
      : page.getByRole(scenario.layerRole);

    await expect(modal).toBeVisible();
    await expect(layer).toBeVisible();
    await expectAfterInDom(modal, layer);

    const focusInLayer = await layer.evaluate((el) => el.contains(document.activeElement));
    expect(focusInLayer, "expected focus inside the floating layer").toBe(true);

    if (scenario.canClickInside) {
      await page.getByRole("button", { name: scenario.canClickInside }).click();
      await expect(layer).toBeHidden();
      await expect(modal).toBeVisible();
      // Reopen popover so we also verify two backdrop clicks close layer then modal.
      await page.getByRole("button", { name: "Mở gợi ý" }).click();
      await expect(layer).toBeVisible();
    }

    // First click on backdrop closes only the floating layer; second closes the modal.
    await pressOutside(page, 4, 4);
    await expect(layer).toBeHidden();
    await expect(modal).toBeVisible();

    await pressOutside(page, 4, 4);
    await expect(modal).toBeHidden();
    finish();
  });
}

test("select and date picker open above a dialog", async ({ page }) => {
  const finish = await openStory(page, "patterns-overlays--form-in-dialog");

  await page.getByRole("button", { name: "Mở biểu mẫu trong dialog" }).click();
  const modal = page.locator("[data-lcd-modal]").first();
  await expect(modal).toBeVisible();

  await page.getByRole("combobox", { name: /Môn học/ }).click();
  const listbox = page.getByRole("listbox");
  await expect(listbox).toBeVisible();
  await expectAfterInDom(modal, listbox);
  await page.keyboard.press("Escape");
  await expect(listbox).toBeHidden();

  await page.getByRole("button", { name: /Ngày áp dụng/ }).click();
  const picker = page.getByRole("dialog", { name: /Ngày áp dụng/ });
  await expect(picker).toBeVisible();
  await expectAfterInDom(modal, picker);

  finish();
});

test("one outside press closes the menu, the next closes the popover", async ({ page }) => {
  const finish = await openStory(page, "patterns-overlays--layers-in-popover");

  await page.getByRole("button", { name: "Tuỳ chọn hiển thị" }).click();
  const popover = page.getByRole("dialog", { name: "Tuỳ chọn hiển thị" });
  await expect(popover).toBeVisible();

  await popover.getByRole("button", { name: "Sắp xếp" }).click();
  const menu = page.getByRole("menu");
  await expect(menu).toBeVisible();

  await pressOutside(page, 4, 300);
  await expect(menu).toBeHidden();
  await expect(popover).toBeVisible();

  await pressOutside(page, 4, 300);
  await expect(popover).toBeHidden();

  finish();
});

test("one outside press closes the select, the next closes the popover", async ({ page }) => {
  const finish = await openStory(page, "patterns-overlays--layers-in-popover");

  await page.getByRole("button", { name: "Tuỳ chọn hiển thị" }).click();
  const popover = page.getByRole("dialog", { name: "Tuỳ chọn hiển thị" });
  await expect(popover).toBeVisible();

  await popover.getByRole("combobox", { name: "Trạng thái" }).click();
  const listbox = page.getByRole("listbox");
  await expect(listbox).toBeVisible();

  await pressOutside(page, 4, 300);
  await expect(listbox).toBeHidden();
  await expect(popover).toBeVisible();

  await pressOutside(page, 4, 300);
  await expect(popover).toBeHidden();

  finish();
});

test("after closing the menu with Escape, one outside press closes the popover", async ({
  page,
}) => {
  const finish = await openStory(page, "patterns-overlays--layers-in-popover");

  await page.getByRole("button", { name: "Tuỳ chọn hiển thị" }).click();
  const popover = page.getByRole("dialog", { name: "Tuỳ chọn hiển thị" });
  await expect(popover).toBeVisible();

  await popover.getByRole("button", { name: "Sắp xếp" }).click();
  const menu = page.getByRole("menu");
  await expect(menu).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(popover).toBeVisible();

  await pressOutside(page, 4, 300);
  await expect(popover).toBeHidden();

  finish();
});

test("inside a dialog, three presses on the overlay close menu, popover, dialog in turn", async ({
  page,
}) => {
  const finish = await openStory(page, "patterns-overlays--layers-in-popover");

  await page.getByRole("button", { name: "Mở trong hộp thoại" }).click();
  const dialog = page.getByRole("dialog", { name: "Tuỳ chọn trong hộp thoại" });
  await expect(dialog).toBeVisible();

  await dialog.getByRole("button", { name: "Tuỳ chọn hiển thị" }).click();
  const popover = page.getByRole("dialog", { name: "Tuỳ chọn hiển thị" });
  await expect(popover).toBeVisible();

  await popover.getByRole("button", { name: "Sắp xếp" }).click();
  const menu = page.getByRole("menu");
  await expect(menu).toBeVisible();

  await pressOutside(page, 4, 4);
  await expect(menu).toBeHidden();
  await expect(popover).toBeVisible();
  await expect(dialog).toBeVisible();

  await pressOutside(page, 4, 4);
  await expect(popover).toBeHidden();
  await expect(dialog).toBeVisible();

  await pressOutside(page, 4, 4);
  await expect(dialog).toBeHidden();

  finish();
});

test("an outside press still reaches the page", async ({ page }) => {
  const finish = await openStory(page, "patterns-overlays--layers-in-popover");

  await page.getByRole("button", { name: "Tuỳ chọn hiển thị" }).click();
  const popover = page.getByRole("dialog", { name: "Tuỳ chọn hiển thị" });
  await expect(popover).toBeVisible();

  // Wait for the outside-press listener to attach after mount.
  await page.waitForTimeout(100);
  await page.getByRole("button", { name: "Nút bên ngoài" }).click();
  await expect(popover).toBeHidden();
  await expect(page.getByText("Số lần bấm: 1")).toBeVisible();

  finish();
});

test("pressing a toast keeps the popover open", async ({ page }) => {
  const finish = await openStory(page, "patterns-overlays--layers-in-popover");

  await page.getByRole("button", { name: "Tuỳ chọn hiển thị" }).click();
  const popover = page.getByRole("dialog", { name: "Tuỳ chọn hiển thị" });
  await expect(popover).toBeVisible();

  await popover.getByRole("button", { name: "Lưu tuỳ chọn" }).click();
  const toastMessage = page.getByText("Đã lưu tuỳ chọn.", { exact: true });
  await expect(toastMessage).toBeVisible();

  await page.getByRole("button", { name: "Đóng" }).click();
  await expect(toastMessage).toBeHidden();
  await expect(popover).toBeVisible();

  finish();
});
