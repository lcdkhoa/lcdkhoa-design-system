"use client";

import { useEffect, type RefObject } from "react";

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function syncTabStop(element: HTMLElement) {
  const overflows = element.scrollHeight > element.clientHeight + 1;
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
export function useScrollableTabStop(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    syncTabStop(element);
  });

  useEffect(() => {
    const element = ref.current;
    if (!element || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      syncTabStop(element);
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
    };
  }, [ref]);
}
