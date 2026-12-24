import { expect, test } from "@playwright/test";
import { openStory } from "./stories";

test.describe("ModernAccordion browser behavior", () => {
  test("closed keepMounted panel skips Tab and hides textbox", async ({ page }) => {
    const checkErrors = await openStory(
      page,
      "components-modernaccordion--closed-with-next-control",
    );
    const trigger = page.getByRole("button", { name: "Khối đang đóng" });
    const nextButton = page.getByRole("button", { name: "Nút phía sau" });

    await expect(page.getByRole("textbox")).toHaveCount(0);
    await trigger.focus();
    await page.keyboard.press("Tab");
    await expect(nextButton).toBeFocused();
    checkErrors();
  });

  test("returns focus to trigger when app closes panel with keepMounted=true", async ({ page }) => {
    const checkErrors = await openStory(
      page,
      "components-modernaccordion--focus-return-keep-mounted",
    );
    const trigger = page.getByRole("button", { name: "Trả focus (giữ DOM)" });
    const closeBtn = page.getByRole("button", { name: "Đóng khối" });

    await closeBtn.focus();
    await closeBtn.click();
    await expect(trigger).toBeFocused();
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    checkErrors();
  });

  test("returns focus to trigger when app closes panel with keepMounted=false", async ({
    page,
  }) => {
    const checkErrors = await openStory(page, "components-modernaccordion--focus-return-lazy");
    const trigger = page.getByRole("button", { name: "Trả focus (gỡ DOM)" });
    const closeBtn = page.getByRole("button", { name: "Đóng khối" });

    await closeBtn.focus();
    await closeBtn.click();
    await expect(trigger).toBeFocused();
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    checkErrors();
  });

  test("reopening keepMounted=false mid-close keeps content mounted", async ({ page }) => {
    // Load directly via page.goto so CSS transitions are NOT disabled.
    await page.goto(
      "/iframe.html?id=components-modernaccordion--lazy-unmount&viewMode=story&globals=skin:nha-nho;scheme:light",
    );
    const trigger = page.getByRole("button", { name: "Gỡ khi đóng" });
    await expect(page.getByRole("textbox", { name: "Ô lười dựng" })).toBeVisible();

    await trigger.click();
    await page.waitForTimeout(40);
    await trigger.click();

    await page.waitForTimeout(1000);
    await expect(page.getByRole("textbox", { name: "Ô lười dựng" })).toBeVisible();
  });

  test("still unmounts keepMounted=false when reduced motion is enabled", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    const checkErrors = await openStory(page, "components-modernaccordion--lazy-unmount");
    const trigger = page.getByRole("button", { name: "Gỡ khi đóng" });

    await expect(page.getByRole("textbox", { name: "Ô lười dựng" })).toBeVisible();
    await trigger.click();
    await expect(page.getByRole("textbox", { name: "Ô lười dựng" })).toHaveCount(0);
    checkErrors();
  });

  test("header height stays constant and root margin is 0px", async ({ page }) => {
    const checkErrors = await openStory(
      page,
      "components-modernaccordion--closed-with-next-control",
    );
    const root = page.locator(".lcd-ModernAccordion-root").first();
    const header = page.locator(".lcd-ModernAccordion-header").first();
    const trigger = page.getByRole("button", { name: "Khối đang đóng" });

    const closedMargin = await root.evaluate((el) => getComputedStyle(el).margin);
    expect(closedMargin).toBe("0px");

    const closedHeight = (await header.boundingBox())!.height;
    await trigger.click();
    const openHeight = (await header.boundingBox())!.height;
    expect(openHeight).toBe(closedHeight);
    checkErrors();
  });

  test("open panel overflow does not clip focus ring of flush input", async ({ page }) => {
    await page.goto(
      "/iframe.html?id=components-modernaccordion--flush-input&viewMode=story&globals=skin:nha-nho;scheme:light",
    );
    const trigger = page.getByRole("button", { name: "Ô sát mép" });
    const input = page.getByRole("textbox", { name: "Ô sát mép" });
    await expect(input).toBeVisible();

    // Close then reopen so settledOpen must flip back to true after transition.
    await trigger.click();
    await page.waitForTimeout(300);
    await trigger.click();
    await page.waitForTimeout(300);

    const overflow = await page
      .locator(".lcd-ModernAccordion-panelInner")
      .first()
      .evaluate((el) => getComputedStyle(el).overflow);
    expect(overflow).toBe("visible");
  });

  test("wide scrollable content stays constrained to accordion width and remains scrollable", async ({
    page,
  }) => {
    await page.goto(
      "/iframe.html?id=components-modernaccordion--wide-scrollable&viewMode=story&globals=skin:nha-nho;scheme:light",
    );
    await page.waitForTimeout(300);
    const root = page.locator(".lcd-ModernAccordion-root").first();
    const scrollBox = page.getByTestId("scroll-box");
    const rootBox = (await root.boundingBox())!;
    const metrics = await scrollBox.evaluate((el) => ({
      width: el.getBoundingClientRect().width,
      scrollWidth: el.scrollWidth,
      clientWidth: el.clientWidth,
    }));
    expect(metrics.width).toBeLessThanOrEqual(rootBox.width);
    expect(metrics.scrollWidth).toBeGreaterThan(metrics.clientWidth);
  });

  test("closing parent accordion hides nested open child panel visibility", async ({ page }) => {
    await page.goto(
      "/iframe.html?id=components-modernaccordion--nested-open&viewMode=story&globals=skin:nha-nho;scheme:light",
    );
    const parentTrigger = page.getByRole("button", { name: "Khối cha" });
    await parentTrigger.click();
    await page.waitForTimeout(300);
    const innerPanel = page.locator(".lcd-ModernAccordion-panel").nth(1);
    const visibility = await innerPanel.evaluate((el) => getComputedStyle(el).visibility);
    expect(visibility).toBe("hidden");
  });

  test("unmounted button inside A does not steal focus when opening B or closing A", async ({
    page,
  }) => {
    const checkErrors = await openStory(page, "components-modernaccordion--removed-focus-inside");
    const deleteBtn = page.getByRole("button", { name: "Xoá dòng" });
    const triggerB = page.getByRole("button", { name: "Khối B" });

    await deleteBtn.focus();
    await deleteBtn.click();
    await triggerB.click();
    await expect(triggerB).toBeFocused();
    checkErrors();

    // Case (b): focus external input, app closes A -> focus stays in input
    const checkErrors2 = await openStory(page, "components-modernaccordion--removed-focus-inside");
    const deleteBtn2 = page.getByRole("button", { name: "Xoá dòng" });
    const triggerA = page.getByRole("button", { name: "Khối A" });
    const outsideInput = page.getByRole("textbox", { name: "Ô ngoài" });

    await deleteBtn2.focus();
    await deleteBtn2.click();
    await outsideInput.focus();
    await page.keyboard.type("x");
    await expect(triggerA).toHaveAttribute("aria-expanded", "false");
    await expect(outsideInput).toBeFocused();
    checkErrors2();
  });

  test("trigger button matches header height when actions are taller than small trigger", async ({
    page,
  }) => {
    const checkErrors = await openStory(page, "components-modernaccordion--tall-actions");
    const header = page.locator(".lcd-ModernAccordion-header").first();
    const trigger = page.getByRole("button", { name: "Tiêu đề cỡ nhỏ" });

    const headerInnerHeight = await header.evaluate((el) => el.clientHeight);
    const triggerBox = (await trigger.boundingBox())!;
    expect(Math.abs(headerInnerHeight - triggerBox.height)).toBeLessThan(1);
    checkErrors();
  });

  test("returns focus to trigger when focused button unmounts in same commit as close", async ({
    page,
  }) => {
    for (const [storyId, label] of [
      ["components-modernaccordion--same-commit-unmount-keep-mounted", "Cùng commit (giữ DOM)"],
      ["components-modernaccordion--same-commit-unmount-lazy", "Cùng commit (gỡ DOM)"],
    ] as const) {
      const checkErrors = await openStory(page, storyId);
      const trigger = page.getByRole("button", { name: label });
      const saveBtn = page.getByRole("button", { name: "Lưu" });

      await saveBtn.focus();
      await page.keyboard.press("Enter");
      await expect(trigger).toHaveAttribute("aria-expanded", "false");
      await expect(trigger).toBeFocused();
      checkErrors();
    }
  });
});
