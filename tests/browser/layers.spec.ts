import { expect, test } from "@playwright/test";
import { openStory } from "./stories";

test("nested dialog keeps focus set in a child's useEffect", async ({ page }) => {
  const finish = await openStory(page, "patterns-overlays--nested-dialog-focus");

  await page.getByRole("button", { name: "Mở hộp thoại ngoài" }).click();
  await page.getByRole("button", { name: "Mở hộp thoại trong" }).click();

  await expect(page.getByRole("textbox", { name: "Tên khoá học" })).toBeFocused();
  finish();
});
