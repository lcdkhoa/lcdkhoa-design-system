import { expect, test, type Locator, type Page } from "@playwright/test";
import { listStories, OPEN_LAYERS, openStory, THEMES, type Theme } from "./stories";

const MAX_TAB_STOPS = 60;

// Components whose visual story intentionally renders no interactive control.
const STORIES_WITHOUT_CONTROLS = new Set<string>([
  "Feedback/ModernAlert",
  "Feedback/ModernSaveStatus",
  "Feedback/ModernSkeleton",
  "Feedback/ModernSpinner",
  "Feedback/ModernProgressBar",
  "Display/ModernChip",
  "Display/ModernNumberBadge",
  "Display/ModernAvatar",
  "Layout/ModernMarginRow",
  "Layout/ModernPageContainer",
  "Layout/ModernStatStrip",
  "Layout/ModernText",
]);

// Extra non-visual stories checked for visible focus when a component's visual story has no controls.
const EXTRA_FOCUS_STORIES: Array<{ title: string; storyId: string }> = [
  {
    title: "Display/ModernChip (interactive)",
    storyId: "display-modernchip--interactive-and-deletable",
  },
  {
    title: "Display/ModernChip (links)",
    storyId: "display-modernchip--links",
  },
  {
    title: "UI/ModernDialog (full screen)",
    storyId: "ui-moderndialog--full-screen-without-header",
  },
];

// Components whose content lives in a layer that must also be checked while open live in OPEN_LAYERS (stories.ts).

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

type Rgb = [number, number, number];
type Rgba = [number, number, number, number];

function parseColor(color: string): Rgba | null {
  const m = color
    .trim()
    .match(/^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+))?\s*\)$/i);
  if (!m) return null;
  return [Number(m[1]), Number(m[2]), Number(m[3]), m[4] === undefined ? 1 : Number(m[4])];
}

function compositeOver(fg: Rgba, bg: Rgb): Rgb {
  const a = fg[3];
  return [fg[0] * a + bg[0] * (1 - a), fg[1] * a + bg[1] * (1 - a), fg[2] * a + bg[2] * (1 - a)];
}

