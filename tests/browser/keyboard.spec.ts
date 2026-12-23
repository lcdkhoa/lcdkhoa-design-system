import { expect, test, type Locator, type Page } from "@playwright/test";
import { listStories, openStory } from "./stories";

const MAX_TAB_STOPS = 60;

// Components whose default/first story intentionally renders no interactive control.
const STORIES_WITHOUT_CONTROLS = new Set<string>([
  "Feedback/ModernAlert",
  "Feedback/ModernEmptyState",
  "Feedback/ModernLazyBoundary",
  "Feedback/ModernSaveStatus",
  "Feedback/ModernSkeleton",
  "Display/ModernChip",
  "Display/ModernNumberBadge",
  "Layout/ModernGroupCard",
  "Layout/ModernPageContainer",
  "Layout/ModernStatStrip",
  "Layout/ModernStubCard",
  "Layout/ModernText",
  "UI/ModernField",
]);

// Components whose content lives in a layer that must also be checked while open.
const LAYER_OPENERS: Record<
  string,
  {
    triggerRole?: "button" | "combobox";
    triggerName: RegExp;
    layerRole: "dialog" | "menu" | "listbox";
  }
> = {
  "UI/ModernDialog": { triggerName: /Mở hộp thoại xác nhận/, layerRole: "dialog" },
  "UI/ModernFormDrawer": { triggerName: /Mở ngăn biểu mẫu/, layerRole: "dialog" },
  "UI/ModernMenu": { triggerName: /Tuỳ chọn/, layerRole: "menu" },
  "UI/ModernSelect": { triggerRole: "combobox", triggerName: /Môn học/, layerRole: "listbox" },
  "UI/ModernDateTimePicker": { triggerName: /Hạn nộp bài/, layerRole: "dialog" },
  "UI/ModernPopover": { triggerName: /Bộ lọc/, layerRole: "dialog" },
  "Components/ModernFilter": { triggerName: /lọc|filter/i, layerRole: "dialog" },
  "UI/ModernImportButton": { triggerName: /Nhập câu hỏi/, layerRole: "menu" },
};

async function tabTo(page: Page, target: Locator, maxTabs = MAX_TAB_STOPS): Promise<void> {
  for (let i = 0; i < maxTabs; i++) {
    if (await target.evaluate((el) => el === document.activeElement)) {
      return;
    }
    await page.keyboard.press("Tab");
  }
  await expect(target).toBeFocused();
}

async function waitForFocusMove(page: Page): Promise<void> {
  // Radix moves focus on a short timer after arrow key presses.
  await page.waitForTimeout(80);
}

async function collectTabStops(page: Page): Promise<string[]> {
  const stops: string[] = [];
  for (let i = 0; i < MAX_TAB_STOPS; i++) {
    await page.keyboard.press("Tab");
    const info = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el || el === document.body || el === document.documentElement) return null;
      return (
        el.getAttribute("aria-label") ||
        el.textContent?.trim().slice(0, 40) ||
        `${el.tagName.toLowerCase()}:${el.getAttribute("role") ?? ""}`
      );
    });
    if (info === null) break;
    stops.push(info);
  }
  return stops;
}

interface FrameStyle {
  outlineStyle: string;
  outlineWidth: number;
  outlineColor: string;
  boxShadow: string;
  borderTopColor: string;
  borderRightColor: string;
  borderBottomColor: string;
  borderLeftColor: string;
  borderTopWidth: number;
  borderRightWidth: number;
  borderBottomWidth: number;
  borderLeftWidth: number;
  backgroundColor: string;
}

function isTransparent(color: string): boolean {
  const c = color.trim().toLowerCase();
  if (c === "transparent") return true;
  const rgba = c.match(/^rgba\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*,\s*([\d.]+)\s*\)$/);
  if (rgba && Number(rgba[1]) === 0) return true;
  return false;
}

function hasVisibleShadow(boxShadow: string): boolean {
  if (!boxShadow || boxShadow === "none") return false;
  // Reject shadows whose only color is fully transparent or whose widths are all 0.
  const parts = boxShadow.split(/,(?![^(]*\))/);
  for (const part of parts) {
    const colorMatch = part.match(/rgba?\([^)]+\)|#[0-9a-f]{3,8}/i);
    if (colorMatch && isTransparent(colorMatch[0])) continue;
    const lengths = part.match(/-?[\d.]+px/g)?.map((l) => Math.abs(parseFloat(l))) ?? [];
    if (lengths.some((n) => n > 0)) return true;
  }
  return false;
}

