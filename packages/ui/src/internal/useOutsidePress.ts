"use client";

import { useEffect, useRef, type PointerEvent as ReactPointerEvent, type RefObject } from "react";

export interface UseOutsidePressOptions {
  open: boolean;
  contentRef: RefObject<HTMLElement | null>;
  triggerRef: RefObject<HTMLElement | null>;
  onOutsidePress: () => void;
}

/**
 * Tracks outside presses for PopoverShell by comparing the exact native
 * pointerdown event instead of a boolean "inside" flag. Radix's DismissableLayer
 * can leave its flag stuck after a nested menu/select closes during pointerdown,
 * causing the next outside press to be swallowed.
 *
 * Returns a handler for the popover content's `onPointerDownCapture`.
 */
export function useOutsidePress({
  open,
  contentRef,
  triggerRef,
  onOutsidePress,
}: UseOutsidePressOptions): (event: ReactPointerEvent) => void {
  const onOutsidePressRef = useRef(onOutsidePress);
  onOutsidePressRef.current = onOutsidePress;
  const lastInsideEventRef = useRef<PointerEvent | null>(null);

  useEffect(() => {
    if (!open) return;

    let pressed = false;
    let covered = false;

    const onWindowPointerDownCapture = () => {
      pressed = false;
      // Read before a nested Radix layer (menu, select, dialog) closes and clears pointer-events.
      covered = contentRef.current?.style.pointerEvents === "none";
    };

    const onDocumentPointerDown = (event: PointerEvent) => {
      if (covered) return;
      if (event === lastInsideEventRef.current) {
        lastInsideEventRef.current = null;
        return;
      }
      const target = event.target;
      if (target instanceof Node && triggerRef.current?.contains(target)) {
        return;
      }
      if (event.pointerType === "mouse" && event.button !== 0) {
        onOutsidePressRef.current();
        return;
      }
      pressed = true;
    };

    const onDocumentClick = () => {
      if (!pressed) return;
      pressed = false;
      onOutsidePressRef.current();
    };

    const onDocumentPointerCancelCapture = () => {
      pressed = false;
    };

    // Defer listener attachment by one tick so the press opening the popover is ignored.
    const timer = window.setTimeout(() => {
      window.addEventListener("pointerdown", onWindowPointerDownCapture, true);
      document.addEventListener("pointerdown", onDocumentPointerDown);
      document.addEventListener("click", onDocumentClick);
      document.addEventListener("pointercancel", onDocumentPointerCancelCapture, true);
    }, 0);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pointerdown", onWindowPointerDownCapture, true);
      document.removeEventListener("pointerdown", onDocumentPointerDown);
      document.removeEventListener("click", onDocumentClick);
      document.removeEventListener("pointercancel", onDocumentPointerCancelCapture, true);
      lastInsideEventRef.current = null;
    };
  }, [open, contentRef, triggerRef]);

  return (event: ReactPointerEvent) => {
    lastInsideEventRef.current = event.nativeEvent;
  };
}
