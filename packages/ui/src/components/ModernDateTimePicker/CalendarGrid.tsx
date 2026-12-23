"use client";

import { format } from "date-fns/format";
import { isSameMonth } from "date-fns/isSameMonth";
import { useEffect, useMemo, useRef, type KeyboardEvent } from "react";
import srOnlyStyles from "../../internal/srOnly.module.css";
import type { ModernLocale } from "../../provider/messages";
import {
  dayState,
  formatLocalized,
  getWeekdayHeaders,
  isDayDisabled,
  isMonthDisabled,
  monthDays,
  moveFocusedDay,
  moveFocusedMonth,
  type DateTimePickerMode,
  type ModernDateRange,
} from "./calendar";
import styles from "./CalendarGrid.module.css";
import type { ModernDateTimePickerMessages } from "./messages";

export interface CalendarGridProps {
  month: Date;
  mode: DateTimePickerMode;
  locale: ModernLocale;
  messages: ModernDateTimePickerMessages;
  single: Date | null;
  range: ModernDateRange;
  minDateTime?: Date | null;
  maxDateTime?: Date | null;
  focusedDate: Date;
  onFocusDate: (next: Date) => void;
  onPickDay: (day: Date) => void;
  isActiveGrid?: boolean;
  onEnsureVisible?: (next: Date) => void;
  autoFocusCell?: boolean;
  onAutoFocused?: () => void;
  onNoEnabledCell?: () => void;
}