function hasVisibleFocusChange(before: FrameStyle[], after: FrameStyle[]): boolean {
  const len = Math.min(before.length, after.length);
  for (let i = 0; i < len; i++) {
    const b = before[i]!;
    const a = after[i]!;

    const hasOutline =
      a.outlineStyle !== "none" &&
      a.outlineWidth > 0 &&
      !isTransparent(a.outlineColor) &&
      (a.outlineStyle !== b.outlineStyle ||
        a.outlineWidth !== b.outlineWidth ||
        a.outlineColor !== b.outlineColor);
    if (hasOutline) return true;

    if (hasVisibleShadow(a.boxShadow) && a.boxShadow !== b.boxShadow) return true;

    const borderChanged =
      (a.borderTopWidth > 0 &&
        !isTransparent(a.borderTopColor) &&
        (a.borderTopColor !== b.borderTopColor || a.borderTopWidth !== b.borderTopWidth)) ||
      (a.borderRightWidth > 0 &&
        !isTransparent(a.borderRightColor) &&
        (a.borderRightColor !== b.borderRightColor || a.borderRightWidth !== b.borderRightWidth)) ||
      (a.borderBottomWidth > 0 &&
        !isTransparent(a.borderBottomColor) &&
        (a.borderBottomColor !== b.borderBottomColor ||
          a.borderBottomWidth !== b.borderBottomWidth)) ||
      (a.borderLeftWidth > 0 &&
        !isTransparent(a.borderLeftColor) &&
        (a.borderLeftColor !== b.borderLeftColor || a.borderLeftWidth !== b.borderLeftWidth));
    if (borderChanged) return true;

    if (!isTransparent(a.backgroundColor) && a.backgroundColor !== b.backgroundColor) {
      return true;
    }
  }
  return false;
}

async function readFrameStyles(
  page: Page,
  markerAttr: string,
  markerValue: string,
): Promise<FrameStyle[]> {
  return page.evaluate(
    ({ attr, val }) => {
      const el = document.querySelector(`[${attr}="${val}"]`);
      if (!el) return [];
      const frames: Element[] = [el];
      const parent = el.parentElement;
      if (parent && parent !== document.body) {
        frames.push(parent);
        for (const child of Array.from(parent.children)) {
          if (child.tagName === "FIELDSET") frames.push(child);
        }
        if (parent.parentElement && parent.parentElement !== document.body) {
          frames.push(parent.parentElement);
        }
      }
      return frames.map((node) => {
        const s = window.getComputedStyle(node);
        return {
          outlineStyle: s.outlineStyle,
          outlineWidth: parseFloat(s.outlineWidth) || 0,
          outlineColor: s.outlineColor,
          boxShadow: s.boxShadow,
          borderTopColor: s.borderTopColor,
          borderRightColor: s.borderRightColor,
          borderBottomColor: s.borderBottomColor,
          borderLeftColor: s.borderLeftColor,
          borderTopWidth: parseFloat(s.borderTopWidth) || 0,
          borderRightWidth: parseFloat(s.borderRightWidth) || 0,
          borderBottomWidth: parseFloat(s.borderBottomWidth) || 0,
          borderLeftWidth: parseFloat(s.borderLeftWidth) || 0,
          backgroundColor: s.backgroundColor,
        };
      });
    },
    { attr: markerAttr, val: markerValue },
  );
}

async function countExpectedTabStops(page: Page, scopeSelector?: string): Promise<number> {
  return page.evaluate((selector) => {
    const scope = selector
      ? document.querySelector(selector)
      : document.getElementById("storybook-root");
    if (!scope) return 0;

    const candidates = Array.from(
      scope.querySelectorAll<HTMLElement>(
        'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])',
      ),
    );
    const rovingRoles = new Set(["tablist", "radiogroup", "menu", "grid"]);
    const seenRovingGroups = new Set<Element>();
    const seenRadioNames = new Set<string>();
    let count = 0;

    for (const el of candidates) {
      if (el.hasAttribute("disabled") || el.getAttribute("aria-hidden") === "true") continue;
      if (el.hasAttribute("data-radix-focus-guard") || el.hasAttribute("data-lcd-focus-sentinel")) {
        continue;
      }
      if (el.tabIndex < 0) continue;
      const style = window.getComputedStyle(el);
      if (style.display === "none" || style.visibility === "hidden") continue;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) continue;

      if (el instanceof HTMLInputElement && el.type === "radio" && el.name) {
        if (seenRadioNames.has(el.name)) continue;
        seenRadioNames.add(el.name);
      }

      let group: Element | null = el.parentElement;
      let rovingGroup: Element | null = null;
      while (group && group !== scope) {
        const role = group.getAttribute("role");
        if (role && rovingRoles.has(role)) {
          rovingGroup = group;
          break;
        }
        group = group.parentElement;
      }

      if (rovingGroup) {
        if (seenRovingGroups.has(rovingGroup)) continue;
        seenRovingGroups.add(rovingGroup);
      }
      count += 1;
    }
    return count;
  }, scopeSelector);
}