function relLuminance([r, g, b]: Rgb): number {
  const lin = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

function contrastRatio(c1: Rgb, c2: Rgb): number {
  const l1 = relLuminance(c1);
  const l2 = relLuminance(c2);
  const [hi, lo] = l1 >= l2 ? [l1, l2] : [l2, l1];
  return (hi + 0.05) / (lo + 0.05);
}

function isTransparent(color: string): boolean {
  if (color.trim().toLowerCase() === "transparent") return true;
  const parsed = parseColor(color);
  return parsed !== null && parsed[3] === 0;
}

interface BgLayer {
  backgroundColor: string;
  backgroundImage: string;
}

interface FrameStyle {
  outlineStyle: string;
  outlineWidth: number;
  outlineOffset: number;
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
  ownLayers: BgLayer[];
  parentLayers: BgLayer[];
}

interface FocusCheckResult {
  visible: boolean;
  ratio: number;
  sign: string;
}

const GRADIENT_FN_RE = /\b(?:repeating-)?(?:linear|radial|conic)-gradient\(/i;
const COLOR_TOKEN_RE = /rgba?\(\s*[\d.]+[,\s]+[\d.]+[,\s]+[\d.]+(?:\s*[,/]\s*[\d.]+)?\s*\)/gi;

function resolveBackdrops(layers: BgLayer[]): Rgb[] {
  let bases: Rgb[] = [[255, 255, 255]];

  // Layers are collected top-to-bottom (closest element first); composite bottom-to-top.
  for (let i = layers.length - 1; i >= 0; i--) {
    const layer = layers[i]!;
    const bgParsed = parseColor(layer.backgroundColor);
    if (bgParsed && bgParsed[3] > 0) {
      if (bgParsed[3] >= 1) {
        bases = [[bgParsed[0], bgParsed[1], bgParsed[2]]];
      } else {
        bases = bases.map((base) => compositeOver(bgParsed, base));
      }
    }

    if (layer.backgroundImage && layer.backgroundImage !== "none") {
      if (!GRADIENT_FN_RE.test(layer.backgroundImage)) {
        throw new Error(
          `Cannot measure focus contrast over non-gradient background-image: ${layer.backgroundImage}`,
        );
      }
      const stopMatches = layer.backgroundImage.match(COLOR_TOKEN_RE);
      if (!stopMatches || stopMatches.length === 0) {
        throw new Error(
          `No colour stops found in gradient background-image: ${layer.backgroundImage}`,
        );
      }
      const seen = new Set<string>();
      const next: Rgb[] = [];
      for (const stopStr of stopMatches) {
        const stop = parseColor(stopStr);
        if (!stop) continue;
        for (const base of bases) {
          const rgb =
            stop[3] >= 1 ? ([stop[0], stop[1], stop[2]] as Rgb) : compositeOver(stop, base);
          const key = `${Math.round(rgb[0])},${Math.round(rgb[1])},${Math.round(rgb[2])}`;
          if (!seen.has(key)) {
            seen.add(key);
            next.push(rgb);
          }
        }
      }
      if (next.length > 0) bases = next;
    }
  }

  return bases;
}

function minContrastAgainstBackdrops(fg: Rgba, backdrops: Rgb[]): number {
  let min = Infinity;
  for (const bg of backdrops) {
    const ratio = contrastRatio(compositeOver(fg, bg), bg);
    if (ratio < min) min = ratio;
  }
  return min;
}

function evaluateFocusContrast(before: FrameStyle[], after: FrameStyle[]): FocusCheckResult {
  const len = Math.min(before.length, after.length);
  let bestRatio = 0;
  let bestSign = "none";
  let sawAutoOutline = false;

  for (let i = 0; i < len; i++) {
    const b = before[i]!;
    const a = after[i]!;
    const parentBackdrops = resolveBackdrops(
      a.outlineOffset > 0
        ? a.parentLayers
        : b.parentLayers.length > 0
          ? b.parentLayers
          : a.parentLayers,
    );
    const ownBackdrops = resolveBackdrops(b.ownLayers.length > 0 ? b.ownLayers : a.ownLayers);

    const hasOutline =
      a.outlineStyle !== "none" &&
      a.outlineWidth > 0 &&
      !isTransparent(a.outlineColor) &&
      (a.outlineStyle !== b.outlineStyle ||
        a.outlineWidth !== b.outlineWidth ||
        a.outlineColor !== b.outlineColor);
    if (hasOutline) {
      if (a.outlineStyle === "auto") {
        sawAutoOutline = true;
      } else {
        const parsed = parseColor(a.outlineColor);
        if (parsed) {
          // Negative offset lies on the element's own background; positive on the parent's;
          // zero lies on the boundary between both, so the worse ratio counts.
          const targetBackdrops =
            a.outlineOffset < 0
              ? ownBackdrops
              : a.outlineOffset > 0
                ? parentBackdrops
                : [...ownBackdrops, ...parentBackdrops];
          const ratio = minContrastAgainstBackdrops(parsed, targetBackdrops);
          if (ratio > bestRatio) {
            bestRatio = ratio;
            bestSign = "outline";
          }
          if (ratio >= 3) return { visible: true, ratio, sign: "outline" };
        }
      }
    }

    if (a.boxShadow && a.boxShadow !== "none" && a.boxShadow !== b.boxShadow) {
      const parts = a.boxShadow.split(/,(?![^(]*\))/);
      for (const part of parts) {
        const colorMatch = part.match(/rgba?\([^)]+\)/i);
        const lengths = part.match(/-?[\d.]+px/g)?.map((l) => Math.abs(parseFloat(l))) ?? [];
        if (!colorMatch || !lengths.some((n) => n > 0)) continue;
        const parsed = parseColor(colorMatch[0]);
        if (!parsed || parsed[3] === 0) continue;
        const targetBackdrops = /\binset\b/i.test(part) ? ownBackdrops : parentBackdrops;
        const ratio = minContrastAgainstBackdrops(parsed, targetBackdrops);
        if (ratio > bestRatio) {
          bestRatio = ratio;
          bestSign = "box-shadow";
        }
        if (ratio >= 3) return { visible: true, ratio, sign: "box-shadow" };
      }
    }

    const sides: Array<[string, number, string, number, string]> = [
      ["border-top", a.borderTopWidth, a.borderTopColor, b.borderTopWidth, b.borderTopColor],
      [
        "border-right",
        a.borderRightWidth,
        a.borderRightColor,
        b.borderRightWidth,
        b.borderRightColor,
      ],
      [
        "border-bottom",
        a.borderBottomWidth,
        a.borderBottomColor,
        b.borderBottomWidth,
        b.borderBottomColor,
      ],
      ["border-left", a.borderLeftWidth, a.borderLeftColor, b.borderLeftWidth, b.borderLeftColor],
    ];
    for (const [label, aw, ac, bw, bc] of sides) {
      if (aw <= 0 || isTransparent(ac)) continue;
      if (ac === bc && aw === bw) continue;
      const aParsed = parseColor(ac);
      const bParsed = parseColor(bc);
      if (!aParsed) continue;

      // Colour changes compare focused vs unfocused border colour.
      if (ac !== bc) {
        let minRatio = Infinity;
        for (const bg of parentBackdrops) {
          const aRgb = compositeOver(aParsed, bg);
          const bRgb = bParsed ? compositeOver(bParsed, bg) : bg;
          const r = contrastRatio(aRgb, bRgb);
          if (r < minRatio) minRatio = r;
        }
        if (minRatio > bestRatio) {
          bestRatio = minRatio;
          bestSign = label;
        }
        if (minRatio >= 3) return { visible: true, ratio: minRatio, sign: label };
      }

      // A border that grows by at least 1px counts when its colour has 3:1 against the background behind it.
      if (aw - bw >= 1) {
        const ratio = minContrastAgainstBackdrops(aParsed, parentBackdrops);
        if (ratio > bestRatio) {
          bestRatio = ratio;
          bestSign = label;
        }
        if (ratio >= 3) return { visible: true, ratio, sign: label };
      }
    }

    if (!isTransparent(a.backgroundColor) && a.backgroundColor !== b.backgroundColor) {
      const aParsed = parseColor(a.backgroundColor);
      const bParsed = parseColor(b.backgroundColor);
      if (aParsed) {
        let minRatio = Infinity;
        for (const bg of parentBackdrops) {
          const aRgb = compositeOver(aParsed, bg);
          const bRgb = bParsed ? compositeOver(bParsed, bg) : bg;
          const r = contrastRatio(aRgb, bRgb);
          if (r < minRatio) minRatio = r;
        }
        if (minRatio > bestRatio) {
          bestRatio = minRatio;
          bestSign = "background";
        }
        if (minRatio >= 3) return { visible: true, ratio: minRatio, sign: "background" };
      }
    }
  }

  if (bestSign === "none" && sawAutoOutline) {
    return { visible: false, ratio: 0, sign: "browser default focus ring" };
  }
  return { visible: false, ratio: Number(bestRatio.toFixed(2)), sign: bestSign };
}

function readElementFrames(el: Element): FrameStyle[] {
  const canvas = document.createElement("canvas");
  canvas.width = 1;
  canvas.height = 1;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) {
    throw new Error("Could not create 2D canvas context to normalize CSS colours.");
  }

  const normalizeColor = (raw: string): string => {
    const trimmed = raw.trim();
    if (!trimmed) return "rgba(0, 0, 0, 0)";
    if (trimmed.toLowerCase() === "transparent") return "rgba(0, 0, 0, 0)";
    if (!CSS.supports("color", trimmed)) {
      throw new Error(`Unreadable CSS colour: ${trimmed}`);
    }
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = "rgba(0, 0, 0, 0)";
    ctx.fillStyle = trimmed;
    ctx.fillRect(0, 0, 1, 1);
    const data = ctx.getImageData(0, 0, 1, 1).data;
    const a = Number((data[3]! / 255).toFixed(4));
    return `rgba(${data[0]}, ${data[1]}, ${data[2]}, ${a})`;
  };

  // Extract balanced CSS function colour tokens (supports color(srgb ...), color-mix(...), oklch(...), etc.).
  const normalizeGradientStops = (bgImg: string): string => {
    const COLOR_FN_START = /\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|color-mix)\(/gi;
    const out: string[] = [];
    let match: RegExpExecArray | null;
    while ((match = COLOR_FN_START.exec(bgImg)) !== null) {
      let depth = 0;
      let end = match.index;
      for (let i = match.index; i < bgImg.length; i++) {
        if (bgImg[i] === "(") depth += 1;
        else if (bgImg[i] === ")") {
          depth -= 1;
          if (depth === 0) {
            end = i + 1;
            break;
          }
        }
      }
      if (depth !== 0) {
        throw new Error(`Malformed colour token in background-image: ${bgImg}`);
      }
      const token = bgImg.slice(match.index, end);
      out.push(normalizeColor(token));
      COLOR_FN_START.lastIndex = end;
    }
    if (out.length === 0) {
      throw new Error(`No colour stops found in gradient background-image: ${bgImg}`);
    }
    return `linear-gradient(${out.join(", ")})`;
  };

  const normalizeBoxShadow = (boxShadow: string): string => {
    if (!boxShadow || boxShadow === "none") return "none";
    const COLOR_FN_START = /\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|color-mix)\(/gi;
    let result = "";
    let last = 0;
    let match: RegExpExecArray | null;
    while ((match = COLOR_FN_START.exec(boxShadow)) !== null) {
      let depth = 0;
      let end = match.index;
      for (let i = match.index; i < boxShadow.length; i++) {
        if (boxShadow[i] === "(") depth += 1;
        else if (boxShadow[i] === ")") {
          depth -= 1;
          if (depth === 0) {
            end = i + 1;
            break;
          }
        }
      }
      if (depth !== 0) {
        throw new Error(`Malformed colour token in box-shadow: ${boxShadow}`);
      }
      result += boxShadow.slice(last, match.index);
      result += normalizeColor(boxShadow.slice(match.index, end));
      last = end;
      COLOR_FN_START.lastIndex = end;
    }
    result += boxShadow.slice(last);
    return result;
  };

  const collectLayers = (start: Element | null): BgLayer[] => {
    const layers: BgLayer[] = [];
    let cur: Element | null = start;
    while (cur) {
      const cs = window.getComputedStyle(cur);
      const rawBg = cs.backgroundColor;
      const bg = normalizeColor(rawBg);
      const bgImg = cs.backgroundImage;
      const hasBgImg = Boolean(bgImg && bgImg !== "none");
      const m = bg.match(/^rgba\(\s*(\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\s*\)$/);
      const alpha = m ? Number(m[4]) : 0;
      if (alpha > 0 || hasBgImg) {
        const isGradient =
          hasBgImg && /\b(?:repeating-)?(?:linear|radial|conic)-gradient\(/i.test(bgImg);
        layers.push({
          backgroundColor: bg,
          backgroundImage: !hasBgImg ? "none" : isGradient ? normalizeGradientStops(bgImg) : bgImg,
        });
        if (alpha >= 1) break;
      }
      cur = cur.parentElement;
    }
    return layers;
  };

  const collectOutsideLayers = (node: Element, offset: number): BgLayer[] => {
    const r = node.getBoundingClientRect();
    const expand = Math.max(0, offset);
    let cur: Element | null = node.parentElement;
    // Skip tight wrappers whose box does not contain the outward outline ring.
    while (cur && cur !== document.body && cur !== document.documentElement && expand > 0) {
      const pr = cur.getBoundingClientRect();
      const contains =
        pr.left <= r.left - expand &&
        pr.right >= r.right + expand &&
        pr.top <= r.top - expand &&
        pr.bottom >= r.bottom + expand;
      if (contains) break;
      cur = cur.parentElement;
    }
    return collectLayers(cur);
  };
  const frames: Element[] = [el];
  const parent = el.parentElement;
  if (parent && parent !== document.body) {
    frames.push(parent);
    // FieldShell paints its focus indicator on a sibling <fieldset> via :focus-within.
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
      outlineOffset: parseFloat(s.outlineOffset) || 0,
      outlineColor: normalizeColor(s.outlineColor),
      boxShadow: normalizeBoxShadow(s.boxShadow),
      borderTopColor: normalizeColor(s.borderTopColor),
      borderRightColor: normalizeColor(s.borderRightColor),
      borderBottomColor: normalizeColor(s.borderBottomColor),
      borderLeftColor: normalizeColor(s.borderLeftColor),
      borderTopWidth: parseFloat(s.borderTopWidth) || 0,
      borderRightWidth: parseFloat(s.borderRightWidth) || 0,
      borderBottomWidth: parseFloat(s.borderBottomWidth) || 0,
      borderLeftWidth: parseFloat(s.borderLeftWidth) || 0,
      backgroundColor: normalizeColor(s.backgroundColor),
      ownLayers: collectLayers(node),
      parentLayers:
        (parseFloat(s.outlineOffset) || 0) > 0
          ? collectOutsideLayers(node, parseFloat(s.outlineOffset) || 0)
          : collectLayers(node.parentElement),
    };
  });
}

