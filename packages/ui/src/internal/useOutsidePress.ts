"use client";

import { useEffect, useRef, type PointerEvent as ReactPointerEvent, type RefObject } from "react";
import { EXCLUDE_SELECTOR } from "./blockBackground";

const INTERACTION_EVENTS = [
  "pointerup",
  "mousedown",
  "mouseup",
  "touchstart",
  "touchend",
  "click",
] as const;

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
 * Mirrors Radix's remaining rules: ignore excluded regions (toasts), close
 * immediately on non-left buttons, ignore presses whose interaction events were
 * stopped before reaching document, and reset after a stopped click.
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
    const intercepted = new Map<string, boolean>();
    let resetTimer: number | null = null;

    const clearResetTimer = () => {
      if (resetTimer !== null) {
        window.clearTimeout(resetTimer);
        resetTimer = null;
      }
    };

    const reset = () => {
      pressed = false;
      intercepted.clear();
      clearResetTimer();
    };

    const onWindowPointerDownCapture = () => {
      reset();
      // Read before a nested Radix layer (menu, select, dialog) closes and clears pointer-events.
      covered = contentRef.current?.style.pointerEvents === "none";
    };

    const onInteractionCapture = (event: Event) => {
      if (!pressed) return;
      intercepted.set(event.type, true);
      if (event.type === "click") {
        clearResetTimer();
        // Reset if the page stops the click before it bubbles to document.
        resetTimer = window.setTimeout(reset, 0);
      }
    };

    const onInteractionBubble = (event: Event) => {
      if (!pressed) return;
      intercepted.set(event.type, false);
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
      if (target instanceof Element && target.closest(EXCLUDE_SELECTOR) !== null) {
        return;
      }
      if (event.button !== 0) {
        onOutsidePressRef.current();
        return;
      }
      pressed = true;
    };

    const onDocumentClick = () => {
      if (!pressed) return;
      const wasIntercepted = Array.from(intercepted.values()).some(Boolean);
      reset();
      if (!wasIntercepted) {
        onOutsidePressRef.current();
      }
    };

    const onDocumentPointerCancelCapture = () => {
      reset();
    };

    // Defer listener attachment by one tick so the press opening the popover is ignored.
    const timer = window.setTimeout(() => {
      window.addEventListener("pointerdown", onWindowPointerDownCapture, true);
      document.addEventListener("pointerdown", onDocumentPointerDown);
      for (const type of INTERACTION_EVENTS) {
        document.addEventListener(type, onInteractionCapture, true);
        document.addEventListener(type, onInteractionBubble);
      }
      document.addEventListener("click", onDocumentClick);
      document.addEventListener("pointercancel", onDocumentPointerCancelCapture, true);
    }, 0);

    return () => {
      window.clearTimeout(timer);
      clearResetTimer();
      window.removeEventListener("pointerdown", onWindowPointerDownCapture, true);
      document.removeEventListener("pointerdown", onDocumentPointerDown);
      document.removeEventListener("click", onDocumentClick);
      document.removeEventListener("pointercancel", onDocumentPointerCancelCapture, true);
      for (const type of INTERACTION_EVENTS) {
        document.removeEventListener(type, onInteractionCapture, true);
        document.removeEventListener(type, onInteractionBubble);
      }
      lastInsideEventRef.current = null;
    };
  }, [open, contentRef, triggerRef]);

  return (event: ReactPointerEvent) => {
    lastInsideEventRef.current = event.nativeEvent;
  };
}