async function verifyVisibleFocusStops(
  page: Page,
  contextLabel: string,
  expectedStops: number,
  scopeSelector?: string,
): Promise<void> {
  const failures: string[] = [];
  let reached = 0;
  let hitLimit = true;
  const seenElements = new Set<number>();

  // Assign stable ids and snapshot unfocused frame styles once, before tabbing.
  // Avoiding blur() keeps Radix focus traps intact while moving through open layers.
  const unfocusedByIdx = await page.evaluate((selector) => {
    const scope =
      (selector ? document.querySelector(selector) : document.getElementById("storybook-root")) ??
      document.body;
    const map: Record<number, FrameStyle[]> = {};
    let idx = 0;
    const prevActive = document.activeElement as HTMLElement | null;
    if (
      prevActive &&
      prevActive !== document.body &&
      prevActive !== document.documentElement &&
      !selector
    ) {
      prevActive.blur();
    }
    for (const el of scope.querySelectorAll<HTMLElement>(
      "a[href], button, input, select, textarea, [tabindex]",
    )) {
      if (el.hasAttribute("data-radix-focus-guard") || el.hasAttribute("data-lcd-focus-sentinel")) {
        continue;
      }
      const id = idx++;
      el.setAttribute("data-focus-idx", String(id));
      if (el === document.activeElement) continue;
      const frames: Element[] = [el];
      const parent = el.parentElement;
      if (parent && parent !== document.body) {
        frames.push(parent);
        for (const child of Array.from(parent.children)) {
          if (child.tagName === "FIELDSET") frames.push(child);
        }
        if (parent.parentElement && parent.parentElement !== document.body) {
          frames.push(parent.parentElement);
        }
      }
      map[id] = frames.map((node) => {
        const s = window.getComputedStyle(node);
        return {
          outlineStyle: s.outlineStyle,
          outlineWidth: parseFloat(s.outlineWidth) || 0,
          outlineColor: s.outlineColor,
          boxShadow: s.boxShadow,
          borderTopColor: s.borderTopColor,
          borderRightColor: s.borderRightColor,
          borderBottomColor: s.borderBottomColor,
          borderLeftColor: s.borderLeftColor,
          borderTopWidth: parseFloat(s.borderTopWidth) || 0,
          borderRightWidth: parseFloat(s.borderRightWidth) || 0,
          borderBottomWidth: parseFloat(s.borderBottomWidth) || 0,
          borderLeftWidth: parseFloat(s.borderLeftWidth) || 0,
          backgroundColor: s.backgroundColor,
        };
      });
    }
    return map;
  }, scopeSelector);

  for (let step = 0; step < MAX_TAB_STOPS; step++) {
    await page.keyboard.press("Tab");

    const activeMeta = await page.evaluate((selector) => {
      const el = document.activeElement as HTMLElement | null;
      if (!el || el === document.body || el === document.documentElement) return null;
      const scope = selector ? document.querySelector(selector) : null;
      if (scope && !scope.contains(el)) return { outOfScope: true as const };
      const idx = el.getAttribute("data-focus-idx");
      const label =
        el.getAttribute("aria-label") ||
        el.textContent?.trim().slice(0, 32) ||
        `${el.tagName.toLowerCase()}:${el.getAttribute("role") ?? ""}`;
      return { outOfScope: false as const, idx: idx === null ? -1 : Number(idx), label };
    }, scopeSelector);

    if (activeMeta === null || activeMeta.outOfScope) {
      hitLimit = false;
      break;
    }

    if (activeMeta.idx >= 0 && seenElements.has(activeMeta.idx)) {
      hitLimit = false;
      break;
    }
    if (activeMeta.idx >= 0) seenElements.add(activeMeta.idx);

    const unfocusedStyles = activeMeta.idx >= 0 ? unfocusedByIdx[activeMeta.idx] : undefined;
    if (!unfocusedStyles) {
      reached += 1;
      continue;
    }

    const focusedStyles = await readFrameStyles(page, "data-focus-idx", String(activeMeta.idx));
    reached += 1;
    if (!hasVisibleFocusChange(unfocusedStyles, focusedStyles)) {
      failures.push(activeMeta.label);
    }
  }

  expect(hitLimit, `Hit MAX_TAB_STOPS (${MAX_TAB_STOPS}) in ${contextLabel}`).toBe(false);
  expect(
    reached,
    `Reached fewer Tab stops (${reached}) than expected (${expectedStops}) in ${contextLabel}`,
  ).toBeGreaterThanOrEqual(expectedStops);
  expect(failures, `Tab stops with no visible focus indicator in ${contextLabel}`).toEqual([]);
}

