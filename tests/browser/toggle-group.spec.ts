import { expect, test } from "@playwright/test";
import { openStory } from "./stories";

test.describe("ModernToggleGroup layout", () => {
  test("wraps cleanly in a 200px container for both fullWidth modes without breaking Thoải mái mid-word", async ({
    page,
  }) => {
    const checkErrors = await openStory(page, "ui-moderntogglegroup--narrow-wrap");
    for (const label of ["Không fullWidth 200px", "Có fullWidth 200px"]) {
      const group = page.getByRole("radiogroup", { name: label });
      const overflow = await group.evaluate((el) => ({
        scrollWidth: el.scrollWidth,
        clientWidth: el.clientWidth,
      }));
      expect(overflow.scrollWidth, `${label} must not overflow horizontally`).toBeLessThanOrEqual(
        overflow.clientWidth,
      );

      const lineCount = await group.evaluate((el) => {
        const tops = new Set(
          Array.from(el.querySelectorAll("label")).map((node) =>
            Math.round(node.getBoundingClientRect().top),
          ),
        );
        return tops.size;
      });
      expect(lineCount, `${label} must wrap onto at least two lines`).toBeGreaterThanOrEqual(2);

      const comfortable = group.locator("label", { hasText: "Thoải mái" });
      const wordLineCounts = await comfortable.evaluate((el) => {
        const span = el.querySelector("span");
        const walker = document.createTreeWalker(span ?? el, NodeFilter.SHOW_TEXT);
        const counts: Record<string, number> = {};
        let node: Node | null;
        while ((node = walker.nextNode())) {
          const text = node.textContent ?? "";
          for (const word of ["Thoải", "mái"]) {
            const idx = text.indexOf(word);
            if (idx >= 0) {
              const range = document.createRange();
              range.setStart(node, idx);
              range.setEnd(node, idx + word.length);
              const rects = Array.from(range.getClientRects()).filter((r) => r.width > 0);
              const uniqueTops = new Set(rects.map((r) => Math.round(r.top)));
              counts[word] = uniqueTops.size;
            }
          }
        }
        return counts;
      });
      expect(wordLineCounts["Thoải"], `${label}: "Thoải" must not break mid-word`).toBe(1);
      expect(wordLineCounts["mái"], `${label}: "mái" must not break mid-word`).toBe(1);
    }
    checkErrors();
  });

  test("does not overflow when a single option is longer than the container without spaces", async ({
    page,
  }) => {
    const checkErrors = await openStory(page, "ui-moderntogglegroup--narrow-wrap");
    const group = page.getByRole("radiogroup", { name: "Từ dài không khoảng trắng" });
    const overflow = await group.evaluate((el) => ({
      scrollWidth: el.scrollWidth,
      clientWidth: el.clientWidth,
    }));
    expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth);
    checkErrors();
  });

  test("gives equal widths (<1px diff) when fullWidth has enough room", async ({ page }) => {
    const checkErrors = await openStory(page, "ui-moderntogglegroup--default");
    const group = page.getByRole("radiogroup", { name: "Độ rộng đều" });
    const widths = await group.evaluate((el) =>
      Array.from(el.querySelectorAll("label")).map((node) => node.getBoundingClientRect().width),
    );
    expect(widths.length).toBeGreaterThanOrEqual(2);
    const minW = Math.min(...widths);
    const maxW = Math.max(...widths);
    expect(maxW - minW).toBeLessThan(1);
    checkErrors();
  });

  test("does not change any option width when changing selection", async ({ page }) => {
    const checkErrors = await openStory(page, "ui-moderntogglegroup--default");
    const group = page.getByRole("radiogroup", { name: "Cỡ vừa" });
    const before = await group.evaluate((el) =>
      Array.from(el.querySelectorAll("label")).map((node) => node.getBoundingClientRect().width),
    );
    await group.getByRole("radio", { name: "Tháng" }).click();
    const after = await group.evaluate((el) =>
      Array.from(el.querySelectorAll("label")).map((node) => node.getBoundingClientRect().width),
    );
    expect(after).toEqual(before);
    checkErrors();
  });

  test("meets minimum 24px target height in small size", async ({ page }) => {
    const checkErrors = await openStory(page, "ui-moderntogglegroup--default");
    const group = page.getByRole("radiogroup", { name: "Cỡ nhỏ" });
    const heights = await group.evaluate((el) =>
      Array.from(el.querySelectorAll("label")).map((node) => node.getBoundingClientRect().height),
    );
    for (const h of heights) {
      expect(h).toBeGreaterThanOrEqual(24);
    }
    checkErrors();
  });

  test("does not jump scrollY when clicking an option on a long scrolled page", async ({
    page,
  }) => {
    const checkErrors = await openStory(page, "ui-moderntogglegroup--scrolled-page");
    await page.evaluate(() => window.scrollTo(0, 600));
    const before = await page.evaluate(() => window.scrollY);
    expect(before).toBeGreaterThan(0);

    const group = page.getByRole("radiogroup", { name: "Chế độ cuộn" });
    await group.getByRole("radio", { name: "Hai" }).click();
    const after = await page.evaluate(() => window.scrollY);
    expect(after).toBe(before);
    checkErrors();
  });
});
