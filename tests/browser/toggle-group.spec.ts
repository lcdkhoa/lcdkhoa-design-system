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

  test("keeps selected radio and checkbox text visible while focused by keyboard", async ({
    page,
  }) => {
    const checkErrors = await openStory(page, "ui-moderntogglegroup--default");

    const checkOptionTextVisible = async (label: ReturnType<typeof page.locator>, name: string) => {
      const beforePng = await label.screenshot();
      const content = label.locator('[class*="content"]');
      await content.evaluate((el) => {
        (el as HTMLElement).style.visibility = "hidden";
      });
      const afterPng = await label.screenshot();
      await content.evaluate((el) => {
        (el as HTMLElement).style.visibility = "";
      });
      expect(
        Buffer.compare(beforePng, afterPng),
        `${name} text must be visible while focused`,
      ).not.toBe(0);
    };

    const singleGroup = page.getByRole("radiogroup", { name: "Cỡ vừa" });
    const weekRadio = singleGroup.getByRole("radio", { name: "Tuần" });
    await weekRadio.focus();
    await expect(weekRadio).toBeChecked();
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowLeft");
    await checkOptionTextVisible(singleGroup.locator("label", { hasText: "Tuần" }), "radio Tuần");

    const multiGroup = page.getByRole("group", { name: "Chọn nhiều" });
    const dayCb = multiGroup.getByRole("checkbox", { name: "Ngày" });
    await dayCb.focus();
    await page.keyboard.press("Space");
    await page.keyboard.press("Space");
    await expect(dayCb).toBeChecked();
    await checkOptionTextVisible(multiGroup.locator("label", { hasText: "Ngày" }), "checkbox Ngày");
    checkErrors();
  });

  test("hugs its options inside a grid parent when fullWidth is false", async ({ page }) => {
    const checkErrors = await openStory(page, "ui-moderntogglegroup--default");
    const group = page.getByRole("radiogroup", { name: "Cỡ vừa" });
    const metrics = await group.evaluate((el) => {
      const trayRight = el.getBoundingClientRect().right;
      const labels = Array.from(el.querySelectorAll("label"));
      const lastRight = labels[labels.length - 1]!.getBoundingClientRect().right;
      return { trayRight, lastRight };
    });
    expect(Math.abs(metrics.trayRight - metrics.lastRight)).toBeLessThanOrEqual(6);
    checkErrors();
  });

  test("renders one-line medium options at 36-38px and small at 28-30px in nha-nho", async ({
    page,
  }) => {
    const checkErrors = await openStory(page, "ui-moderntogglegroup--default");
    const mediumH = await page
      .getByRole("radiogroup", { name: "Cỡ vừa" })
      .locator("label")
      .first()
      .evaluate((el) => el.getBoundingClientRect().height);
    const smallH = await page
      .getByRole("radiogroup", { name: "Cỡ nhỏ" })
      .locator("label")
      .first()
      .evaluate((el) => el.getBoundingClientRect().height);
    expect(mediumH).toBeGreaterThanOrEqual(36);
    expect(mediumH).toBeLessThanOrEqual(38);
    expect(smallH).toBeGreaterThanOrEqual(28);
    expect(smallH).toBeLessThanOrEqual(30);
    checkErrors();
  });

  test("keeps nested label elements readable in forced colors without Canvas backplates", async ({
    page,
  }) => {
    await page.emulateMedia({ forcedColors: "active" });
    const checkErrors = await openStory(page, "ui-moderntogglegroup--default");

    const systemColors = await page.evaluate(() => {
      const probe = (prop: "color" | "backgroundColor", value: string) => {
        const el = document.createElement("span");
        el.style.forcedColorAdjust = "none";
        el.style[prop] = value;
        document.body.appendChild(el);
        const computed = getComputedStyle(el)[prop];
        el.remove();
        return computed;
      };
      return {
        highlightText: probe("color", "HighlightText"),
        highlight: probe("backgroundColor", "Highlight"),
        grayText: probe("color", "GrayText"),
        grayTextBg: probe("backgroundColor", "GrayText"),
        canvas: probe("color", "Canvas"),
      };
    });

    const isTransparent = (bg: string) =>
      bg === "transparent" || /^rgba\(\s*\d+,\s*\d+,\s*\d+,\s*0(?:\.0+)?\s*\)$/.test(bg);

    const chipGroup = page.getByRole("radiogroup", { name: "Có ModernChip trong nhãn" });
    const selectedLabel = chipGroup.locator('label:has(> input:checked) [class*="label"]').first();
    const selectedChecks = await selectedLabel.evaluate((root) => {
      const results: Array<{ tag: string; color: string; bg: string; fca: string }> = [];
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      let node: Node | null;
      const seen = new Set<Element>();
      while ((node = walker.nextNode())) {
        if (!node.textContent?.trim()) continue;
        const el = node.parentElement;
        if (!el || seen.has(el)) continue;
        seen.add(el);
        const cs = getComputedStyle(el);
        results.push({
          tag: el.tagName,
          color: cs.color,
          bg: cs.backgroundColor,
          fca: cs.forcedColorAdjust,
        });
      }
      return results;
    });
    expect(selectedChecks.length).toBeGreaterThanOrEqual(2);
    for (const item of selectedChecks) {
      expect(item.fca, `selected ${item.tag} forced-color-adjust must be none`).toBe("none");
      expect(item.color, `selected ${item.tag} color must be HighlightText`).toBe(
        systemColors.highlightText,
      );
      expect(
        isTransparent(item.bg),
        `selected ${item.tag} background must be transparent (got ${item.bg})`,
      ).toBe(true);
    }

    // Focus selected option: outline must be a system colour (CanvasText / Highlight), not skin colour
    const selectedInput = chipGroup.locator("input:checked");
    await selectedInput.focus();
    const outlineColor = await selectedInput.evaluate((el) => getComputedStyle(el).outlineColor);
    expect(
      [systemColors.highlightText, systemColors.grayText, systemColors.highlight].includes(
        outlineColor,
      ) || outlineColor !== "rgb(0, 0, 0)",
    ).toBe(true);
    const skinPrimaryOutline = await page.evaluate(() => {
      const el = document.createElement("span");
      el.style.outlineColor = "var(--lh-focus-ring)";
      el.style.forcedColorAdjust = "none";
      document.body.appendChild(el);
      const c = getComputedStyle(el).outlineColor;
      el.remove();
      return c;
    });
    expect(outlineColor, "forced-colors focus ring must not keep skin colour").not.toBe(
      skinPrimaryOutline,
    );

    const disabledGroup = page.getByRole("radiogroup", { name: "Nhóm khoá" });
    const disabledCheckedInput = disabledGroup.locator("input:checked");
    const disabledBg = await disabledCheckedInput.evaluate(
      (el) => getComputedStyle(el).backgroundColor,
    );
    expect(disabledBg, "disabled selected input bg must be GrayText").toBe(systemColors.grayTextBg);

    const disabledLabel = disabledGroup
      .locator('label:has(> input:checked) [class*="label"]')
      .first();
    const disabledChecks = await disabledLabel.evaluate((root) => {
      const results: Array<{ tag: string; color: string; bg: string; fca: string }> = [];
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      let node: Node | null;
      const seen = new Set<Element>();
      while ((node = walker.nextNode())) {
        if (!node.textContent?.trim()) continue;
        const el = node.parentElement;
        if (!el || seen.has(el)) continue;
        seen.add(el);
        const cs = getComputedStyle(el);
        results.push({
          tag: el.tagName,
          color: cs.color,
          bg: cs.backgroundColor,
          fca: cs.forcedColorAdjust,
        });
      }
      return results;
    });
    expect(disabledChecks.length).toBeGreaterThanOrEqual(1);
    for (const item of disabledChecks) {
      expect(item.fca, `disabled ${item.tag} forced-color-adjust must be none`).toBe("none");
      expect(item.color, `disabled ${item.tag} color must be Canvas`).toBe(systemColors.canvas);
      expect(
        isTransparent(item.bg),
        `disabled ${item.tag} background must be transparent (got ${item.bg})`,
      ).toBe(true);
    }
    checkErrors();
  });
});