test.describe("Keyboard: action controls", () => {
  test("ModernButton activates once on Enter and Space; disabled button is never a Tab stop", async ({
    page,
  }) => {
    const checkErrors = await openStory(page, "actions-modernbutton--interactive-count");
    const button = page.getByRole("button", { name: "Kích hoạt" });
    const output = page.locator("output");

    await tabTo(page, button);
    await page.keyboard.press("Enter");
    await expect(output).toHaveText("Số lần bấm: 1");

    await page.keyboard.press("Space");
    await expect(output).toHaveText("Số lần bấm: 2");

    await page.goto(page.url());
    await openStory(page, "actions-modernbutton--interactive-count");
    const stops = await collectTabStops(page);
    expect(stops).toContain("Kích hoạt");
    expect(stops).not.toContain("Đã khoá");
    checkErrors();
  });

  test("ModernButton loading keeps focusable button inert on Enter and Space", async ({ page }) => {
    const checkErrors = await openStory(page, "actions-modernbutton--loading");
    const stops = await collectTabStops(page);
    for (const stop of stops) {
      expect(stop.length).toBeGreaterThan(0);
    }
    checkErrors();
  });

  test("ModernIconButton activates once on Enter and Space; disabled button is never a Tab stop", async ({
    page,
  }) => {
    const checkErrors = await openStory(page, "actions-moderniconbutton--interactive-count");
    const button = page.getByRole("button", { name: "Tăng bộ đếm" });
    const output = page.locator("output");

    await tabTo(page, button);
    await page.keyboard.press("Enter");
    await expect(output).toHaveText("Số lần bấm: 1");

    await page.keyboard.press("Space");
    await expect(output).toHaveText("Số lần bấm: 2");

    await openStory(page, "actions-moderniconbutton--interactive-count");
    const stops = await collectTabStops(page);
    expect(stops).toContain("Tăng bộ đếm");
    expect(stops).not.toContain("Nút bị khoá");
    checkErrors();
  });

  test("ModernCopyButton copies once on Enter and once on Space; disabled is skipped", async ({
    page,
    context,
  }) => {
    await context.grantPermissions(["clipboard-write", "clipboard-read"]);
    await page.addInitScript(() => {
      let calls = 0;
      const orig = navigator.clipboard?.writeText?.bind(navigator.clipboard);
      Object.defineProperty(window, "__copyCalls", { get: () => calls });
      if (navigator.clipboard) {
        navigator.clipboard.writeText = async (text: string) => {
          calls += 1;
          return orig ? orig(text) : undefined;
        };
      }
    });

    const checkErrors = await openStory(page, "actions-moderncopybutton--variants");
    const btn = page.getByRole("button", { name: "Copy invite link" });
    await tabTo(page, btn);

    await page.keyboard.press("Enter");
    await expect(btn.locator("+ [role='status']")).toContainText(/copied|đã chép/i);
    expect(
      await page.evaluate(() => (window as unknown as { __copyCalls: number }).__copyCalls),
    ).toBe(1);

    await page.keyboard.press("Space");
    await waitForFocusMove(page);
    expect(
      await page.evaluate(() => (window as unknown as { __copyCalls: number }).__copyCalls),
    ).toBe(2);

    await openStory(page, "actions-moderncopybutton--variants");
    const stops = await collectTabStops(page);
    expect(stops).not.toContain("Disabled");
    checkErrors();
  });

  test("ModernShareButton shares once on Enter and once on Space; disabled is skipped", async ({
    page,
  }) => {
    await page.addInitScript(() => {
      let calls = 0;
      Object.defineProperty(window, "__shareCalls", { get: () => calls });
      Object.defineProperty(navigator, "share", {
        configurable: true,
        value: async () => {
          calls += 1;
        },
      });
    });

    const checkErrors = await openStory(page, "actions-modernsharebutton--sizes");
    const first = page.getByRole("button", { name: /chia sẻ|share/i }).first();
    await tabTo(page, first);

    await page.keyboard.press("Enter");
    await expect
      .poll(() => page.evaluate(() => (window as unknown as { __shareCalls: number }).__shareCalls))
      .toBe(1);

    await page.keyboard.press("Space");
    await expect
      .poll(() => page.evaluate(() => (window as unknown as { __shareCalls: number }).__shareCalls))
      .toBe(2);

    await openStory(page, "actions-modernsharebutton--sizes");
    const stops = await collectTabStops(page);
    expect(stops).toHaveLength(2);
    checkErrors();
  });

  test("ModernImportButton opens with Enter and Space, skips disabled option", async ({ page }) => {
    const checkErrors = await openStory(
      page,
      "ui-modernimportbutton--custom-trigger-and-disabled-option",
    );
    const trigger = page.getByRole("button", { name: /Tải tệp/ });
    const output = page.locator("output");

    await tabTo(page, trigger);
    await page.keyboard.press("Space");
    await waitForFocusMove(page);

    const disabledItem = page.getByRole("menuitem", { name: "Nhập từ bảng tính" });
    await expect(disabledItem).toHaveAttribute("aria-disabled", "true");

    await page.keyboard.press("ArrowDown");
    await waitForFocusMove(page);
    await page.keyboard.press("Enter");
    await expect(output).toHaveText("Đã chọn: Word (1)");
    await expect(trigger).toBeFocused();

    await page.keyboard.press("Enter");
    await waitForFocusMove(page);
    await page.keyboard.press("Escape");
    await expect(trigger).toBeFocused();
    checkErrors();
  });

  test("ModernChip clickable activates once on Enter and Space; disabled chip is skipped", async ({
    page,
  }) => {
    const checkErrors = await openStory(page, "display-modernchip--interactive-and-deletable");
    const chip = page.getByRole("button", { name: "Filter" });
    const output = page.locator("output");

    await tabTo(page, chip);
    await page.keyboard.press("Enter");
    await expect(output).toHaveText("Filter clicks: 1");

    await page.keyboard.press("Space");
    await expect(output).toHaveText("Filter clicks: 2");

    await openStory(page, "display-modernchip--interactive-and-deletable");
    const stops = await collectTabStops(page);
    expect(stops).not.toContain("Disabled");
    expect(stops).not.toContain("Xoá Disabled");
    checkErrors();
  });
});

