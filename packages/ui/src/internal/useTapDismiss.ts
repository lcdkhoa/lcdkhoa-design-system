"use client";

import { useCallback, useEffect, useRef } from "react";

interface PointerDownOutsideEvent {
  preventDefault(): void;
  detail: { originalEvent: PointerEvent };
}

/**
 * Prevents touch/pen outside taps from dismissing a modal Radix layer on `pointerdown`.
 * While `body` keeps `pointer-events: none`, the tap's `click` targets `<html>`,
 * so nothing under the finger is pressed. A `pointercancel` (scroll) keeps it open.
 * Only for Radix layers that dismiss on `pointerdown` (Menu, Select), not Popover,
 * which already waits for the click.
 */
export function useTapDismiss(close: () => void): (event: PointerDownOutsideEvent) => void {
  const closeRef = useRef(close);
  useEffect(() => {
    closeRef.current = close;
  }, [close]);

  const cleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      cleanupRef.current?.();
      cleanupRef.current = null;
    };
  }, []);

  return useCallback((event: PointerDownOutsideEvent) => {
    if (event.detail.originalEvent.pointerType === "mouse") return;
    event.preventDefault();

    cleanupRef.current?.();

    const removeListeners = () => {
      document.removeEventListener("click", handleClick, true);
      document.removeEventListener("pointercancel", handleCancel, true);
      document.removeEventListener("pointerdown", handleCancel, true);
      document.removeEventListener("keydown", handleCancel, true);
      cleanupRef.current = null;
    };

    const handleClick = () => {
      removeListeners();
      closeRef.current();
    };

    const handleCancel = () => {
      removeListeners();
    };

    cleanupRef.current = removeListeners;
    document.addEventListener("click", handleClick, true);
    document.addEventListener("pointercancel", handleCancel, true);
    document.addEventListener("pointerdown", handleCancel, true);
    document.addEventListener("keydown", handleCancel, true);
  }, []);
}
