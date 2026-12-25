import fs from "node:fs";
import path from "node:path";
import { expect, type ConsoleMessage, type Locator, type Page } from "@playwright/test";

export type Theme = {
  skin: string;
  scheme: "light" | "dark";
};

export const THEMES: Theme[] = [
  { skin: "nha-nho", scheme: "light" },
  { skin: "ink-mist", scheme: "light" },
  { skin: "ink-mist", scheme: "dark" },
];

export interface StoryEntry {
  id: string;
  title: string;
  name: string;
  tags: string[];
}

interface StorybookIndex {
  entries: Record<
    string,
    {
      type: string;
      id: string;
      title: string;
      name: string;
      tags?: string[];
    }
  >;
}

const INDEX_PATH = path.resolve(process.cwd(), "storybook-static/index.json");

export function listStories(): StoryEntry[] {
  if (!fs.existsSync(INDEX_PATH)) {
    throw new Error(`Missing ${INDEX_PATH}. Run npm run build-storybook first.`);
  }
  const index = JSON.parse(fs.readFileSync(INDEX_PATH, "utf8")) as StorybookIndex;
  const stories = Object.values(index.entries)
    .filter((entry) => entry.type === "story")
    .map((entry) => ({
      id: entry.id,
      title: entry.title,
      name: entry.name,
      tags: entry.tags ?? [],
    }));

  if (stories.length === 0) {
    throw new Error(`No stories found in ${INDEX_PATH}.`);
  }
  return stories;
}

const DISABLE_MOTION_CSS = `
*, *::before, *::after {
  transition: none !important;
  animation: none !important;
  caret-color: transparent !important;
}
`;

// Stories that intentionally trigger console.error, mapped to the reason.
const ALLOWED_CONSOLE_ERRORS: Record<string, string> = {
  "feedback-modernlazyboundary--chunk-error-fallback":
    "Intentionally throws ChunkLoadError inside ModernLazyBoundary to demonstrate the fallback alert; React logs caught error boundary exceptions to console.error.",
};

export interface OpenStoryOptions {
  theme?: Theme;
  locale?: "vi" | "en";
}

export interface StoryA11yParameter {
  disable?: boolean;
  test?: string;
  config?: {
    rules?: Array<{
      id: string;
      enabled?: boolean;
      selector?: string;
    }>;
  };
}

export async function openStory(
  page: Page,
  id: string,
  options: OpenStoryOptions = {},
): Promise<() => void> {
  const theme = options.theme ?? THEMES[0]!;
  const locale = options.locale ?? "vi";
  const pageErrors: string[] = [];
  const consoleErrors: string[] = [];

  const onPageError = (err: Error) => {
    pageErrors.push(err.message);
  };
  const onConsole = (msg: ConsoleMessage) => {
    if (msg.type() === "error" && !Object.hasOwn(ALLOWED_CONSOLE_ERRORS, id)) {
      consoleErrors.push(msg.text());
    }
  };
  page.on("pageerror", onPageError);
  page.on("console", onConsole);

  const globals = [
    `skin:${theme.skin}`,
    `scheme:${theme.scheme}`,
    `locale:${locale}`,
    "a11y.manual:!true",
  ].join(";");
  const url = `/iframe.html?id=${encodeURIComponent(id)}&viewMode=story&globals=${globals}`;

  await page.goto(url, { waitUntil: "domcontentloaded" });
  await page.addStyleTag({ content: DISABLE_MOTION_CSS });

  // Wait until Storybook finishes showing either the story or its error screen.
  const outcome = await page.waitForFunction(
    ({ skin, scheme }) => {
      const body = document.body;
      if (
        body.classList.contains("sb-show-errordisplay") ||
        body.classList.contains("sb-show-nopreview")
      ) {
        return "error";
      }
      if (!body.classList.contains("sb-show-main")) return false;

      const html = document.documentElement;
      if (html.getAttribute("data-lh-skin") !== skin) return false;
      if (html.getAttribute("data-lh-scheme") !== scheme) return false;

      const root = document.getElementById("storybook-root");
      if (!root) return false;

      // Preview decorator wraps <Story /> in a single div; a story that returns null leaves it empty.
      const wrapper =
        root.childElementCount === 1 && root.firstElementChild?.tagName === "DIV"
          ? root.firstElementChild
          : root;
      const hasRootContent =
        wrapper.childElementCount > 0 || (wrapper.textContent?.trim().length ?? 0) > 0;

      const STORYBOOK_UI_CLASSES = [
        "sb-wrapper",
        "sb-nopreview",
        "sb-preparing-story",
        "sb-preparing-docs",
        "sb-errordisplay",
      ];
      const hasBodyLayer = Array.from(body.children).some((el) => {
        if (
          el.id.startsWith("storybook-") ||
          el.tagName === "SCRIPT" ||
          el.tagName === "STYLE" ||
          el.tagName.toLowerCase() === "svg"
        ) {
          return false;
        }
        if (STORYBOOK_UI_CLASSES.some((cls) => el.classList.contains(cls))) {
          return false;
        }
        return el.childElementCount > 0 || (el.textContent?.trim().length ?? 0) > 0;
      });

      if (hasRootContent || hasBodyLayer) return "ready";
      return false;
    },
    theme,
    { timeout: 15_000 },
  );

  if ((await outcome.jsonValue()) === "error") {
    const errText = await page.evaluate(() => {
      const errorEl = document.querySelector(".sb-errordisplay, #error-message, .sb-nopreview");
      return errorEl?.textContent?.trim() || "Storybook error display visible";
    });
    page.off("pageerror", onPageError);
    page.off("console", onConsole);
    throw new Error(`Story "${id}" failed to render: ${errText}`);
  }

  await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  });

  expect(pageErrors, `Uncaught page errors in story "${id}"`).toEqual([]);
  expect(consoleErrors, `console.error output in story "${id}"`).toEqual([]);

  return () => {
    page.off("pageerror", onPageError);
    page.off("console", onConsole);
    expect(pageErrors, `Uncaught page errors in story "${id}"`).toEqual([]);
    expect(consoleErrors, `console.error output in story "${id}"`).toEqual([]);
  };
}