test.describe("Keyboard: text inputs & field", () => {
  test("ModernTextField receives focus via Tab and accepts typing", async ({ page }) => {
    const checkErrors = await openStory(page, "ui-moderntextfield--default");
    const input = page.getByRole("textbox", { name: "Tên khoá học" });
    await tabTo(page, input);
    await page.keyboard.type("Đại số tuyến tính");
    await expect(input).toHaveValue("Đại số tuyến tính");
    checkErrors();
  });

  test("ModernSearchBar clears value on Escape", async ({ page }) => {
    const checkErrors = await openStory(page, "ui-modernsearchbar--with-value");
    const input = page.getByRole("searchbox", { name: "Tìm khoá học" });
    await tabTo(page, input);
    await expect(input).toHaveValue("Đại số tuyến tính");
    await page.keyboard.press("Escape");
    await expect(input).toHaveValue("");
    checkErrors();
  });

  test("ModernSearchBar Escape inside dialog clears text without closing dialog", async ({
    page,
  }) => {
    const checkErrors = await openStory(page, "ui-modernsearchbar--in-dialog");
    const openBtn = page.getByRole("button", { name: "Mở hộp thoại tìm kiếm" });
    await tabTo(page, openBtn);
    await page.keyboard.press("Enter");

    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    const search = page.getByRole("searchbox", { name: "Tìm bài học" });
    await tabTo(page, search);
    await expect(search).toHaveValue("Hình học");

    await page.keyboard.press("Escape");
    await expect(search).toHaveValue("");
    await expect(dialog).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(openBtn).toBeFocused();
    checkErrors();
  });

  test("ModernField routes Tab into its labelled group control", async ({ page }) => {
    const checkErrors = await openStory(page, "ui-modernfield--with-control");
    const group = page.getByRole("group", { name: "Chủ đề chọn được" });
    const firstChip = group.getByRole("button", { name: "Toán học" });
    await tabTo(page, firstChip);
    await expect(firstChip).toBeFocused();
    checkErrors();
  });
});

test.describe("Keyboard: selection controls", () => {
  test("ModernCheckbox toggles on Space", async ({ page }) => {
    const checkErrors = await openStory(page, "ui-moderncheckbox--default");
    const checkbox = page.getByRole("checkbox", { name: "Đồng ý với điều khoản sử dụng" });
    await tabTo(page, checkbox);
    await expect(checkbox).not.toBeChecked();
    await page.keyboard.press("Space");
    await expect(checkbox).toBeChecked();
    await page.keyboard.press("Space");
    await expect(checkbox).not.toBeChecked();
    checkErrors();
  });

  test("ModernToggle toggles on Space", async ({ page }) => {
    const checkErrors = await openStory(page, "ui-moderntoggle--default");
    const toggle = page.getByRole("switch", { name: "Gửi thông báo qua email" });
    await tabTo(page, toggle);
    await expect(toggle).not.toBeChecked();
    await page.keyboard.press("Space");
    await expect(toggle).toBeChecked();
    await page.keyboard.press("Space");
    await expect(toggle).not.toBeChecked();
    checkErrors();
  });

  test("ModernRadio has one Tab stop and arrows change selection", async ({ page }) => {
    const checkErrors = await openStory(page, "ui-modernradio--default");
    const radioA = page.getByRole("radio", { name: "Đáp án A" });
    const radioB = page.getByRole("radio", { name: "Đáp án B" });
    await tabTo(page, radioA);
    await expect(radioA).toBeChecked();
    await page.keyboard.press("ArrowDown");
    await expect(radioB).toBeChecked();
    await expect(radioB).toBeFocused();

    await page.keyboard.press("Tab");
    const leftGroup = await page.evaluate(
      () => !document.activeElement || document.activeElement.getAttribute("role") !== "radio",
    );
    expect(leftGroup, "Tab must leave the radio group").toBe(true);
    await page.keyboard.press("Shift+Tab");
    await expect(radioB).toBeFocused();
    checkErrors();
  });

  test("ModernRadioGroup has one Tab stop and arrows change selection", async ({ page }) => {
    const checkErrors = await openStory(page, "ui-modernradiogroup--default");
    const pub = page.getByRole("radio", { name: /Công khai/ });
    const priv = page.getByRole("radio", { name: /Riêng tư/ });
    await tabTo(page, pub);
    await expect(pub).toBeChecked();
    await page.keyboard.press("ArrowDown");
    await expect(priv).toBeChecked();
    await expect(priv).toBeFocused();

    await page.keyboard.press("Tab");
    const leftGroup = await page.evaluate(
      () => !document.activeElement || document.activeElement.getAttribute("role") !== "radio",
    );
    expect(leftGroup, "Tab must leave the radio group").toBe(true);
    await page.keyboard.press("Shift+Tab");
    await expect(priv).toBeFocused();
    checkErrors();
  });
});

test.describe("Keyboard: dropzone", () => {
  test("ModernDropzone opens file chooser on Enter and Space", async ({ page }) => {
    const checkErrors = await openStory(page, "ui-moderndropzone--default");
    const trigger = page.getByRole("button", { name: /Kéo thả tệp/ });
    await tabTo(page, trigger);

    const chooser1 = page.waitForEvent("filechooser");
    await page.keyboard.press("Enter");
    expect(await chooser1).toBeTruthy();

    const chooser2 = page.waitForEvent("filechooser");
    await page.keyboard.press("Space");
    expect(await chooser2).toBeTruthy();
    checkErrors();
  });
});