export function DayGrid({
  month,
  mode,
  locale,
  messages,
  single,
  range,
  minDateTime,
  maxDateTime,
  focusedDate,
  onFocusDate,
  onPickDay,
  isActiveGrid = true,
  onEnsureVisible,
  autoFocusCell = false,
  onAutoFocused,
  onNoEnabledCell,
}: CalendarGridProps) {
  const weekdays = useMemo(() => getWeekdayHeaders(locale), [locale]);
  const days = useMemo(() => monthDays(month), [month]);
  const cellRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const gridName = formatLocalized(month, "LLLL yyyy", locale);

  const weeks = useMemo(() => {
    const out: Date[][] = [];
    for (let i = 0; i < days.length; i += 7) {
      out.push(days.slice(i, i + 7));
    }
    return out;
  }, [days]);

  // Prefer this month's own enabled cells; fall back to enabled dimmed overflow copies if none exist.
  const activeKeyInfo = useMemo(() => {
    if (!isActiveGrid) return null;
    if (isSameMonth(focusedDate, month) && !isDayDisabled(focusedDate, minDateTime, maxDateTime)) {
      return { key: format(focusedDate, "yyyy-MM-dd"), allowDim: false };
    }
    const firstOwn = days.find(
      (d) => isSameMonth(d, month) && !isDayDisabled(d, minDateTime, maxDateTime),
    );
    if (firstOwn) return { key: format(firstOwn, "yyyy-MM-dd"), allowDim: false };
    const focusedKey = format(focusedDate, "yyyy-MM-dd");
    const enabledDimmedFocused = days.find(
      (d) => format(d, "yyyy-MM-dd") === focusedKey && !isDayDisabled(d, minDateTime, maxDateTime),
    );
    if (enabledDimmedFocused) return { key: focusedKey, allowDim: true };
    const firstAny = days.find((d) => !isDayDisabled(d, minDateTime, maxDateTime));
    return firstAny ? { key: format(firstAny, "yyyy-MM-dd"), allowDim: true } : null;
  }, [isActiveGrid, focusedDate, month, days, minDateTime, maxDateTime]);

  useEffect(() => {
    if (!autoFocusCell || !isActiveGrid) return;
    if (!activeKeyInfo) {
      onNoEnabledCell?.();
      return;
    }
    const el = cellRefs.current.get(activeKeyInfo.key);
    if (el) {
      el.focus();
      onAutoFocused?.();
    }
  }, [autoFocusCell, isActiveGrid, activeKeyInfo, onAutoFocused, onNoEnabledCell]);

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, day: Date) => {
    const next = moveFocusedDay(day, event.key, event.shiftKey, minDateTime, maxDateTime);
    if (!next) return;
    event.preventDefault();
    onFocusDate(next);
    if (!isSameMonth(next, month)) {
      onEnsureVisible?.(next);
    } else {
      cellRefs.current.get(format(next, "yyyy-MM-dd"))?.focus();
    }
  };

  return (
    <div role="grid" aria-label={gridName} className={styles.dayGrid}>
      <div role="row" className={styles.dowRow}>
        {weekdays.map((wd) => (
          <div key={wd.full} role="columnheader" className={styles.dowCell}>
            <span aria-hidden="true">{wd.short}</span>
            <span className={srOnlyStyles.srOnly}>{wd.full}</span>
          </div>
        ))}
      </div>
      {weeks.map((week, wIdx) => (
        <div key={wIdx} role="row" className={styles.weekRow}>
          {week.map((day) => {
            const key = format(day, "yyyy-MM-dd");
            const s = dayState(day, month, mode, single, range);
            const dis = isDayDisabled(day, minDateTime, maxDateTime);
            const isTabStop = Boolean(
              activeKeyInfo && activeKeyInfo.key === key && (activeKeyInfo.allowDim || !s.dim),
            );

            const parts = [formatLocalized(day, "PPPP", locale)];
            if (s.today) parts.push(messages.todayState);
            if (s.isStart) parts.push(messages.rangeStart);
            if (s.isEnd) parts.push(messages.rangeEnd);
            if (s.inRange) parts.push(messages.inRange);
            if (s.selected && mode !== "range") parts.push(messages.selectedState);

            const cellClasses = [
              styles.dayCell,
              s.dim ? styles.dayDim : "",
              s.today && !s.selected ? styles.dayToday : "",
              s.inRange ? styles.dayInRange : "",
              s.isStart ? styles.dayRangeStart : "",
              s.isEnd ? styles.dayRangeEnd : "",
              s.selected ? styles.daySelected : "",
            ]
              .filter(Boolean)
              .join(" ");

            return (
              <button
                key={key}
                ref={(el) => {
                  if (el && (!s.dim || isTabStop)) {
                    cellRefs.current.set(key, el);
                  } else {
                    cellRefs.current.delete(key);
                  }
                }}
                type="button"
                role="gridcell"
                disabled={dis}
                tabIndex={isTabStop ? 0 : -1}
                aria-label={parts.join(", ")}
                aria-selected={s.selected || undefined}
                aria-current={s.today ? "date" : undefined}
                data-day={key}
                data-dim={s.dim ? "true" : undefined}
                data-selected={s.selected ? "true" : undefined}
                data-in-range={s.inRange ? "true" : undefined}
                className={cellClasses}
                onClick={() => {
                  onFocusDate(day);
                  onPickDay(day);
                }}
                onKeyDown={(e) => handleKeyDown(e, day)}
              >
                {day.getDate()}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}

export interface MonthGridProps {
  year: number;
  viewedMonth: number;
  mode: DateTimePickerMode;
  locale: ModernLocale;
  messages: ModernDateTimePickerMessages;
  single: Date | null;
  range: ModernDateRange;
  minDateTime?: Date | null;
  maxDateTime?: Date | null;
  onSelectMonth: (month: number) => void;
  onPageChange?: (deltaYears: number, fromMonth: number) => void;
  autoFocusCell?: boolean;
  onAutoFocused?: () => void;
  onNoEnabledCell?: () => void;
}

export function MonthGrid({
  year,
  viewedMonth,
  mode,
  locale,
  messages,
  single,
  range,
  minDateTime,
  maxDateTime,
  onSelectMonth,
  onPageChange,
  autoFocusCell = false,
  onAutoFocused,
  onNoEnabledCell,
}: MonthGridProps) {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);

  const tabStopMonth = useMemo(() => {
    if (!isMonthDisabled(year, viewedMonth, minDateTime, maxDateTime)) return viewedMonth;
    for (let m = 0; m < 12; m++) {
      if (!isMonthDisabled(year, m, minDateTime, maxDateTime)) return m;
    }
    return -1;
  }, [year, viewedMonth, minDateTime, maxDateTime]);

  useEffect(() => {
    if (!autoFocusCell) return;
    if (tabStopMonth < 0) {
      onNoEnabledCell?.();
      return;
    }
    refs.current[tabStopMonth]?.focus();
    onAutoFocused?.();
  }, [autoFocusCell, tabStopMonth, year, onAutoFocused, onNoEnabledCell]);

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, m: number) => {
    if (event.key === "PageUp") {
      event.preventDefault();
      onPageChange?.(-1, m);
      return;
    }
    if (event.key === "PageDown") {
      event.preventDefault();
      onPageChange?.(1, m);
      return;
    }
    const next = moveFocusedMonth(year, m, event.key, minDateTime, maxDateTime);
    if (!next || next.year !== year) return;
    event.preventDefault();
    refs.current[next.month]?.focus();
  };

  return (
    <div role="grid" aria-label={String(year)} className={styles.monthGrid}>
      {[0, 3, 6, 9].map((rowStart) => (
        <div key={rowStart} role="row" className={styles.gridRow}>
          {[0, 1, 2].map((col) => {
            const m = rowStart + col;
            const d = new Date(year, m, 1);
            const dis = isMonthDisabled(year, m, minDateTime, maxDateTime);
            const isSelected =
              !dis &&
              (mode === "range"
                ? Boolean(
                    (range[0] && range[0].getFullYear() === year && range[0].getMonth() === m) ||
                    (range[1] && range[1].getFullYear() === year && range[1].getMonth() === m),
                  )
                : Boolean(single && single.getFullYear() === year && single.getMonth() === m));
            const isCurrent = !dis && viewedMonth === m;
            const label = messages.monthLabel
              .replace("{n}", String(m + 1))
              .replace("{name}", formatLocalized(d, "LLL", locale));

            const classes = [
              styles.cellButton,
              isSelected ? styles.cellSelected : "",
              !isSelected && isCurrent ? styles.cellCurrent : "",
            ]
              .filter(Boolean)
              .join(" ");

            return (
              <button
                key={m}
                ref={(el) => {
                  refs.current[m] = el;
                }}
                type="button"
                role="gridcell"
                disabled={dis}
                tabIndex={tabStopMonth === m ? 0 : -1}
                aria-selected={isSelected || undefined}
                className={classes}
                onClick={() => onSelectMonth(m)}
                onKeyDown={(e) => handleKeyDown(e, m)}
              >
                {label}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}

export { YearGrid, type YearGridProps } from "./YearGrid";
