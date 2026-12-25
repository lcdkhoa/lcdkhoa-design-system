import { expect, test, type Locator, type Page } from "@playwright/test";
import { openStory } from "./stories";

async function readEventCounts(page: Page): Promise<{ commits: number[]; changes: number }> {
  return page.evaluate(() => {
    const commitsEl = document.querySelector("[data-testid='slider-commits']");
    const changesEl = document.querySelector("[data-testid='slider-changes']");
    const commitsRaw = commitsEl?.textContent?.trim() ?? "";
    return {
      commits: commitsRaw ? commitsRaw.split(",").map(Number) : [],
      changes: Number(changesEl?.textContent?.trim() ?? "0"),
    };
  });
}

async function thumbX(slider: Locator): Promise<number> {
  return slider.evaluate((el) => {
    const input = el as HTMLInputElement;
    const rect = input.getBoundingClientRect();
    const min = Number(input.min || "0");
    const max = Number(input.max || "100");
    const val = Number(input.value);
    const ratio = max > min ? (val - min) / (max - min) : 0;
    const thumbSize = rect.height >= 30 ? 20 : 14;
    return rect.left + ratio * (rect.width - thumbSize) + thumbSize / 2;
  });
}

test.describe("ModernSlider behavior and layout", () => {
  test("commits once on drag release, including returning to starting value or releasing outside", async ({
    page,
  }) => {
    const checkErrors = await openStory(page, "ui-modernslider--event-counter");
    const slider = page.getByRole("slider", { name: "Đếm sự kiện" });
    const box = (await slider.boundingBox())!;
    const y = box.y + box.height / 2;
    const x50 = box.x + box.width * 0.5;
    const x80 = box.x + box.width * 0.8;

    // Drag 50 -> 80, release
    await page.mouse.move(x50, y);
    await page.mouse.down();
    await page.mouse.move(x80, y, { steps: 5 });
    const midDrag = await readEventCounts(page);
    expect(midDrag.commits, "onCommit must not fire before release").toEqual([]);
    await page.mouse.up();
    const afterDrag = await readEventCounts(page);
    expect(afterDrag.commits).toHaveLength(1);
    expect(afterDrag.commits[0]).toBeGreaterThanOrEqual(75);

    // Reset story for clean counters
    await openStory(page, "ui-modernslider--event-counter");
    const slider2 = page.getByRole("slider", { name: "Đếm sự kiện" });
    const box2 = (await slider2.boundingBox())!;
    const y2 = box2.y + box2.height / 2;
    const x2_50 = box2.x + box2.width * 0.5;
    const x2_80 = box2.x + box2.width * 0.8;

    // Drag 50 -> 80 -> back to 50, release
    await page.mouse.move(x2_50, y2);
    await page.mouse.down();
    await page.mouse.move(x2_80, y2, { steps: 5 });
    await page.mouse.move(x2_50, y2, { steps: 5 });
    await page.mouse.up();
    const afterBack = await readEventCounts(page);
    expect(afterBack.commits, "returning to starting value must still commit once").toHaveLength(1);
    expect(afterBack.commits[0]).toBe(50);

    // Reset story for releasing outside
    await openStory(page, "ui-modernslider--event-counter");
    const slider3 = page.getByRole("slider", { name: "Đếm sự kiện" });
    const box3 = (await slider3.boundingBox())!;
    const y3 = box3.y + box3.height / 2;
    await page.mouse.move(box3.x + box3.width * 0.5, y3);
    await page.mouse.down();
    await page.mouse.move(box3.x + box3.width * 0.8, y3 + 80, { steps: 5 });
    await page.mouse.up();
    const afterOutside = await readEventCounts(page);
    expect(afterOutside.commits).toHaveLength(1);
    checkErrors();
  });

  test("does not commit when clicking the thumb without changing value", async ({ page }) => {
    const checkErrors = await openStory(page, "ui-modernslider--event-counter");
    const slider = page.getByRole("slider", { name: "Đếm sự kiện" });
    const box = (await slider.boundingBox())!;
    const x = await thumbX(slider);
    const y = box.y + box.height / 2;
    await page.mouse.click(x, y);
    const counts = await readEventCounts(page);
    expect(counts.commits).toEqual([]);
    checkErrors();
  });

  test("commits on each arrow key that changes value, not when pinned at max", async ({ page }) => {
    const checkErrors = await openStory(page, "ui-modernslider--event-counter");
    const slider = page.getByRole("slider", { name: "Đếm sự kiện" });
    await slider.focus();
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowRight");
    let counts = await readEventCounts(page);
    expect(counts.commits).toEqual([51, 52]);

    await page.keyboard.press("End");
    const atMax = await readEventCounts(page);
    await page.keyboard.press("ArrowRight");
    counts = await readEventCounts(page);
    expect(counts.commits.length).toBe(atMax.commits.length);
    checkErrors();
  });

  test.describe("touch", () => {
    test.use({ hasTouch: true });

    test("commits once when tapping another position on the track", async ({ page }) => {
      const checkErrors = await openStory(page, "ui-modernslider--event-counter");
      const slider = page.getByRole("slider", { name: "Đếm sự kiện" });
      const box = (await slider.boundingBox())!;
      await page.touchscreen.tap(box.x + box.width * 0.8, box.y + box.height / 2);
      const counts = await readEventCounts(page);
      expect(counts.commits).toHaveLength(1);
      expect(counts.commits[0]).toBeGreaterThanOrEqual(75);
      checkErrors();
    });

    test("shows floating value tooltip during touch drag and hides it after release", async ({
      page,
      context,
    }) => {
      const checkErrors = await openStory(page, "ui-modernslider--default");
      const slider = page.getByRole("slider", { name: "Có số giá trị" });
      const valueEl = slider.locator("..").locator('input ~ [aria-hidden="true"]');
      await expect(valueEl).toBeHidden();

      const box = (await slider.boundingBox())!;
      const startX = box.x + box.width * 0.5;
      const y = box.y + box.height / 2;
      const cdp = await context.newCDPSession(page);
      await cdp.send("Input.dispatchTouchEvent", {
        type: "touchStart",
        touchPoints: [{ x: startX, y }],
      });
      await cdp.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: [{ x: box.x + box.width * 0.75, y: y + 40 }],
      });
      await expect(valueEl).toBeVisible();
      await cdp.send("Input.dispatchTouchEvent", {
        type: "touchEnd",
        touchPoints: [],
      });
      await expect(valueEl).toBeHidden();
      checkErrors();
    });
  });

  test("aligns floating value tooltip with thumb center (<1px), toggles visibility, and meets touch target height", async ({
    page,
  }) => {
    const checkErrors = await openStory(page, "ui-modernslider--default");
    const slider = page.getByRole("slider", { name: "Có số giá trị" });
    const root = slider.locator("..");
    const valueEl = root.locator('input ~ [aria-hidden="true"]');

    // Hidden when idle
    await page.mouse.move(0, 0);
    await expect(valueEl).toBeHidden();

    // Shown on hover
    await slider.hover();
    await expect(valueEl).toBeVisible();

    // Move mouse away -> hidden again
    await page.mouse.move(0, 0);
    await expect(valueEl).toBeHidden();

    // Shown on keyboard focus with mouse far away
    await page.keyboard.press("Tab");
    await slider.focus();
    await expect(valueEl).toBeVisible();

    // Check alignment at min, middle, max
    for (const key of ["Home", "End"]) {
      await page.keyboard.press(key);
      await expect(valueEl).toBeVisible();
      const expectedCenter = await thumbX(slider);
      const box = (await valueEl.boundingBox())!;
      const actualCenter = box.x + box.width / 2;
      expect(Math.abs(actualCenter - expectedCenter), `alignment on ${key}`).toBeLessThan(1);
    }

    // Focus middle
    await slider.fill("50");
    const midCenter = await thumbX(slider);
    const midBox = (await valueEl.boundingBox())!;
    expect(Math.abs(midBox.x + midBox.width / 2 - midCenter)).toBeLessThan(1);

    // Blur -> hidden again
    await slider.blur();
    await expect(valueEl).toBeHidden();

    // Shown while dragging even when pointer moves outside the slider
    const sBox = (await slider.boundingBox())!;
    await page.mouse.move(sBox.x + sBox.width * 0.5, sBox.y + sBox.height / 2);
    await page.mouse.down();
    await page.mouse.move(sBox.x + sBox.width * 0.7, sBox.y + sBox.height + 60);
    await expect(valueEl).toBeVisible();
    await page.mouse.up();
    await page.mouse.move(0, 0);
    await slider.blur();
    await expect(valueEl).toBeHidden();

    // Check margin 0 and touch target height >= 24px on both sizes
    for (const name of ["Cỡ vừa", "Cỡ nhỏ"]) {
      const s = page.getByRole("slider", { name });
      const metrics = await s.evaluate((el) => {
        const cs = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        return { margin: cs.margin, height: r.height };
      });
      expect(metrics.margin).toBe("0px");
      expect(metrics.height).toBeGreaterThanOrEqual(24);
    }
    checkErrors();
  });

  test("stays at the committed value when parent updates value only in onCommit and re-renders during drag", async ({
    page,
  }) => {
    const checkErrors = await openStory(page, "ui-modernslider--commit-only-parent");
    const slider = page.getByRole("slider", { name: "Chỉ cập nhật khi thả" });
    const box = (await slider.boundingBox())!;
    const y = box.y + box.height / 2;
    await page.mouse.move(box.x + box.width * 0.25, y);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * 0.8, y, { steps: 5 });
    await page.mouse.up();

    const committed = Number(await page.getByTestId("commit-only-value").textContent());
    expect(committed).toBeGreaterThanOrEqual(75);
    expect(Number(await slider.inputValue())).toBe(committed);
    checkErrors();
  });

  test("uses exact browser value without re-rounding when min is omitted and handles off-step max", async ({
    page,
  }) => {
    const checkErrors = await openStory(page, "ui-modernslider--step-rounding");
    const noMin = page.getByRole("slider", { name: "Bước 10 không min" });
    const noMinRoot = noMin.locator("..");
    const noMinVal = noMinRoot.locator('input ~ [aria-hidden="true"]');

    await noMin.focus();
    const beforeVal = await noMin.inputValue();
    await page.keyboard.press("ArrowRight");
    const afterVal = await noMin.inputValue();
    const expectedRatio = String(Number(afterVal) / 100);
    expect(Number(afterVal)).toBeGreaterThan(Number(beforeVal));
    await expect(noMinVal).toHaveText(`${afterVal}%`);
    expect(await noMin.getAttribute("aria-valuetext")).toBe(`${afterVal}%`);
    expect(
      await noMinRoot.evaluate((el) =>
        (el as HTMLElement).style.getPropertyValue("--lcd-slider-ratio"),
      ),
    ).toBe(expectedRatio);
    expect(await page.getByTestId("step-last-commit").textContent()).toBe(afterVal);

    const offMax = page.getByRole("slider", { name: "Max lệch bước" });
    const offMaxRoot = offMax.locator("..");
    const offMaxVal = offMaxRoot.locator('input ~ [aria-hidden="true"]');
    expect(await offMax.inputValue()).toBe("8");
    await expect(offMaxVal).toHaveText("8");
    expect(
      await offMaxRoot.evaluate((el) =>
        (el as HTMLElement).style.getPropertyValue("--lcd-slider-ratio"),
      ),
    ).toBe("0.8");

    for (const name of ["Mặc định max 5", "Mặc định step 15"]) {
      const s = page.getByRole("slider", { name });
      const valEl = s.locator("..").locator('input ~ [aria-hidden="true"]');
      await expect(valEl).toHaveText(await s.inputValue());
    }
    checkErrors();
  });

  test("uses foil-readable colour for remaining marks on a foil card", async ({ page }) => {
    const checkErrors = await openStory(page, "ui-modernslider--default");
    const foilSlider = page.getByRole("slider", { name: "Âm lượng trên foil" });
    const result = await foilSlider.evaluate((el) => {
      const root = el.parentElement!;
      const marks = Array.from(root.querySelectorAll<HTMLElement>("[data-slider-mark]"));
      const lastMark = marks[marks.length - 1]!;
      const probe = document.createElement("span");
      probe.style.backgroundColor = "var(--lh-text-secondary)";
      root.appendChild(probe);
      const secondaryColor = getComputedStyle(probe).backgroundColor;
      probe.remove();
      return {
        remainingBg: getComputedStyle(lastMark).backgroundColor,
        secondaryColor,
      };
    });
    expect(result.remainingBg, "remaining mark on foil must not use --lh-text-secondary").not.toBe(
      result.secondaryColor,
    );
    checkErrors();
  });

  test("does not cause horizontal overflow on a 360px page when idle with a large value at max", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 640 });
    const checkErrors = await openStory(page, "ui-modernslider--overflow-check");
    await page.mouse.move(0, 0);
    const overflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));
    expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth);
    checkErrors();
  });
});