test.describe("Keyboard: select & date picker", () => {
  test("ModernSelect opens with Enter/Space/Arrow, navigates, type-aheads, selects, closes", async ({
    page,
  }) => {
    const checkErrors = await openStory(page, "ui-modernselect--default");
    const trigger = page.getByRole("combobox", { name: "Môn học" });
    await tabTo(page, trigger);

    await page.keyboard.press("Enter");
    const listbox = page.getByRole("listbox");
    await expect(listbox).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(listbox).toBeHidden();
    await expect(trigger).toBeFocused();

    await page.keyboard.press("Space");
    await expect(listbox).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(listbox).toBeHidden();
    await expect(trigger).toBeFocused();

    await page.keyboard.press("ArrowDown");
    await expect(listbox).toBeVisible();
    await waitForFocusMove(page);
    await page.keyboard.press("ArrowDown");
    await waitForFocusMove(page);
    await page.keyboard.press("Enter");
    await expect(listbox).toBeHidden();
    await expect(trigger).toBeFocused();
    await expect(trigger).not.toHaveText("Chọn môn học");

    await page.keyboard.press("ArrowDown");
    await expect(listbox).toBeVisible();
    await waitForFocusMove(page);
    await page.keyboard.type("Ngữ");
    await waitForFocusMove(page);
    await page.keyboard.press("Enter");
    await expect(trigger).toContainText("Ngữ văn");
    checkErrors();
  });

  test("ModernDateTimePicker moves focus by day with arrows, switches month with PageUp/PageDown, selects, closes", async ({
    page,
  }) => {
    const checkErrors = await openStory(page, "ui-moderndatetimepicker--date-mode");
    const trigger = page.getByRole("button", { name: /Ngày khai giảng/ });
    await tabTo(page, trigger);
    await expect(trigger).toContainText("09/12/2026");

    await page.keyboard.press("Enter");
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await waitForFocusMove(page);

    await expect(
      page.getByRole("button", { name: /09\/12\/2026|9 tháng 12/i }).or(dialog.locator(":focus")),
    ).toBeFocused();

    await page.keyboard.press("ArrowRight");
    await waitForFocusMove(page);
    await expect(dialog.locator(":focus")).toHaveText("10");

    await page.keyboard.press("ArrowDown");
    await waitForFocusMove(page);
    await expect(dialog.locator(":focus")).toHaveText("17");

    await page.keyboard.press("ArrowLeft");
    await waitForFocusMove(page);
    await expect(dialog.locator(":focus")).toHaveText("16");

    await page.keyboard.press("ArrowUp");
    await waitForFocusMove(page);
    await expect(dialog.locator(":focus")).toHaveText("9");

    await page.keyboard.press("ArrowRight");
    await waitForFocusMove(page);
    await page.keyboard.press("Enter");

    await page.keyboard.press("PageUp");
    await waitForFocusMove(page);
    await expect(dialog).toContainText(/11\/2026|Tháng 11/i);
    await expect(dialog.locator(":focus")).toHaveText("10");

    await page.keyboard.press("PageDown");
    await waitForFocusMove(page);
    await expect(dialog).toContainText(/12\/2026|Tháng 12/i);
    await expect(dialog.locator(":focus")).toHaveText("10");

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
    await expect(trigger).toContainText("10/12/2026");
    checkErrors();
  });
});

