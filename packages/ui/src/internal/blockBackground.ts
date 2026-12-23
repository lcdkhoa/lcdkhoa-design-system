const SKIP_TAGS = new Set(["SCRIPT", "STYLE", "LINK", "TEMPLATE"]);
const EXCLUDE_SELECTOR = "[data-radix-aria-hidden-exclude]";
const LOADING_LAYER_SELECTOR = "[data-lcd-loading-layer]";
const inertCounts = new WeakMap<Element, number>();

function shouldSkip(element: Element): boolean {
  if (SKIP_TAGS.has(element.tagName)) return true;
  if (element.matches(LOADING_LAYER_SELECTOR)) return true;
  if (element.matches(EXCLUDE_SELECTOR)) return true;
  if (element.querySelector(EXCLUDE_SELECTOR) !== null) return true;
  return false;
}

/**
 * Makes everything outside `layer` inert and suppresses non-shortcut keydowns
 * so dialogs underneath cannot be operated or closed with Escape.
 * Returns an undo callback that safely handles overlapping layers.
 */
export function blockBackground(layer: HTMLElement): () => void {
  const modified: Element[] = [];
  let current: Element | null = layer;

  while (current && current !== document.body && current.parentElement) {
    const parent: HTMLElement = current.parentElement;
    for (const sibling of parent.children) {
      if (sibling === current) continue;
      if (shouldSkip(sibling)) continue;

      const count = inertCounts.get(sibling) ?? 0;
      if (count === 0) {
        if (sibling.hasAttribute("inert")) continue;
        sibling.setAttribute("inert", "");
      }
      inertCounts.set(sibling, count + 1);
      modified.push(sibling);
    }
    current = parent;
  }

  const handleKeyDown = (event: KeyboardEvent) => {
    const target = event.target;
    if (target instanceof Element && target.closest(EXCLUDE_SELECTOR) !== null) {
      return;
    }
    // Radix listens on document in capture phase; window capture runs before it.
    event.stopImmediatePropagation();
    const isModifier = event.ctrlKey || event.metaKey || event.altKey;
    const isFunctionKey = /^F\d+$/.test(event.key);
    if (!isModifier && event.key !== "Tab" && !isFunctionKey) {
      event.preventDefault();
    }
  };

  window.addEventListener("keydown", handleKeyDown, true);

  return () => {
    window.removeEventListener("keydown", handleKeyDown, true);
    for (const element of modified) {
      const count = (inertCounts.get(element) ?? 1) - 1;
      if (count <= 0) {
        inertCounts.delete(element);
        element.removeAttribute("inert");
      } else {
        inertCounts.set(element, count);
      }
    }
  };
}