async function snapshotFramesByAttr(page: Page, attr: string, val: string): Promise<FrameStyle[]> {
  return page.evaluate(
    ({ attrName, attrVal, readerSrc }) => {
      const el = document.querySelector(`[${attrName}="${attrVal}"]`);
      if (!el) return [];
      const reader = new Function("return " + readerSrc)() as (node: Element) => FrameStyle[];
      return reader(el);
    },
    { attrName: attr, attrVal: val, readerSrc: readElementFrames.toString() },
  );
}

async function snapshotAllFramesInScope(
  page: Page,
  scopeSelector?: string,
): Promise<{ styles: Record<number, FrameStyle[]>; initiallyFocusedIdx: number }> {
  return page.evaluate(
    ({ selector, readerSrc }) => {
      const reader = new Function("return " + readerSrc)() as (node: Element) => FrameStyle[];
      const scope =
        (selector ? document.querySelector(selector) : document.getElementById("storybook-root")) ??
        document.body;
      const styles: Record<number, FrameStyle[]> = {};
      let initiallyFocusedIdx = -1;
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
        if (
          el.hasAttribute("data-radix-focus-guard") ||
          el.hasAttribute("data-lcd-focus-sentinel")
        ) {
          continue;
        }
        const id = idx++;
        el.setAttribute("data-focus-idx", String(id));
        if (el === document.activeElement) {
          initiallyFocusedIdx = id;
          continue;
        }
        styles[id] = reader(el);
      }
      return { styles, initiallyFocusedIdx };
    },
    { selector: scopeSelector, readerSrc: readElementFrames.toString() },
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

  const { styles: unfocusedByIdx, initiallyFocusedIdx } = await snapshotAllFramesInScope(
    page,
    scopeSelector,
  );

  // If an element already had focus when a layer opened, capture its focused style now
  // and compare it against its unfocused style once Tab moves focus away.
  let pendingInitial: { idx: number; label: string; focused: FrameStyle[] } | null = null;
  if (initiallyFocusedIdx >= 0) {
    const label = await page.evaluate((id) => {
      const el = document.querySelector(`[data-focus-idx="${id}"]`);
      return (
        el?.getAttribute("aria-label") ||
        el?.textContent?.trim().slice(0, 32) ||
        `${el?.tagName.toLowerCase() ?? "el"}`
      );
    }, initiallyFocusedIdx);
    const focused = await snapshotFramesByAttr(page, "data-focus-idx", String(initiallyFocusedIdx));
    pendingInitial = { idx: initiallyFocusedIdx, label, focused };
  }

  for (let step = 0; step < MAX_TAB_STOPS; step++) {
    await page.keyboard.press("Tab");

    if (pendingInitial && !unfocusedByIdx[pendingInitial.idx]) {
      const stillFocused = await page.evaluate(
        (id) => document.activeElement?.getAttribute("data-focus-idx") === String(id),
        pendingInitial.idx,
      );
      if (!stillFocused) {
        unfocusedByIdx[pendingInitial.idx] = await snapshotFramesByAttr(
          page,
          "data-focus-idx",
          String(pendingInitial.idx),
        );
        const res = evaluateFocusContrast(
          unfocusedByIdx[pendingInitial.idx]!,
          pendingInitial.focused,
        );
        reached += 1;
        seenElements.add(pendingInitial.idx);
        if (!res.visible) {
          failures.push(`${pendingInitial.label} (best ${res.sign}: ${res.ratio}:1)`);
        }
        pendingInitial = null;
      }
    }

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
    expect(
      unfocusedStyles,
      `Missing unfocused snapshot for "${activeMeta.label}" in ${contextLabel}`,
    ).toBeDefined();

    const focusedStyles = await snapshotFramesByAttr(
      page,
      "data-focus-idx",
      String(activeMeta.idx),
    );
    const res = evaluateFocusContrast(unfocusedStyles!, focusedStyles);
    reached += 1;
    if (!res.visible) {
      failures.push(`${activeMeta.label} (best ${res.sign}: ${res.ratio}:1)`);
    }
  }

  expect(hitLimit, `Hit MAX_TAB_STOPS (${MAX_TAB_STOPS}) in ${contextLabel}`).toBe(false);
  expect(
    reached,
    `Reached fewer Tab stops (${reached}) than expected (${expectedStops}) in ${contextLabel}`,
  ).toBeGreaterThanOrEqual(expectedStops);
  expect(failures, `Tab stops with insufficient focus contrast (<3:1) in ${contextLabel}`).toEqual(
    [],
  );
}