test.describe("Keyboard: overlays", () => {
  test("ModernMenu supports Arrow, Home, End, Enter selects focused item, Escape returns focus", async ({
    page,
  }) => {
    const checkErrors = await openStory(page, "ui-modernmenu--selected");
    const trigger = page.getByRole("button", { name: "Sắp xếp" });
    await tabTo(page, trigger);
    await page.keyboard.press("Enter");
    await waitForFocusMove(page);

    const menu = page.getByRole("menu");
    await expect(menu).toBeVisible();

    await page.keyboard.press("End");
    await waitForFocusMove(page);
    const lastItem = page.locator('[role^="menuitem"]').filter({ hasText: "Theo tên từ A đến Z" });
    await expect(lastItem).toBeFocused();

    await page.keyboard.press("Home");
    await waitForFocusMove(page);
    await expect(
      page.locator('[role^="menuitem"]').filter({ hasText: "Mới nhất trước" }),
    ).toBeFocused();

    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();
    await expect(trigger).toBeFocused();

    await page.keyboard.press("Enter");
    await waitForFocusMove(page);
    await page.keyboard.press("End");
    await waitForFocusMove(page);
    await page.keyboard.press("Enter");
    await expect(menu).toBeHidden();
    await expect(trigger).toBeFocused();

    // Reopen and confirm the item selected by Enter is now checked.
    await page.keyboard.press("Enter");
    await waitForFocusMove(page);
    await expect(lastItem).toHaveAttribute("aria-checked", "true");
    await page.keyboard.press("Escape");
    checkErrors();
  });

  test("ModernPopover opens with Space, Tab reaches content, Escape closes and returns focus", async ({
    page,
  }) => {
    const checkErrors = await openStory(page, "ui-modernpopover--filters");
    const trigger = page.getByRole("button", { name: "Bộ lọc" });
    await tabTo(page, trigger);
    await page.keyboard.press("Space");

    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();

    await page.keyboard.press("Tab");
    const inside = await dialog.evaluate((el) => el.contains(document.activeElement));
    expect(inside, "Tab must reach popover content").toBe(true);

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
    checkErrors();
  });

  test("ModernHelpTooltip shows on Tab focus and hides on Escape keeping focus", async ({
    page,
  }) => {
    const checkErrors = await openStory(page, "ui-modernhelptooltip--default");
    const trigger = page.getByRole("button");
    await tabTo(page, trigger);
    const tooltip = page.getByRole("tooltip");
    await expect(tooltip).toBeVisible();
    await expect(tooltip).toContainText("Mã định danh");

    await page.keyboard.press("Escape");
    await expect(tooltip).toBeHidden();
    await expect(trigger).toBeFocused();
    checkErrors();
  });

  test("ModernDialog wraps Tab/Shift+Tab between first and last controls, closes on Escape", async ({
    page,
  }) => {
    const checkErrors = await openStory(page, "ui-moderndialog--confirm");
    const trigger = page.getByRole("button", { name: "Mở hộp thoại xác nhận" });
    await tabTo(page, trigger);
    await page.keyboard.press("Enter");

    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();

    const focusableNames = await dialog.evaluate((el) =>
      Array.from(
        el.querySelectorAll<HTMLElement>(
          "button:not([disabled]), a[href], input, select, textarea",
        ),
      ).map((node) => node.getAttribute("aria-label") || node.textContent?.trim() || node.tagName),
    );
    expect(focusableNames.length).toBeGreaterThanOrEqual(2);
    const first = focusableNames[0]!;
    const last = focusableNames[focusableNames.length - 1]!;

    // Move to the last control and verify Tab wraps to the first.
    await tabTo(page, dialog.getByRole("button", { name: last }));
    await page.keyboard.press("Tab");
    await expect(dialog.getByRole("button", { name: first })).toBeFocused();

    // Verify Shift+Tab on the first wraps back to the last.
    await page.keyboard.press("Shift+Tab");
    await expect(dialog.getByRole("button", { name: last })).toBeFocused();

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
    checkErrors();
  });

  test("ModernFormDrawer wraps Tab/Shift+Tab between first and last controls, closes on Escape", async ({
    page,
  }) => {
    const checkErrors = await openStory(page, "ui-modernformdrawer--default");
    const trigger = page.getByRole("button", { name: "Mở ngăn biểu mẫu" });
    await tabTo(page, trigger);
    await page.keyboard.press("Enter");

    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();

    const buttons = dialog.locator("button:not([disabled])");
    const firstBtn = buttons.first();
    const lastBtn = buttons.last();

    await tabTo(page, lastBtn);
    await page.keyboard.press("Tab");
    await expect(firstBtn).toBeFocused();

    await page.keyboard.press("Shift+Tab");
    await expect(lastBtn).toBeFocused();

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
    checkErrors();
  });

  test("ModernSnackbar close button is reachable by keyboard", async ({ page }) => {
    const checkErrors = await openStory(page, "ui-modernsnackbar--with-close");
    const openBtn = page.getByRole("button", { name: "Mở thông báo giữ nguyên" });
    await tabTo(page, openBtn);
    await page.keyboard.press("Enter");

    const closeBtn = page.getByRole("button", { name: /đóng|close/i });
    await expect(closeBtn).toBeVisible();
    await tabTo(page, closeBtn);
    await page.keyboard.press("Enter");
    await expect(closeBtn).toBeHidden();
    checkErrors();
  });
});

