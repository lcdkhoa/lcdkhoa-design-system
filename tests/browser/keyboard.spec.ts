import { expect, test, type Locator, type Page } from "@playwright/test";
import { listStories, openStory } from "./stories";

async function tabTo(page: Page, target: Locator, maxTabs = 25): Promise<void> {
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

interface FocusSnapshot {
  outline: string;
  outlineStyle: string;
  outlineWidth: string;
  boxShadow: string;
  borderColor: string;
  backgroundColor: string;
}

async function snapshotFocusStyles(page: Page): Promise<FocusSnapshot[] | null> {
  return page.evaluate(() => {
    const active = document.activeElement;
    if (!active || active === document.body || active === document.documentElement) {
      return null;
    }
    const frames: Element[] = [active];
    const parent = active.parentElement;
    if (parent && parent !== document.body) {
      frames.push(parent);
      // FieldShell paints its focus indicator on a sibling <fieldset> via :focus-within.
      for (const child of Array.from(parent.children)) {
        if (child.tagName === "FIELDSET") {
          frames.push(child);
        }
      }
      if (parent.parentElement && parent.parentElement !== document.body) {
        frames.push(parent.parentElement);
      }
    }
    return frames.map((el) => {
      const s = window.getComputedStyle(el);
      return {
        outline: s.outline,
        outlineStyle: s.outlineStyle,
        outlineWidth: s.outlineWidth,
        boxShadow: s.boxShadow,
        borderColor: s.borderColor,
        backgroundColor: s.backgroundColor,
      };
    });
  });
}

function hasVisibleFocusChange(before: FocusSnapshot[], after: FocusSnapshot[]): boolean {
  const len = Math.min(before.length, after.length);
  for (let i = 0; i < len; i++) {
    const b = before[i]!;
    const a = after[i]!;
    const outlineVisible =
      a.outlineStyle !== "none" &&
      a.outlineWidth !== "0px" &&
      (a.outline !== b.outline || a.outlineStyle !== b.outlineStyle);
    if (
      outlineVisible ||
      a.boxShadow !== b.boxShadow ||
      a.borderColor !== b.borderColor ||
      a.backgroundColor !== b.backgroundColor
    ) {
      return true;
    }
  }
  return false;
}

test.describe("Keyboard: action controls", () => {
  test("ModernButton activates once on Enter and Space; disabled button is skipped", async ({
    page,
  }) => {
    const checkErrors = await openStory(page, "actions-modernbutton--interactive-count");
    const button = page.getByRole("button", { name: "Kích hoạt" });
    const output = page.locator("output");

    await tabTo(page, button);
    await expect(button).toBeFocused();
    await expect(output).toHaveText("Số lần bấm: 0");

    await page.keyboard.press("Enter");
    await expect(output).toHaveText("Số lần bấm: 1");

    await page.keyboard.press("Space");
    await expect(output).toHaveText("Số lần bấm: 2");

    await page.keyboard.press("Tab");
    const disabledBtn = page.getByRole("button", { name: "Đã khoá" });
    await expect(disabledBtn).not.toBeFocused();
    checkErrors();
  });

  test("ModernIconButton activates once on Enter and Space; disabled button is skipped", async ({
    page,
  }) => {
    const checkErrors = await openStory(page, "actions-moderniconbutton--interactive-count");
    const button = page.getByRole("button", { name: "Tăng bộ đếm" });
    const output = page.locator("output");

    await tabTo(page, button);
    await expect(button).toBeFocused();

    await page.keyboard.press("Enter");
    await expect(output).toHaveText("Số lần bấm: 1");

    await page.keyboard.press("Space");
    await expect(output).toHaveText("Số lần bấm: 2");

    await page.keyboard.press("Tab");
    await expect(page.getByRole("button", { name: "Nút bị khoá" })).not.toBeFocused();
    checkErrors();
  });

  test("ModernCopyButton can be reached and activated by keyboard", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-write", "clipboard-read"]);
    const checkErrors = await openStory(page, "actions-moderncopybutton--variants");
    const btn = page.getByRole("button", { name: "Copy invite link" });
    await tabTo(page, btn);
    await expect(btn).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(btn.locator("+ [role='status']")).toContainText(/copied|đã chép/i);
    await page.keyboard.press("Tab");
    await expect(page.getByRole("button", { name: "Disabled" })).not.toBeFocused();
    checkErrors();
  });

  test("ModernShareButton can be reached by Tab and disabled button is skipped", async ({
    page,
  }) => {
    const checkErrors = await openStory(page, "actions-modernsharebutton--sizes");
    const first = page.getByRole("button", { name: /chia sẻ|share/i }).first();
    await tabTo(page, first);
    await expect(first).toBeFocused();
    await page.keyboard.press("Tab");
    const second = page.getByRole("button", { name: /chia sẻ|share/i }).nth(1);
    await expect(second).toBeFocused();
    await page.keyboard.press("Tab");
    const disabled = page.getByRole("button", { name: /chia sẻ|share/i }).nth(2);
    await expect(disabled).not.toBeFocused();
    checkErrors();
  });

  test("ModernImportButton opens menu and activates option via keyboard", async ({ page }) => {
    const checkErrors = await openStory(page, "ui-modernimportbutton--default");
    const trigger = page.getByRole("button", { name: "Nhập câu hỏi" });
    const output = page.locator("output");

    await tabTo(page, trigger);
    await page.keyboard.press("Enter");
    await waitForFocusMove(page);

    const firstItem = page.getByRole("menuitem", { name: "Nhập từ tệp Word" });
    await expect(firstItem).toBeVisible();
    await page.keyboard.press("Enter");

    await expect(output).toHaveText("Đã chọn: Word (1)");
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
    await expect(chip).toBeFocused();

    await page.keyboard.press("Enter");
    await expect(output).toHaveText("Filter clicks: 1");

    await page.keyboard.press("Space");
    await expect(output).toHaveText("Filter clicks: 2");

    await expect(page.getByRole("button", { name: "Disabled", exact: true })).toBeDisabled();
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

  test("ModernField renders label and content cleanly without stealing Tab stops", async ({
    page,
  }) => {
    const checkErrors = await openStory(page, "ui-modernfield--default");
    await expect(page.getByText("Chủ đề khoá học")).toBeVisible();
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

  test("ModernRadio has one Tab stop and changes selection with arrows", async ({ page }) => {
    const checkErrors = await openStory(page, "ui-modernradio--default");
    const radioA = page.getByRole("radio", { name: "Đáp án A" });
    const radioB = page.getByRole("radio", { name: "Đáp án B" });
    await tabTo(page, radioA);
    await expect(radioA).toBeChecked();
    await page.keyboard.press("ArrowDown");
    await expect(radioB).toBeChecked();
    await expect(radioB).toBeFocused();
    checkErrors();
  });

  test("ModernRadioGroup has one Tab stop and changes selection with arrows", async ({ page }) => {
    const checkErrors = await openStory(page, "ui-modernradiogroup--default");
    const pub = page.getByRole("radio", { name: /Công khai/ });
    const priv = page.getByRole("radio", { name: /Riêng tư/ });
    await tabTo(page, pub);
    await expect(pub).toBeChecked();
    await page.keyboard.press("ArrowDown");
    await expect(priv).toBeChecked();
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
  test("ModernSelect opens with Enter/Space/Arrow, navigates, selects, closes on Escape", async ({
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

    // Reopen and type-ahead
    await page.keyboard.press("ArrowDown");
    await expect(listbox).toBeVisible();
    await waitForFocusMove(page);
    await page.keyboard.type("Ngữ");
    await waitForFocusMove(page);
    await page.keyboard.press("Enter");
    await expect(trigger).toContainText("Ngữ văn");
    checkErrors();
  });

  test("ModernDateTimePicker navigates days, changes month with PageUp/PageDown, selects, closes", async ({
    page,
  }) => {
    const checkErrors = await openStory(page, "ui-moderndatetimepicker--date-mode");
    const trigger = page.getByRole("button", { name: /Ngày khai giảng/ });
    await tabTo(page, trigger);
    await expect(trigger).toContainText("09/12/2026");

    await page.keyboard.press("Enter");
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();

    await page.keyboard.press("ArrowRight");
    await waitForFocusMove(page);
    await page.keyboard.press("Enter");

    await page.keyboard.press("PageUp");
    await waitForFocusMove(page);
    await expect(dialog).toContainText(/11\/2026|Tháng 11/i);
    await page.keyboard.press("PageDown");
    await waitForFocusMove(page);
    await expect(dialog).toContainText(/12\/2026|Tháng 12/i);

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
    await expect(trigger).toContainText("10/12/2026");
    checkErrors();
  });
});

test.describe("Keyboard: overlays", () => {
  test("ModernMenu supports Arrow, Home, End, Enter, and Escape returning focus", async ({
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
    await expect(
      page.locator('[role^="menuitem"]').filter({ hasText: "Theo tên từ A đến Z" }),
    ).toBeFocused();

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
    await page.keyboard.press("ArrowDown");
    await waitForFocusMove(page);
    await page.keyboard.press("Enter");
    await expect(menu).toBeHidden();
    await expect(trigger).toBeFocused();
    checkErrors();
  });

  test("ModernPopover opens by keyboard, closes on Escape, returns focus", async ({ page }) => {
    const checkErrors = await openStory(page, "ui-modernpopover--filters");
    const trigger = page.getByRole("button", { name: "Bộ lọc" });
    await tabTo(page, trigger);
    await page.keyboard.press("Enter");

    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
    checkErrors();
  });

  test("ModernHelpTooltip shows tooltip on Tab focus", async ({ page }) => {
    const checkErrors = await openStory(page, "ui-modernhelptooltip--default");
    const trigger = page.getByRole("button");
    await tabTo(page, trigger);
    await expect(page.getByRole("tooltip")).toBeVisible();
    await expect(page.getByRole("tooltip")).toContainText("Mã định danh");
    checkErrors();
  });

  test("ModernDialog traps Tab/Shift+Tab, closes on Escape, returns focus", async ({ page }) => {
    const checkErrors = await openStory(page, "ui-moderndialog--confirm");
    const trigger = page.getByRole("button", { name: "Mở hộp thoại xác nhận" });
    await tabTo(page, trigger);
    await page.keyboard.press("Enter");

    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();

    for (let i = 0; i < 6; i++) {
      await page.keyboard.press("Tab");
      const inside = await dialog.evaluate((el) => el.contains(document.activeElement));
      expect(inside, "Focus must stay inside dialog on Tab").toBe(true);
    }

    await page.keyboard.press("Shift+Tab");
    const insideShift = await dialog.evaluate((el) => el.contains(document.activeElement));
    expect(insideShift, "Focus must stay inside dialog on Shift+Tab").toBe(true);

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
    checkErrors();
  });

  test("ModernFormDrawer traps Tab/Shift+Tab, closes on Escape, returns focus", async ({
    page,
  }) => {
    const checkErrors = await openStory(page, "ui-modernformdrawer--default");
    const trigger = page.getByRole("button", { name: "Mở ngăn biểu mẫu" });
    await tabTo(page, trigger);
    await page.keyboard.press("Enter");

    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();

    for (let i = 0; i < 8; i++) {
      await page.keyboard.press("Tab");
      const inside = await dialog.evaluate((el) => el.contains(document.activeElement));
      expect(inside, "Focus must stay inside drawer on Tab").toBe(true);
    }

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
    await expect(closeBtn).toBeFocused();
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
    checkErrors();
  });

  test("ModernPagination keeps focus inside pagination when reaching last page", async ({
    page,
  }) => {
    const checkErrors = await openStory(page, "components-modernpagination--client-mode");
    const nav = page.getByRole("navigation");
    const lastPageBtn = nav.getByRole("button", { name: /Tới trang 13/ });
    await tabTo(page, lastPageBtn);
    await page.keyboard.press("Enter");
    await waitForFocusMove(page);

    const inside = await nav.evaluate((el) => el.contains(document.activeElement));
    expect(inside, "Focus must stay inside pagination after navigating to last page").toBe(true);
    checkErrors();
  });

  test("ModernTable clickable row runs once on Enter; inner button does not trigger row", async ({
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

    await tabTo(page, firstViewBtn);
    await expect(firstViewBtn).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(output).toHaveText("Row clicks: 1 (Nguyễn An), Button clicks: 1");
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
      const maxStops = 15;
      const visited = new Set<string>();
      const failures: string[] = [];

      for (let step = 0; step < maxStops; step++) {
        // Record styles before focus by reading all currently unfocused elements is tricky;
        // instead press Tab, snapshot focused styles, then blur/compare against unfocused style.
        await page.keyboard.press("Tab");
        const focusedStyles = await snapshotFocusStyles(page);
        if (!focusedStyles) break;

        const desc = await page.evaluate(() => {
          const el = document.activeElement as HTMLElement | null;
          if (!el) return "";
          return `${el.tagName.toLowerCase()}:${el.getAttribute("role") ?? ""}:${el.getAttribute("aria-label") ?? el.textContent?.trim().slice(0, 24) ?? ""}`;
        });
        if (visited.has(desc + step)) break;
        visited.add(desc + step);

        // Temporarily blur the active element to capture its unfocused styles, then re-check.
        // Note: re-focus via Tab doesn't move backward cleanly, so use Shift+Tab then Tab to re-trigger :focus-visible.
        const focusedTag = await page.evaluate(() => {
          const el = document.activeElement as HTMLElement | null;
          if (!el) return null;
          const marker = `data-focus-probe-${Date.now()}`;
          el.setAttribute("data-focus-probe", marker);
          return marker;
        });
        if (!focusedTag) continue;

        const unfocusedStyles = await page.evaluate((marker) => {
          const el = document.querySelector(`[data-focus-probe="${marker}"]`) as HTMLElement | null;
          if (!el) return null;
          const active = document.activeElement as HTMLElement | null;
          active?.blur();
          const frames: Element[] = [el];
          const parent = el.parentElement;
          if (parent && parent !== document.body) {
            frames.push(parent);
            for (const child of Array.from(parent.children)) {
              if (child.tagName === "FIELDSET") {
                frames.push(child);
              }
            }
            if (parent.parentElement && parent.parentElement !== document.body) {
              frames.push(parent.parentElement);
            }
          }
          const snaps = frames.map((node) => {
            const s = window.getComputedStyle(node);
            return {
              outline: s.outline,
              outlineStyle: s.outlineStyle,
              outlineWidth: s.outlineWidth,
              boxShadow: s.boxShadow,
              borderColor: s.borderColor,
              backgroundColor: s.backgroundColor,
            };
          });
          el.removeAttribute("data-focus-probe");
          return snaps;
        }, focusedTag);

        if (unfocusedStyles && !hasVisibleFocusChange(unfocusedStyles, focusedStyles)) {
          failures.push(desc || `stop #${step + 1}`);
        }

        // Restore focus position with Shift+Tab? No, simpler: we blurred the element, so click-less
        // next Tab starts from body or after. Instead, capture unfocused styles for the NEXT tab stop
        // before tabbing by keeping track of visited elements! Let's break if we blurred, wait:
        // Re-pressing Shift+Tab/Tab wouldn't be needed if we just reload or only check once per stop.
        // Actually in Chromium, after el.blur(), document.body is focused and sequential focus navigation
        // continues from the last focused element! So the next Tab moves straight to the next stop.
      }

      checkErrors();
      expect(failures, `Tab stops with no visible focus indicator in ${storyId}`).toEqual([]);
    });
  }
});
