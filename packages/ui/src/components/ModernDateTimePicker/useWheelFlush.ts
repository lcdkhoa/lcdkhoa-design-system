import { useCallback, useEffect, useRef, useState } from "react";
import type { TimeWheelHandle } from "./TimeWheel";

export interface UseWheelFlushOptions {
  h12: number;
  minutes: number;
  pm: number;
  onCommit: (nextH24: number, nextMin: number) => void;
}

/**
 * Owns ONE shared 110 ms settle timer across hour, minute and AM/PM wheels.
 * Flushes all pending wheel positions together in a single commit and bumps
 * `alignTick` so every wheel snaps to its authoritative index in useLayoutEffect.
 */
export function useWheelFlush({ h12, minutes, pm, onCommit }: UseWheelFlushOptions) {
  const hourWheelRef = useRef<TimeWheelHandle | null>(null);
  const minWheelRef = useRef<TimeWheelHandle | null>(null);
  const ampmWheelRef = useRef<TimeWheelHandle | null>(null);
  const scrollTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const flushRef = useRef<() => void>(() => {});
  const [alignTick, setAlignTick] = useState(0);

  const clearScrollTimer = useCallback(() => {
    if (scrollTimerRef.current !== null) {
      clearTimeout(scrollTimerRef.current);
      scrollTimerRef.current = null;
    }
  }, []);

  const dropPending = useCallback(() => {
    clearScrollTimer();
    hourWheelRef.current?.takePending();
    minWheelRef.current?.takePending();
    ampmWheelRef.current?.takePending();
  }, [clearScrollTimer]);

  const discardAndAlign = useCallback(() => {
    dropPending();
    setAlignTick((n) => n + 1);
  }, [dropPending]);

  const flushWheels = () => {
    clearScrollTimer();
    const hIdx = hourWheelRef.current?.takePending() ?? null;
    const mIdx = minWheelRef.current?.takePending() ?? null;
    const apIdx = ampmWheelRef.current?.takePending() ?? null;
    setAlignTick((n) => n + 1);
    if (hIdx === null && mIdx === null && apIdx === null) return;
    const nextPm = apIdx ?? pm;
    const nextH12 = hIdx !== null ? hIdx + 1 : h12;
    onCommit((nextH12 % 12) + nextPm * 12, mIdx ?? minutes);
  };
  flushRef.current = flushWheels;

  const scheduleWheelFlush = () => {
    clearScrollTimer();
    scrollTimerRef.current = setTimeout(() => {
      scrollTimerRef.current = null;
      flushRef.current();
    }, 110);
  };

  useEffect(() => clearScrollTimer, [clearScrollTimer]);

  return {
    hourWheelRef,
    minWheelRef,
    ampmWheelRef,
    alignTick,
    dropPending,
    discardAndAlign,
    flushWheels,
    scheduleWheelFlush,
  };
}