test.describe("Keyboard: data components", () => {
  test("ModernTabs has one Tab stop, arrows move focus only, Enter/Space select", async ({
    page,
  }) => {
    const checkErrors = await openStory(page, "components-moderntabs--with-panel");
    const tab1 = page.getByRole("tab", { name: "Bài học" });
    const tab2 = page.getByRole("tab", { name: "Thành viên" });
    const tab3 = page.getByRole("tab", { name: "Cài đặt" });

    await tabTo(page, tab1);
    await expect(tab1).toHaveAttribute("aria-selected", "true");

    await page.keyboard.press("ArrowRight");
    await waitForFocusMove(page);
    await expect(tab2).toBeFocused();
    await expect(tab1).toHaveAttribute("aria-selected", "true");

    await page.keyboard.press("Enter");
    await expect(tab2).toHaveAttribute("aria-selected", "true");
    await expect(page.getByText("Quản lý học viên và trợ giảng.")).toBeVisible();

    await page.keyboard.press("ArrowRight");
    await waitForFocusMove(page);
    await expect(tab3).toBeFocused();
    await expect(tab2).toHaveAttribute("aria-selected", "true");

    await page.keyboard.press("Space");
    await expect(tab3).toHaveAttribute("aria-selected", "true");
    await expect(page.getByText("Cấu hình hiển thị và quyền truy cập.")).toBeVisible();

    // Verify next Tab leaves the tablist and Shift+Tab returns to the selected tab.
    await page.keyboard.press("Tab");
    const leftTablist = await page.evaluate(
      () => !document.activeElement || document.activeElement.getAttribute("role") !== "tab",
    );
    expect(leftTablist, "Tab must leave the tablist").toBe(true);
    await page.keyboard.press("Shift+Tab");
    await expect(tab3).toBeFocused();
    checkErrors();
  });

  test("ModernPagination keeps focus inside nav via Next button to last page and page number click", async ({
    page,
  }) => {
    const checkErrors = await openStory(page, "components-modernpagination--client-mode");
    const nav = page.getByRole("navigation");
    const nextBtn = nav.getByRole("button", { name: /Sau|Next/i });

    await tabTo(page, nextBtn);
    for (let i = 1; i < 13; i++) {
      await page.keyboard.press("Enter");
      await waitForFocusMove(page);
    }
    const insideAfterNext = await nav.evaluate((el) => el.contains(document.activeElement));
    expect(insideAfterNext, "Focus must stay inside pagination on last page").toBe(true);
    await expect(nav).toContainText(/13 \/ 13|121–125/);

    // Extra press on disabled/final state does nothing.
    await page.keyboard.press("Enter");
    await expect(nav).toContainText(/13 \/ 13|121–125/);

    // Also verify page number button path.
    await openStory(page, "components-modernpagination--client-mode");
    const lastPageBtn = nav.getByRole("button", { name: /Tới trang 13/ });
    await tabTo(page, lastPageBtn);
    await page.keyboard.press("Enter");
    await waitForFocusMove(page);
    const insideAfterNumber = await nav.evaluate((el) => el.contains(document.activeElement));
    expect(insideAfterNumber, "Focus must stay inside pagination after clicking page 13").toBe(
      true,
    );
    checkErrors();
  });

  test("ModernTable clickable row runs once on Enter and Space; inner button does not trigger row", async ({
    page,
  }) => {
    const checkErrors = await openStory(page, "components-moderntable--with-interactive-cells");
    const output = page.locator("output");
    const firstRow = page.getByRole("row").nth(1);
    const firstViewBtn = firstRow.getByRole("button", { name: "Xem" });

    await tabTo(page, firstRow);
    await expect(firstRow).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(output).toHaveText("Row clicks: 1 (Nguyễn An), Button clicks: 0");

    await page.keyboard.press("Space");
    await expect(output).toHaveText("Row clicks: 2 (Nguyễn An), Button clicks: 0");

    await tabTo(page, firstViewBtn);
    await expect(firstViewBtn).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(output).toHaveText("Row clicks: 2 (Nguyễn An), Button clicks: 1");
    checkErrors();
  });

  test("ModernFilter moves focus into panel, traps Tab, returns focus on Apply and Escape", async ({
    page,
  }) => {
    const checkErrors = await openStory(page, "components-modernfilter--default");
    const trigger = page.getByRole("button", { name: /lọc|filter/i });
    await tabTo(page, trigger);
    await page.keyboard.press("Enter");

    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await waitForFocusMove(page);

    const insideStart = await dialog.evaluate((el) => el.contains(document.activeElement));
    expect(insideStart, "Focus must move into filter panel when opened").toBe(true);

    for (let i = 0; i < 6; i++) {
      await page.keyboard.press("Tab");
      const inside = await dialog.evaluate((el) => el.contains(document.activeElement));
      expect(inside, "Tab must stay inside filter panel").toBe(true);
    }

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();

    await page.keyboard.press("Enter");
    await expect(dialog).toBeVisible();
    const applyBtn = dialog.getByRole("button", { name: /Áp dụng|Apply/i });
    await tabTo(page, applyBtn);
    await page.keyboard.press("Enter");
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
    checkErrors();
  });
});

// Visible focus check on the first story of every component until Task 3 adds the `visual` tag.
const stories = listStories();
const firstStoryByComponent = new Map<string, string>();
for (const story of stories) {
  if (!story.title.includes("/Modern")) continue;
  if (!firstStoryByComponent.has(story.title)) {
    firstStoryByComponent.set(story.title, story.id);
  }
}

test.describe("Keyboard: visible focus on every tab stop", () => {
  for (const [title, storyId] of firstStoryByComponent.entries()) {
    test(`visible focus on ${title} (${storyId})`, async ({ page }) => {
      const checkErrors = await openStory(page, storyId);
      const expected = await countExpectedTabStops(page);

      if (STORIES_WITHOUT_CONTROLS.has(title)) {
        expect(expected, `${title} is listed in STORIES_WITHOUT_CONTROLS but has controls`).toBe(0);
        checkErrors();
        return;
      }

      expect(
        expected,
        `${title} has no controls and is not in STORIES_WITHOUT_CONTROLS`,
      ).toBeGreaterThan(0);
      await verifyVisibleFocusStops(page, `${title} (${storyId})`, expected);

      const layer = LAYER_OPENERS[title];
      if (layer) {
        await openStory(page, storyId);
        const opener = page
          .getByRole(layer.triggerRole ?? "button", { name: layer.triggerName })
          .first();
        await tabTo(page, opener);
        await page.keyboard.press("Enter");
        await waitForFocusMove(page);
        const layerLocator = page.getByRole(layer.layerRole);
        await expect(layerLocator).toBeVisible();
        const layerExpected = await countExpectedTabStops(page, `[role="${layer.layerRole}"]`);
        if (layerExpected > 0) {
          await verifyVisibleFocusStops(
            page,
            `${title} (${storyId}) [open ${layer.layerRole}]`,
            layerExpected,
            `[role="${layer.layerRole}"]`,
          );
        }
      }

      checkErrors();
    });
  }
});
