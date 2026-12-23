"use client";

import { useCallback, useEffect, useRef, type RefObject } from "react";

/**
 * Auto-hide countdown that pauses while the toast is paused (hover, focus,
 * window blur) OR while `document.hidden` is true, resuming with remaining time.
 */
export function useAutoHide(
  duration: number | null,
  onExpire: () => void,
  pausedRef: RefObject<boolean>,
  viewportRef: RefObject<HTMLElement | null>,
): { pause: () => void; resume: () => void } {
  const onExpireRef = useRef(onExpire);
  useEffect(() => {
    onExpireRef.current = onExpire;
  }, [onExpire]);

  const remainingRef = useRef<number>(duration ?? 0);
  const startedAtRef = useRef<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const stopCountdown = useCallback(() => {
    if (startedAtRef.current !== null) {
      const elapsed = Date.now() - startedAtRef.current;
      remainingRef.current = Math.max(0, remainingRef.current - elapsed);
      startedAtRef.current = null;
    }
    clearTimer();
  }, [clearTimer]);

  const startCountdown = useCallback(() => {
    if (duration === null || !Number.isFinite(duration)) return;
    if (pausedRef.current || (typeof document !== "undefined" && document.hidden)) return;
    if (timerRef.current !== null) return;

    startedAtRef.current = Date.now();
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      startedAtRef.current = null;
      remainingRef.current = 0;
      onExpireRef.current();
    }, remainingRef.current);
  }, [duration, pausedRef]);

  useEffect(() => {
    // Keep paused while the viewport is hovered or holds keyboard focus (e.g.
    // when only `duration` changes); after a message-key remount focus on the
    // old toast is gone so it resets.
    const viewport = viewportRef.current;
    const isHovered = viewport?.matches(":hover") ?? false;
    const hasFocus = viewport?.contains(document.activeElement) ?? false;
    if (pausedRef.current && !isHovered && !hasFocus) {
      pausedRef.current = false;
    }

    if (duration === null || !Number.isFinite(duration)) {
      stopCountdown();
      return;
    }

    remainingRef.current = duration;
    startedAtRef.current = null;
    clearTimer();
    startCountdown();

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopCountdown();
      } else {
        startCountdown();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      clearTimer();
      startedAtRef.current = null;
    };
  }, [duration, clearTimer, startCountdown, stopCountdown, pausedRef, viewportRef]);

  const pause = useCallback(() => {
    pausedRef.current = true;
    stopCountdown();
  }, [pausedRef, stopCountdown]);

  const resume = useCallback(() => {
    pausedRef.current = false;
    startCountdown();
  }, [pausedRef, startCountdown]);

  return { pause, resume };
}
