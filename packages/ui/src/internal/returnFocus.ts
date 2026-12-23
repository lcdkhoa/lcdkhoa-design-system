"use client";

export const MODAL_LAYER_SELECTOR = "[data-lcd-modal], [data-lcd-loading-layer]";

const layerChains = new WeakMap<Element, HTMLElement[]>();

function dedupe(elements: HTMLElement[]): HTMLElement[] {
  const seen = new Set<HTMLElement>();
  const result: HTMLElement[] = [];
  for (const el of elements) {
    if (seen.has(el)) continue;
    seen.add(el);
    result.push(el);
  }
  return result;
}

function findAriaControlsTrigger(el: HTMLElement): HTMLElement | null {
  if (typeof document === "undefined") return null;
  const host = el.closest('[role="dialog"], [role="menu"]');
  const hostId = host?.getAttribute("id");
  if (!hostId) return null;
  const candidates = document.querySelectorAll<HTMLElement>("[aria-controls]");
  for (const candidate of candidates) {
    if (candidate.getAttribute("aria-controls") === hostId) {
      return candidate;
    }
  }
  return null;
}

/**
 * Captures the ordered chain of elements that should receive focus when this
 * layer closes: current active element, its aria-controls trigger fallback
 * (e.g. popover/menu opener), then the enclosing layer's own return chain.
 */
export function captureReturnChain(): HTMLElement[] {
  if (typeof document === "undefined") return [];
  const active = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  if (!active || active === document.body) return [];

  const chain: HTMLElement[] = [active];
  const fallback = findAriaControlsTrigger(active);
  if (fallback) {
    chain.push(fallback);
  }

  const enclosingLayer = active.closest(MODAL_LAYER_SELECTOR);
  if (enclosingLayer) {
    const parentChain = layerChains.get(enclosingLayer);
    if (parentChain) {
      chain.push(...parentChain);
    }
  }

  return dedupe(chain);
}

export function registerReturnChain(layer: Element, chain: HTMLElement[]): void {
  layerChains.set(layer, dedupe(chain));
}

export function getReturnChain(layer: Element): HTMLElement[] {
  return layerChains.get(layer) ?? [];
}

export function appendReturnChain(layer: Element, chain: HTMLElement[]): void {
  const existing = layerChains.get(layer) ?? [];
  layerChains.set(layer, dedupe([...existing, ...chain]));
}

function isFocusableCandidate(el: HTMLElement): boolean {
  if (!el.isConnected || el === document.body) return false;
  if (el.matches(":disabled")) return false;
  if (el.closest('[aria-hidden="true"], [inert]') !== null) return false;
  return true;
}

/**
 * Restores focus to the first still-connected, enabled, non-inert element in
 * the chain, or falls back to the topmost open `[data-lcd-modal]`.
 */
export function restoreFocus(chain: HTMLElement[]): void {
  if (typeof document === "undefined") return;
  for (const candidate of chain) {
    if (isFocusableCandidate(candidate)) {
      candidate.focus({ preventScroll: true });
      return;
    }
  }
  const modals = document.querySelectorAll<HTMLElement>("[data-lcd-modal]");
  const topModal = modals[modals.length - 1];
  if (topModal && isFocusableCandidate(topModal)) {
    topModal.focus({ preventScroll: true });
  }
}
