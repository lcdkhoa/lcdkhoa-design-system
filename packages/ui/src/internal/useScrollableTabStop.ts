"use client";

import { useEffect, type RefObject } from "react";

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export interface ScrollableTabStopOptions {
  axis?: "y" | "x" | "both";
}

function syncTabStop(element: HTMLElement, axis: "y" | "x" | "both") {
  const overflowsY = element.scrollHeight > element.clientHeight + 1;
  const overflowsX = element.scrollWidth > element.clientWidth + 1;
  const overflows =
    axis === "x" ? overflowsX : axis === "both" ? overflowsX || overflowsY : overflowsY;
  const hasFocusable = element.querySelector(FOCUSABLE_SELECTOR) !== null;
  if (overflows && !hasFocusable) {
    if (element.getAttribute("tabindex") !== "0") {
      element.setAttribute("tabindex", "0");
    }
  } else if (element.hasAttribute("tabindex")) {
    element.removeAttribute("tabindex");
  }
}

/**
 * Makes a scrollable region keyboard-focusable when it overflows and contains
 * no focusable descendants, so keyboard users can still scroll it.
 */
export function useScrollableTabStop(
  ref: RefObject<HTMLElement | null>,
  options?: ScrollableTabStopOptions,
) {
  const axis = options?.axis ?? "y";

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    syncTabStop(element, axis);
  });

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const resizeObserver =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(() => {
            syncTabStop(element, axis);
          });
    resizeObserver?.observe(element);

    // Content can grow inside a fixed-height body without resizing the element itself.
    // Do not observe attributes because syncTabStop writes `tabindex`.
    const mutationObserver =
      typeof MutationObserver === "undefined"
        ? null
        : new MutationObserver(() => {
            syncTabStop(element, axis);
          });
    mutationObserver?.observe(element, {
      childList: true,
      subtree: true,
      characterData: true,
    });

    return () => {
      resizeObserver?.disconnect();
      mutationObserver?.disconnect();
    };
  }, [ref, axis]);
}