export async function readStoryA11yParameter(page: Page): Promise<StoryA11yParameter | undefined> {
  return page.evaluate(async () => {
    const store = (
      window as unknown as {
        __STORYBOOK_PREVIEW__?: {
          storyStore?: {
            loadStory?: (args: { storyId: string }) => Promise<{
              parameters?: { a11y?: StoryA11yParameter };
            }>;
          };
          currentRender?: {
            story?: {
              parameters?: { a11y?: StoryA11yParameter };
            };
          };
        };
      }
    ).__STORYBOOK_PREVIEW__;

    if (store?.currentRender?.story?.parameters?.a11y) {
      return store.currentRender.story.parameters.a11y;
    }
    const id = new URLSearchParams(window.location.search).get("id");
    if (id && store?.storyStore?.loadStory) {
      const loaded = await store.storyStore.loadStory({ storyId: id });
      return loaded?.parameters?.a11y;
    }
    return undefined;
  });
}

export interface OpenLayerSpec {
  triggerRole?: "button" | "combobox";
  triggerName: RegExp;
  waitRole: "dialog" | "menu" | "listbox" | "tooltip" | "status";
  visibleText?: RegExp;
}

export const OPEN_LAYERS: Record<string, OpenLayerSpec> = {
  "ui-moderndatetimepicker--default": { triggerName: /Hạn nộp bài/, waitRole: "dialog" },
  "ui-moderndialog--confirm": { triggerName: /Mở hộp thoại xác nhận/, waitRole: "dialog" },
  "ui-moderndialog--full-screen-without-header": {
    triggerName: /Mở hộp thoại toàn màn hình/,
    waitRole: "dialog",
  },
  "ui-moderndrawer--default": { triggerName: /Mở menu trái/, waitRole: "dialog" },
  "ui-modernformdrawer--default": { triggerName: /Mở ngăn biểu mẫu/, waitRole: "dialog" },
  "ui-modernhelptooltip--default": { triggerName: /./, waitRole: "tooltip" },
  "ui-moderntooltip--default": { triggerName: /Bấm/, waitRole: "tooltip" },
  "ui-modernimportbutton--default": { triggerName: /Nhập câu hỏi/, waitRole: "menu" },
  "ui-modernloadingoverlay--default": { triggerName: /^Lưu$/, waitRole: "dialog" },
  "ui-modernmenu--with-header": { triggerName: /Tài khoản/, waitRole: "menu" },
  "ui-modernpopover--filters": { triggerName: /Bộ lọc/, waitRole: "dialog" },
  "ui-modernpopover--anchored-to-field": { triggerName: /Liên kết gần đây/, waitRole: "dialog" },
  "ui-modernselect--default": {
    triggerRole: "combobox",
    triggerName: /Môn học/,
    waitRole: "listbox",
  },
  "ui-modernsnackbar--with-close": {
    triggerName: /Mở thông báo giữ nguyên/,
    waitRole: "status",
    visibleText: /Thông báo này không tự đóng/,
  },
  "components-modernfilter--with-active-filters": {
    triggerName: /lọc|filter/i,
    waitRole: "dialog",
  },
};

export async function waitForStableBox(target: Locator, timeout = 2_000): Promise<void> {
  const handle = await target.elementHandle();
  if (!handle) return;
  try {
    await target.page().waitForFunction(
      (el) =>
        new Promise<boolean>((resolve) => {
          const rect1 = el.getBoundingClientRect();
          requestAnimationFrame(() => {
            const rect2 = el.getBoundingClientRect();
            const same =
              rect1.x === rect2.x &&
              rect1.y === rect2.y &&
              rect1.width === rect2.width &&
              rect1.height === rect2.height;
            resolve(same);
          });
        }),
      handle,
      { timeout, polling: "raf" },
    );
  } finally {
    await handle.dispose();
  }
}

export async function openLayer(page: Page, storyId: string): Promise<Locator | null> {
  const spec = OPEN_LAYERS[storyId];
  if (!spec) return null;

  const trigger = page.getByRole(spec.triggerRole ?? "button", { name: spec.triggerName }).first();
  if (spec.waitRole === "tooltip") {
    await trigger.focus();
  } else {
    await trigger.click();
  }

  const target = spec.visibleText
    ? page.getByText(spec.visibleText).first()
    : page.getByRole(spec.waitRole).first();
  await expect(target).toBeVisible();
  await waitForStableBox(target);
  return target;
}

/**
 * Clicks outside an open floating layer after waiting 100ms so Radix and
 * `useOutsidePress` finish attaching their document `pointerdown` listeners
 * (which they schedule inside `setTimeout` after mount). Performs a single
 * click with no retry loop so "takes two clicks to close" bugs still fail.
 */
export async function pressOutside(page: Page, x: number, y: number): Promise<void> {
  await page.waitForTimeout(100);
  await page.mouse.click(x, y);
}
