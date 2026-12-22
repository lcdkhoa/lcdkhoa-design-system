"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export function useTemporaryFlag(durationMs = 2000): [boolean, () => void] {
  const [active, setActive] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, []);

  const trigger = useCallback(() => {
    if (!mountedRef.current) return;
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
    }
    setActive(true);
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      if (mountedRef.current) {
        setActive(false);
      }
    }, durationMs);
  }, [durationMs]);

  return [active, trigger];
}
