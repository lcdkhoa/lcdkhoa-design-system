const SKIP_TAGS = new Set(["SCRIPT", "STYLE", "LINK", "TEMPLATE"]);
export const EXCLUDE_SELECTOR = "[data-radix-aria-hidden-exclude]";
export const LOADING_LAYER_SELECTOR = "[data-lcd-loading-layer]";
const inertCounts = new WeakMap<Element, number>();

function isExcluded(element: Element): boolean {
  return (
    SKIP_TAGS.has(element.tagName) ||
    element.matches(LOADING_LAYER_SELECTOR) ||
    element.matches(EXCLUDE_SELECTOR)
  );
}

function containsExcluded(element: Element): boolean {
  return (
    element.querySelector(EXCLUDE_SELECTOR) !== null ||
    element.querySelector(LOADING_LAYER_SELECTOR) !== null
  );
}

function markInertRecursive(element: Element, modified: Element[]): void {
  if (isExcluded(element)) return;
  if (containsExcluded(element)) {
    for (const child of element.children) {
      markInertRecursive(child, modified);
    }
    return;
  }

  const count = inertCounts.get(element) ?? 0;
  if (count === 0) {
    if (element.hasAttribute("inert")) return;
    element.setAttribute("inert", "");
  }
  inertCounts.set(element, count + 1);
  modified.push(element);
}

/**
 * Makes everything outside `layer` inert and suppresses non-shortcut keydowns
 * so dialogs underneath cannot be operated or closed with Escape.
 * Descends into siblings that contain excluded elements (toasts or other
 * loading layers) so the rest of the subtree is still blocked.
 * Returns an undo callback that safely handles overlapping layers.
 */
export function blockBackground(layer: HTMLElement): () => void {
  const modified: Element[] = [];
  let current: Element | null = layer;

  while (current && current !== document.body && current.parentElement) {
    const parent: HTMLElement = current.parentElement;
    for (const sibling of parent.children) {
      if (sibling === current) continue;
      markInertRecursive(sibling, modified);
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
