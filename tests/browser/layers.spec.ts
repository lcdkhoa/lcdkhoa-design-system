import { expect, test, type Locator } from "@playwright/test";
import { openStory } from "./stories";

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
    await page.mouse.click(4, 4);
    await expect(layer).toBeHidden();
    await expect(modal).toBeVisible();

    await page.mouse.click(4, 4);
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
