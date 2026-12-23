"use client";

import { useEffect, useMemo, useRef, type KeyboardEvent } from "react";
import { isYearDisabled, type DateTimePickerMode, type ModernDateRange } from "./calendar";
import styles from "./CalendarGrid.module.css";
import { moveFocusedYear } from "./navigation";

export interface YearGridProps {
  decadeStart: number;
  viewedYear: number;
  mode: DateTimePickerMode;
  single: Date | null;
  range: ModernDateRange;
  minDateTime?: Date | null;
  maxDateTime?: Date | null;
  onSelectYear: (year: number) => void;
  onPageChange?: (deltaYears: number, fromYear: number) => void;
  autoFocusCell?: boolean;
  onAutoFocused?: () => void;
  onNoEnabledCell?: () => void;
}

export function YearGrid({
  decadeStart,
  viewedYear,
  mode,
  single,
  range,
  minDateTime,
  maxDateTime,
  onSelectYear,
  onPageChange,
  autoFocusCell = false,
  onAutoFocused,
  onNoEnabledCell,
}: YearGridProps) {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const thisYear = new Date().getFullYear();

  const tabStopYear = useMemo(() => {
    if (
      viewedYear >= decadeStart &&
      viewedYear < decadeStart + 20 &&
      !isYearDisabled(viewedYear, minDateTime, maxDateTime)
    ) {
      return viewedYear;
    }
    for (let i = 0; i < 20; i++) {
      const y = decadeStart + i;
      if (!isYearDisabled(y, minDateTime, maxDateTime)) return y;
    }
    return -1;
  }, [decadeStart, viewedYear, minDateTime, maxDateTime]);

  useEffect(() => {
    if (!autoFocusCell) return;
    if (tabStopYear < 0) {
      onNoEnabledCell?.();
      return;
    }
    const idx = tabStopYear - decadeStart;
    if (idx >= 0 && idx < 20) refs.current[idx]?.focus();
    onAutoFocused?.();
  }, [autoFocusCell, tabStopYear, decadeStart, onAutoFocused, onNoEnabledCell]);

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, y: number) => {
    if (event.key === "PageUp") {
      event.preventDefault();
      onPageChange?.(-20, y);
      return;
    }
    if (event.key === "PageDown") {
      event.preventDefault();
      onPageChange?.(20, y);
      return;
    }
    const next = moveFocusedYear(y, event.key, minDateTime, maxDateTime);
    if (next === null) return;
    const idx = next - decadeStart;
    if (idx < 0 || idx >= 20) return;
    event.preventDefault();
    refs.current[idx]?.focus();
  };

  return (
    <div
      role="grid"
      aria-label={`${decadeStart} – ${decadeStart + 19}`}
      className={styles.yearGrid}
    >
      {[0, 4, 8, 12, 16].map((rowStart) => (
        <div key={rowStart} role="row" className={styles.gridRow}>
          {[0, 1, 2, 3].map((col) => {
            const i = rowStart + col;
            const y = decadeStart + i;
            const dis = isYearDisabled(y, minDateTime, maxDateTime);
            const isSelected =
              !dis &&
              (mode === "range"
                ? Boolean(
                    (range[0] && range[0].getFullYear() === y) ||
                    (range[1] && range[1].getFullYear() === y),
                  )
                : Boolean(single && single.getFullYear() === y));
            const isCurrent = !dis && viewedYear === y;
            const isThisYear = thisYear === y;

            const classes = [
              styles.cellButton,
              isSelected ? styles.cellSelected : "",
              !isSelected && isCurrent ? styles.cellCurrent : "",
              !isSelected && isThisYear ? styles.cellToday : "",
            ]
              .filter(Boolean)
              .join(" ");

            return (
              <button
                key={y}
                ref={(el) => {
                  refs.current[i] = el;
                }}
                type="button"
                role="gridcell"
                disabled={dis}
                tabIndex={tabStopYear === y ? 0 : -1}
                aria-selected={isSelected || undefined}
                className={classes}
                onClick={() => onSelectYear(y)}
                onKeyDown={(e) => handleKeyDown(e, y)}
              >
                {y}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}
