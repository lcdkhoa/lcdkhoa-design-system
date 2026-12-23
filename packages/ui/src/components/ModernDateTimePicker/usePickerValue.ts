"use client";

import { useEffect, useState, type RefObject } from "react";
import { normalizeDate, normalizeRange, type ModernDateRange } from "./calendar";

export interface UsePickerValueOptions {
  isRange: boolean;
  value: Date | null | ModernDateRange | undefined;
  defaultValue: Date | null | ModernDateRange | undefined;
  onChange: unknown;
  triggerRef: RefObject<HTMLButtonElement | null>;
}

export function usePickerValue({
  isRange,
  value,
  defaultValue,
  onChange,
  triggerRef,
}: UsePickerValueOptions) {
  const isControlled = value !== undefined;
  const [internalSingle, setInternalSingle] = useState<Date | null>(() =>
    !isRange ? normalizeDate(defaultValue as Date | null | undefined) : null,
  );
  const [internalRange, setInternalRange] = useState<ModernDateRange>(() =>
    isRange ? normalizeRange(defaultValue as ModernDateRange | undefined) : [null, null],
  );

  const single = isRange
    ? null
    : isControlled
      ? normalizeDate(value as Date | null | undefined)
      : internalSingle;
  const range: ModernDateRange = isRange
    ? isControlled
      ? normalizeRange(value as ModernDateRange | undefined)
      : internalRange
    : [null, null];

  // Restore uncontrolled value on native <form> reset.
  useEffect(() => {
    if (isControlled) return;
    const form = triggerRef.current?.form;
    if (!form) return;
    const handleReset = () => {
      if (isRange) {
        setInternalRange(normalizeRange(defaultValue as ModernDateRange | undefined));
      } else {
        setInternalSingle(normalizeDate(defaultValue as Date | null | undefined));
      }
    };
    form.addEventListener("reset", handleReset);
    return () => {
      form.removeEventListener("reset", handleReset);
    };
  }, [isControlled, isRange, defaultValue, triggerRef]);

  const commitSingle = (next: Date | null) => {
    if (isRange) return;
    if (!isControlled) setInternalSingle(next);
    (onChange as ((value: Date | null) => void) | undefined)?.(next);
  };

  const commitRange = (next: ModernDateRange) => {
    if (!isRange) return;
    if (!isControlled) setInternalRange(next);
    (onChange as ((value: ModernDateRange) => void) | undefined)?.(next);
  };

  return { single, range, commitSingle, commitRange };
}