async function verifyHighlightDiffers(
  page: Page,
  item: Locator,
  contextLabel: string,
): Promise<void> {
  const readStyle = async () =>
    item.evaluate((el) => {
      const s = window.getComputedStyle(el);
      return {
        backgroundColor: s.backgroundColor,
        color: s.color,
        outline: s.outline,
        boxShadow: s.boxShadow,
      };
    });

  const before = await readStyle();
  await page.keyboard.press("ArrowDown");
  await waitForFocusMove(page);
  const after = await readStyle();

  const changed =
    before.backgroundColor !== after.backgroundColor ||
    before.color !== after.color ||
    before.outline !== after.outline ||
    before.boxShadow !== after.boxShadow;
  expect(
    changed,
    `Highlighted item in ${contextLabel} looks identical before and after ArrowDown`,
  ).toBe(true);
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

    await openStory(page, "actions-modernbutton--interactive-count");
    const stops = await collectTabStops(page);
    expect(stops).toContain("Kích hoạt");
    expect(stops).not.toContain("Đã khoá");
    checkErrors();
  });

  test("ModernButton loading is inert and never a Tab stop", async ({ page }) => {
    const checkErrors = await openStory(page, "actions-modernbutton--interactive-count");
    const loadingBtn = page.getByRole("button", { name: /Đang tải/ });
    await expect(loadingBtn).toHaveAttribute("aria-busy", "true");
    await expect(loadingBtn).toHaveAttribute("aria-disabled", "true");
    await expect(loadingBtn).toBeDisabled();
    const stops = await collectTabStops(page);
    expect(stops).not.toContain("Đang tải");
    await expect(page.locator("output")).toHaveText("Số lần bấm: 0");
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

  for (const theme of THEMES) {
    test(`ModernImportButton opens with Space, highlights on ArrowDown, skips disabled option [${theme.skin}/${theme.scheme}]`, async ({
      page,
    }) => {
      const checkErrors = await openStory(page, "ui-modernimportbutton--default", { theme });
      const trigger = page.getByRole("button", { name: "Nhập câu hỏi" });
      const output = page.locator("output");

      await tabTo(page, trigger);
      await page.keyboard.press("Space");
      await waitForFocusMove(page);

      const secondItem = page.getByRole("menuitem", { name: "Nhập từ bảng tính" });
      await verifyHighlightDiffers(
        page,
        secondItem,
        `ModernImportButton menu [${theme.skin}/${theme.scheme}]`,
      );
      await page.keyboard.press("Enter");
      await expect(output).toHaveText("Đã chọn: Excel (1)");
      await expect(trigger).toBeFocused();

      await openStory(page, "ui-modernimportbutton--custom-trigger-and-disabled-option", { theme });
      const customTrigger = page.getByRole("button", { name: /Tải tệp/ });
      await tabTo(page, customTrigger);
      await page.keyboard.press("Enter");
      await waitForFocusMove(page);
      const disabledItem = page.getByRole("menuitem", { name: "Nhập từ bảng tính" });
      await expect(disabledItem).toHaveAttribute("aria-disabled", "true");
      await expect(output).toHaveText("Đã chọn: chưa có (0)");
      // Attempt to reach and activate the disabled option by keyboard.
      await page.keyboard.press("ArrowDown");
      await waitForFocusMove(page);
      await page.keyboard.press("Enter");
      await waitForFocusMove(page);
      await expect(output).not.toContainText("Excel");
      await expect(output).toHaveText("Đã chọn: Word (1)");
      // Try again using End -> Enter (skipping disabled item).
      await tabTo(page, customTrigger);
      await page.keyboard.press("Enter");
      await waitForFocusMove(page);
      await page.keyboard.press("End");
      await waitForFocusMove(page);
      await page.keyboard.press("Enter");
      await waitForFocusMove(page);
      await expect(output).not.toContainText("Excel");
      checkErrors();
    });
  }

  test("ModernChip clickable activates once on Enter and Space; disabled chip is skipped", async ({
    page,
  }) => {
    const checkErrors = await openStory(page, "display-modernchip--interactive-and-deletable");
    const chip = page.getByRole("button", { name: "Filter" });
    const output = page.locator("output").filter({ hasText: "Filter clicks:" });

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

  test("ModernChip links open on Enter and a disabled link is skipped", async ({ page }) => {
    await openStory(page, "display-modernchip--links");

    await tabTo(page, page.getByRole("link", { name: "Plain link", exact: true }));
    await page.keyboard.press("Enter");
    await expect.poll(() => new URL(page.url()).hash).toBe("#plain");

    const checkErrors = await openStory(page, "display-modernchip--links");
    expect(await collectTabStops(page)).toEqual([
      "Plain link",
      "With icon",
      "New tab",
      "Selected link",
    ]);

    checkErrors();
  });

  test("ModernChip delete button calls onDelete once on Enter and Space without calling onClick", async ({
    page,
  }) => {
    const checkErrors = await openStory(page, "display-modernchip--interactive-and-deletable");
    const deleteBtn = page.getByRole("button", { name: "Xoá Click & delete" });
    const output = page.getByLabel("Click & delete counts");

    await tabTo(page, deleteBtn);
    await expect(deleteBtn).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(output).toHaveText("Click & delete: clicks=0, deletes=1");

    await page.keyboard.press("Space");
    await expect(output).toHaveText("Click & delete: clicks=0, deletes=2");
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
  for (const theme of THEMES) {
    test(`ModernSelect opens with Enter/Space/Arrow, highlights, type-aheads, selects, closes [${theme.skin}/${theme.scheme}]`, async ({
      page,
    }) => {
      const checkErrors = await openStory(page, "ui-modernselect--default", { theme });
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
      const secondOption = page.getByRole("option", { name: "Toán học" });
      await verifyHighlightDiffers(
        page,
        secondOption,
        `ModernSelect listbox [${theme.skin}/${theme.scheme}]`,
      );
      await page.keyboard.press("Enter");
      await expect(listbox).toBeHidden();
      await expect(trigger).toBeFocused();
      await expect(trigger).toContainText("Toán học");

      await page.keyboard.press("ArrowDown");
      await expect(listbox).toBeVisible();
      await waitForFocusMove(page);
      await expect(secondOption).toHaveAttribute("data-state", "checked");
      await expect(secondOption).toHaveAttribute("data-highlighted", "");
      const readOptionStyle = async () =>
        secondOption.evaluate((el) => {
          const s = window.getComputedStyle(el);
          return {
            backgroundColor: s.backgroundColor,
            color: s.color,
            outline: s.outline,
            boxShadow: s.boxShadow,
          };
        });
      const checkedHighlighted = await readOptionStyle();
      await page.keyboard.press("ArrowDown");
      await waitForFocusMove(page);
      await expect(secondOption).toHaveAttribute("data-state", "checked");
      await expect(secondOption).not.toHaveAttribute("data-highlighted");
      const checkedOnly = await readOptionStyle();
      expect(
        checkedHighlighted.backgroundColor !== checkedOnly.backgroundColor ||
          checkedHighlighted.color !== checkedOnly.color ||
          checkedHighlighted.outline !== checkedOnly.outline ||
          checkedHighlighted.boxShadow !== checkedOnly.boxShadow,
        `Selected option in ModernSelect listbox [${theme.skin}/${theme.scheme}] looks identical when highlighted vs not highlighted`,
      ).toBe(true);
      await page.keyboard.press("ArrowUp");
      await waitForFocusMove(page);
      await expect(secondOption).toHaveAttribute("data-highlighted", "");
      expect(
        await readOptionStyle(),
        `Selected option in ModernSelect listbox [${theme.skin}/${theme.scheme}] did not regain highlight after ArrowUp`,
      ).toEqual(checkedHighlighted);
      await page.keyboard.type("Ngữ");
      await waitForFocusMove(page);
      await page.keyboard.press("Enter");
      await expect(trigger).toContainText("Ngữ văn");
      checkErrors();
    });
  }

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

    await expect(dialog.locator(":focus")).toHaveText("9");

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
  for (const theme of THEMES) {
    test(`ModernMenu highlights on ArrowDown, supports Home/End, Enter selects focused item, Escape returns focus [${theme.skin}/${theme.scheme}]`, async ({
      page,
    }) => {
      const checkErrors = await openStory(page, "ui-modernmenu--selected", { theme });
      const trigger = page.getByRole("button", { name: "Sắp xếp" });
      await tabTo(page, trigger);
      await page.keyboard.press("Enter");
      await waitForFocusMove(page);

      const menu = page.getByRole("menu");
      await expect(menu).toBeVisible();

      const firstItem = page.locator('[role^="menuitem"]').filter({ hasText: "Mới nhất trước" });
      const lastItem = page
        .locator('[role^="menuitem"]')
        .filter({ hasText: "Theo tên từ A đến Z" });
      await verifyHighlightDiffers(page, firstItem, `ModernMenu [${theme.skin}/${theme.scheme}]`);

      await page.keyboard.press("End");
      await waitForFocusMove(page);
      await expect(lastItem).toBeFocused();

      await page.keyboard.press("Home");
      await waitForFocusMove(page);
      await expect(firstItem).toBeFocused();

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

      await page.keyboard.press("Enter");
      await waitForFocusMove(page);
      await expect(lastItem).toHaveAttribute("aria-checked", "true");
      await page.keyboard.press("Escape");
      checkErrors();
    });
  }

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

    await tabTo(page, dialog.getByRole("button", { name: last }));
    await page.keyboard.press("Tab");
    await expect(dialog.getByRole("button", { name: first })).toBeFocused();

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

  for (const storyId of [
    "ui-modernimportbutton--default",
    "ui-modernmenu--with-header",
    "ui-modernselect--default",
  ]) {
    test(`${storyId} keeps Tab x3 and Shift+Tab x3 inside open layer`, async ({ page }) => {
      const spec = OPEN_LAYERS[storyId]!;
      const checkErrors = await openStory(page, storyId);
      const trigger = page
        .getByRole(spec.triggerRole ?? "button", { name: spec.triggerName })
        .first();
      await tabTo(page, trigger);
      await page.keyboard.press("Enter");
      const layer = page.getByRole(spec.waitRole).first();
      await expect(layer).toBeVisible();
      await waitForFocusMove(page);

      for (let i = 0; i < 3; i++) {
        await page.keyboard.press("Tab");
        const inside = await layer.evaluate((el) => el.contains(document.activeElement));
        expect(inside, `Tab #${i + 1} must stay inside ${spec.waitRole} of ${storyId}`).toBe(true);
      }
      for (let i = 0; i < 3; i++) {
        await page.keyboard.press("Shift+Tab");
        const inside = await layer.evaluate((el) => el.contains(document.activeElement));
        expect(inside, `Shift+Tab #${i + 1} must stay inside ${spec.waitRole} of ${storyId}`).toBe(
          true,
        );
      }
      await page.keyboard.press("Escape");
      checkErrors();
    });
  }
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

    await page.keyboard.press("Enter");
    await expect(nav).toContainText(/13 \/ 13|121–125/);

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

    await page.keyboard.press("Space");
    await expect(output).toHaveText("Row clicks: 2 (Nguyễn An), Button clicks: 2");
    checkErrors();
  });

  test("ModernFilter moves focus into panel, wraps Tab/Shift+Tab, returns focus on Apply and Escape", async ({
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

    const focusables = dialog.locator(
      'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    );
    const count = await focusables.count();
    expect(
      count,
      "Expected filter panel to have at least 2 focusable controls",
    ).toBeGreaterThanOrEqual(2);
    const firstControl = focusables.first();
    const lastControl = focusables.last();

    const firstName = await firstControl.evaluate(
      (el) => el.getAttribute("aria-label") || el.textContent?.trim() || el.tagName,
    );
    const lastName = await lastControl.evaluate(
      (el) => el.getAttribute("aria-label") || el.textContent?.trim() || el.tagName,
    );

    await tabTo(page, lastControl);
    await page.keyboard.press("Tab");
    const afterTabName = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      return el?.getAttribute("aria-label") || el?.textContent?.trim() || el?.tagName || "";
    });
    expect(afterTabName, `Tab from last control "${lastName}" must wrap to "${firstName}"`).toBe(
      firstName,
    );

    await page.keyboard.press("Shift+Tab");
    const afterShiftTabName = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      return el?.getAttribute("aria-label") || el?.textContent?.trim() || el?.tagName || "";
    });
    expect(
      afterShiftTabName,
      `Shift+Tab from first control "${firstName}" must wrap to "${lastName}"`,
    ).toBe(lastName);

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

// Visible focus check on each component's representative `visual` story across all three themes.
const stories = listStories();
const visualStoryByComponent = new Map<string, string>();
for (const story of stories) {
  if (!story.title.includes("/Modern")) continue;
  if (!story.tags.includes("visual")) continue;
  visualStoryByComponent.set(story.title, story.id);
}

const focusTargets: Array<{ title: string; storyId: string }> = [
  ...Array.from(visualStoryByComponent.entries()).map(([title, storyId]) => ({ title, storyId })),
  ...EXTRA_FOCUS_STORIES,
];

test.describe("Keyboard: visible focus on every tab stop (3 themes)", () => {
  for (const theme of THEMES) {
    for (const { title, storyId } of focusTargets) {
      test(`visible focus on ${title} (${storyId}) [${theme.skin}/${theme.scheme}]`, async ({
        page,
      }) => {
        const themeOpts: { theme: Theme } = { theme };
        const checkErrors = await openStory(page, storyId, themeOpts);
        const expected = await countExpectedTabStops(page);

        if (STORIES_WITHOUT_CONTROLS.has(title)) {
          expect(expected, `${title} is listed in STORIES_WITHOUT_CONTROLS but has controls`).toBe(
            0,
          );
          checkErrors();
          return;
        }

        expect(
          expected,
          `${title} has no controls and is not in STORIES_WITHOUT_CONTROLS`,
        ).toBeGreaterThan(0);
        await verifyVisibleFocusStops(
          page,
          `${title} (${storyId}) [${theme.skin}/${theme.scheme}]`,
          expected,
        );

        const layer = OPEN_LAYERS[storyId];
        if (layer && layer.waitRole === "dialog") {
          await openStory(page, storyId, themeOpts);
          const opener = page
            .getByRole(layer.triggerRole ?? "button", { name: layer.triggerName })
            .first();
          await tabTo(page, opener);
          await page.keyboard.press("Enter");
          await waitForFocusMove(page);
          const layerLocator = page.getByRole(layer.waitRole);
          await expect(layerLocator).toBeVisible();
          const layerExpected = await countExpectedTabStops(page, `[role="${layer.waitRole}"]`);
          if (layerExpected > 0) {
            await verifyVisibleFocusStops(
              page,
              `${title} (${storyId}) [${theme.skin}/${theme.scheme}] [open ${layer.waitRole}]`,
              layerExpected,
              `[role="${layer.waitRole}"]`,
            );
          }
        }

        checkErrors();
      });
    }
  }
});

test.describe("Keyboard: date picker extra focus states (3 themes)", () => {
  const checkSingleFocus = async (page: Page, locator: Locator, label: string): Promise<void> => {
    const id = "extra-focus-target";
    await locator.evaluate((el, val) => el.setAttribute("data-focus-target", val), id);
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur?.());
    const unfocused = await snapshotFramesByAttr(page, "data-focus-target", id);
    // Use real keyboard navigation (Tab) so Chromium activates :focus-visible.
    await locator.focus();
    await page.keyboard.press("Tab");
    await page.keyboard.press("Shift+Tab");
    const isFocused = await locator.evaluate((el) => el === document.activeElement);
    if (!isFocused) {
      await locator.evaluate((el) => (el as HTMLElement).focus());
      await page.keyboard.press("Shift");
    }
    const focused = await snapshotFramesByAttr(page, "data-focus-target", id);
    const res = evaluateFocusContrast(unfocused, focused);
    expect(res.visible, `${label} focus contrast too low (best ${res.sign}: ${res.ratio}:1)`).toBe(
      true,
    );
    await locator.evaluate((el) => el.removeAttribute("data-focus-target"));
  };

  for (const theme of THEMES) {
    test(`range day, range endpoint, month view, year view and preset [${theme.skin}/${theme.scheme}]`, async ({
      page,
    }) => {
      const themeOpts: { theme: Theme } = { theme };
      const checkErrors = await openStory(page, "ui-moderndatetimepicker--range-mode", themeOpts);
      const trigger = page.getByRole("button", { name: /Khoảng thời gian/ }).first();
      await tabTo(page, trigger);
      await page.keyboard.press("Enter");
      const dialog = page.getByRole("dialog");
      await expect(dialog).toBeVisible();
      await waitForFocusMove(page);

      // Focus on a range endpoint (first endpoint button inside rangeEndpoints).
      const startEndpoint = dialog.locator('button[class*="rangeEndpoint"]').first();
      await checkSingleFocus(page, startEndpoint, "range endpoint");

      // Focus on a day inside the range (FIXED_RANGE is Dec 1–15 2026; day 8 is in range).
      // The 1px outward ring sits over the neighbouring in-range cells, so measure against them too.
      const inRangeDay = dialog.locator('[class*="dayInRange"]').filter({ hasText: /^8$/ }).first();
      await expect(inRangeDay).toBeVisible();
      {
        const id = "range-day-target";
        await inRangeDay.evaluate((el, val) => el.setAttribute("data-focus-target", val), id);
        await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur?.());
        const unfocused = await snapshotFramesByAttr(page, "data-focus-target", id);
        await inRangeDay.focus();
        await page.keyboard.press("Tab");
        await page.keyboard.press("Shift+Tab");
        const isFocused = await inRangeDay.evaluate((el) => el === document.activeElement);
        if (!isFocused) {
          await inRangeDay.evaluate((el) => (el as HTMLElement).focus());
          await page.keyboard.press("Shift");
        }
        const focused = await snapshotFramesByAttr(page, "data-focus-target", id);
        // Replace parentLayers on frame 0 with the neighbouring in-range cell's ownLayers.
        const prevCell = inRangeDay.locator("xpath=preceding-sibling::*[1]");
        const prevId = "range-prev-cell";
        await prevCell.evaluate((el, val) => el.setAttribute("data-focus-target", val), prevId);
        const prevFrames = await snapshotFramesByAttr(page, "data-focus-target", prevId);
        await prevCell.evaluate((el) => el.removeAttribute("data-focus-target"));
        const adjustedFocused = focused.map((f, idx) =>
          idx === 0 && prevFrames[0] ? { ...f, parentLayers: prevFrames[0].ownLayers } : f,
        );
        const res = evaluateFocusContrast(unfocused, adjustedFocused);
        expect(
          res.visible,
          `day in range (16% tint) vs neighbour cell focus contrast too low (best ${res.sign}: ${res.ratio}:1)`,
        ).toBe(true);
        await inRangeDay.evaluate((el) => el.removeAttribute("data-focus-target"));
      }

      // Switch to month view and check focus on a month cellButton.
      const headerMonthBtn = dialog.locator('[class*="headerButton"]').first();
      await headerMonthBtn.click();
      await waitForFocusMove(page);
      const monthCell = dialog.locator('[class*="cellButton"]').first();
      await expect(monthCell).toBeVisible();
      await checkSingleFocus(page, monthCell, "month view cellButton");

      // Switch to year view (in month view, the single headerButton opens the year view).
      const yearBtn = dialog.locator('button[class*="headerButton"]').first();
      await yearBtn.click();
      await waitForFocusMove(page);
      const yearCell = dialog.locator('[class*="cellButton"]').first();
      await expect(yearCell).toBeVisible();
      await checkSingleFocus(page, yearCell, "year view cellButton");
      const yearInput = dialog.locator('input[class*="yearInput"]').first();
      await expect(yearInput).toBeVisible();
      await checkSingleFocus(page, yearInput, "year view yearInput");

      await page.keyboard.press("Escape");
      checkErrors();

      // Preset button in WithPresets story.
      const checkErrors2 = await openStory(
        page,
        "ui-moderndatetimepicker--with-presets",
        themeOpts,
      );
      const presetTrigger = page.getByRole("button", { name: /Có chọn nhanh mặc định/ }).first();
      await tabTo(page, presetTrigger);
      await page.keyboard.press("Enter");
      const presetDialog = page.getByRole("dialog");
      await expect(presetDialog).toBeVisible();
      await waitForFocusMove(page);
      const presetBtn = presetDialog.locator('[class*="presetButton"]').first();
      await expect(presetBtn).toBeVisible();
      await checkSingleFocus(page, presetBtn, "preset button");
      await page.keyboard.press("Escape");
      checkErrors2();
    });
  }
});

test.describe("ModernAccordion keyboard", () => {
  test("Enter and Space toggle once, Tab visits trigger then actions then content", async ({
    page,
  }) => {
    const checkErrors = await openStory(page, "components-modernaccordion--default");
    const trigger = page.getByRole("button", { name: "Câu 1 · Trắc nghiệm cơ bản" });
    const editBtn = page.getByRole("button", { name: "Sửa câu hỏi" });
    const deleteBtn = page.getByRole("button", { name: "Xoá câu hỏi" });

    await trigger.focus();
    await expect(trigger).toHaveAttribute("aria-expanded", "true");

    await page.keyboard.press("Enter");
    await expect(trigger).toHaveAttribute("aria-expanded", "false");

    await page.keyboard.press("Space");
    await expect(trigger).toHaveAttribute("aria-expanded", "true");

    await page.keyboard.press("Tab");
    await expect(editBtn).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(deleteBtn).toBeFocused();
    await page.keyboard.press("Tab");
    const nextTrigger = page.getByRole("button", { name: "Câu 2 · Đang đóng" });
    await expect(nextTrigger).toBeFocused();
    checkErrors();
  });
});

test.describe("ModernTooltip keyboard", () => {
  test("Tab opens tooltip with visible focus, Escape closes keeping focus, Enter activates button", async ({
    page,
  }) => {
    const checkErrors = await openStory(page, "ui-moderntooltip--default");
    const button = page.getByRole("button", { name: /Bấm \(0\)/ });

    await tabTo(page, button);
    await expect(page.getByRole("tooltip")).toBeVisible();
    await expect(page.getByRole("tooltip")).toContainText("Gợi ý phía trên nút");
    const outline = await button.evaluate((el) => {
      const s = getComputedStyle(el);
      return { style: s.outlineStyle, width: parseFloat(s.outlineWidth) };
    });
    expect(outline.style).not.toBe("none");
    expect(outline.width).toBeGreaterThanOrEqual(2);

    await page.keyboard.press("Escape");
    await expect(page.getByRole("tooltip")).toHaveCount(0);
    await expect(button).toBeFocused();

    await page.keyboard.press("Enter");
    await expect(page.getByRole("button", { name: /Bấm \(1\)/ })).toBeVisible();
    checkErrors();
  });
});

test.describe("ModernToggleGroup keyboard", () => {
  test("single select has one Tab stop and arrows change selection skipping disabled", async ({
    page,
  }) => {
    const checkErrors = await openStory(page, "ui-moderntogglegroup--default");
    const group = page.getByRole("radiogroup", { name: "Cỡ vừa" });
    const week = group.getByRole("radio", { name: "Tuần" });
    const month = group.getByRole("radio", { name: "Tháng" });

    await tabTo(page, week);
    await expect(week).toBeChecked();
    await page.keyboard.press("ArrowRight");
    await expect(month).toBeChecked();
    await expect(month).toBeFocused();

    await page.keyboard.press("Tab");
    const leftGroup = await group.evaluate((el) => !el.contains(document.activeElement));
    expect(leftGroup, "Tab must leave the single-select toggle group").toBe(true);

    const disabledGroup = page.getByRole("radiogroup", { name: "Có mục khoá" });
    const openOpt = disabledGroup.getByRole("radio", { name: "Mở" });
    const endOpt = disabledGroup.getByRole("radio", { name: "Cuối" });
    await openOpt.focus();
    await expect(openOpt).toBeChecked();
    await page.keyboard.press("ArrowRight");
    await expect(endOpt).toBeChecked();
    await expect(endOpt).toBeFocused();
    checkErrors();
  });

  test("multiple select has one Tab stop per option and Space toggles each", async ({ page }) => {
    const checkErrors = await openStory(page, "ui-moderntogglegroup--default");
    const group = page.getByRole("group", { name: "Chọn nhiều" });
    const day = group.getByRole("checkbox", { name: "Ngày" });
    const week = group.getByRole("checkbox", { name: "Tuần" });

    await tabTo(page, day);
    await expect(day).toBeChecked();
    await page.keyboard.press("Space");
    await expect(day).not.toBeChecked();

    await page.keyboard.press("Tab");
    await expect(week).toBeFocused();
    await expect(week).not.toBeChecked();
    await page.keyboard.press("Space");
    await expect(week).toBeChecked();
    checkErrors();
  });
});

test.describe("ModernSlider keyboard", () => {
  test("Home, End, arrows and PageUp change value; disabled slider is skipped on Tab", async ({
    page,
  }) => {
    const checkErrors = await openStory(page, "ui-modernslider--default");
    const slider = page.getByRole("slider", { name: "Cỡ vừa" });
    await tabTo(page, slider);
    await expect(slider).toHaveValue("50");

    await page.keyboard.press("ArrowRight");
    await expect(slider).toHaveValue("51");

    await page.keyboard.press("PageUp");
    expect(Number(await slider.inputValue())).toBeGreaterThan(51);

    await page.keyboard.press("End");
    await expect(slider).toHaveValue("100");

    await page.keyboard.press("Home");
    await expect(slider).toHaveValue("0");

    const stops = await collectTabStops(page);
    expect(stops).not.toContain("Đã khoá");
    checkErrors();
  });
});

test.describe("ModernDrawer keyboard", () => {
  test("Tab cycles close button and links, Enter on close button closes drawer", async ({
    page,
  }) => {
    const checkErrors = await openStory(page, "ui-moderndrawer--default");
    const opener = page.getByRole("button", { name: "Mở menu trái" });
    await tabTo(page, opener);
    await page.keyboard.press("Enter");

    const dialog = page.getByRole("dialog", { name: "Menu chính" });
    await expect(dialog).toBeVisible();

    const closeBtn = dialog.getByRole("button", { name: "Đóng" });
    await page.keyboard.press("Tab");
    await expect(closeBtn).toBeFocused();

    await page.keyboard.press("Tab");
    await expect(dialog.getByRole("link", { name: "Tổng quan" })).toBeFocused();

    await page.keyboard.press("Tab");
    await expect(dialog.getByRole("link", { name: "Bài học" })).toBeFocused();

    await page.keyboard.press("Tab");
    await expect(dialog.getByRole("link", { name: "Cài đặt" })).toBeFocused();

    await page.keyboard.press("Tab");
    await expect(closeBtn).toBeFocused();

    await page.keyboard.press("Enter");
    await expect(dialog).toBeHidden();
    await expect(opener).toBeFocused();
    checkErrors();
  });
});
