"use client";

import { format } from "date-fns/format";
import { isSameMonth } from "date-fns/isSameMonth";
import { useEffect, useMemo, useRef, type KeyboardEvent } from "react";
import type { ModernLocale } from "../../provider/messages";
import {
  dayState,
  formatLocalized,
  getWeekdayHeaders,
  isDayDisabled,
  isMonthDisabled,
  isYearDisabled,
  monthDays,
  moveFocusedDay,
  moveFocusedMonth,
  moveFocusedYear,
  type DateTimePickerMode,
  type ModernDateRange,
} from "./calendar";
import type { ModernDateTimePickerMessages } from "./messages";
import styles from "./ModernDateTimePicker.module.css";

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
  /** Whether this grid owns the single tab stop (used in dual-month range mode). */
  isActiveGrid?: boolean;
  /** Request parent to shift the visible month so `next` is visible. */
  onEnsureVisible?: (next: Date) => void;
  /** True when focus should be moved onto the roving cell on mount/change. */
  autoFocusCell?: boolean;
  onAutoFocused?: () => void;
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
}: CalendarGridProps) {
  const weekdays = useMemo(() => getWeekdayHeaders(locale), [locale]);
  const days = useMemo(() => monthDays(month), [month]);
  const cellRefs = useRef<Map<string, HTMLButtonElement>>(new Map());

  const weeks = useMemo(() => {
    const out: Date[][] = [];
    for (let i = 0; i < days.length; i += 7) {
      out.push(days.slice(i, i + 7));
    }
    return out;
  }, [days]);

  // Only match the roving tab stop inside this month's own cells (never dimmed overflow copies).
  const activeKey = useMemo(() => {
    if (!isActiveGrid) return null;
    if (isSameMonth(focusedDate, month) && !isDayDisabled(focusedDate, minDateTime, maxDateTime)) {
      return format(focusedDate, "yyyy-MM-dd");
    }
    const firstEnabled = days.find(
      (d) => isSameMonth(d, month) && !isDayDisabled(d, minDateTime, maxDateTime),
    );
    return firstEnabled ? format(firstEnabled, "yyyy-MM-dd") : null;
  }, [isActiveGrid, focusedDate, month, days, minDateTime, maxDateTime]);

  useEffect(() => {
    if (!autoFocusCell || !activeKey) return;
    const el = cellRefs.current.get(activeKey);
    if (el) {
      el.focus();
      onAutoFocused?.();
    }
  }, [autoFocusCell, activeKey, onAutoFocused]);

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, day: Date) => {
    const next = moveFocusedDay(day, event.key, event.shiftKey, minDateTime, maxDateTime);
    if (!next) return;
    event.preventDefault();
    onFocusDate(next);
    if (!isSameMonth(next, month)) {
      onEnsureVisible?.(next);
    } else {
      const nextKey = format(next, "yyyy-MM-dd");
      cellRefs.current.get(nextKey)?.focus();
    }
  };

  return (
    <div role="grid" className={styles.dayGrid}>
      <div role="row" className={styles.dowRow}>
        {weekdays.map((wd) => (
          <div key={wd.full} role="columnheader" aria-label={wd.full} className={styles.dowCell}>
            <span aria-hidden="true">{wd.short}</span>
          </div>
        ))}
      </div>
      {weeks.map((week, wIdx) => (
        <div key={wIdx} role="row" className={styles.weekRow}>
          {week.map((day) => {
            const key = format(day, "yyyy-MM-dd");
            const s = dayState(day, month, mode, single, range);
            const dis = isDayDisabled(day, minDateTime, maxDateTime);
            const isTabStop = !s.dim && activeKey === key;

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
              <div key={key} role="gridcell" className={styles.gridCell}>
                <button
                  ref={(el) => {
                    if (el && !s.dim) {
                      cellRefs.current.set(key, el);
                    } else {
                      cellRefs.current.delete(key);
                    }
                  }}
                  type="button"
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
              </div>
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
  autoFocusCell?: boolean;
  onAutoFocused?: () => void;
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
  autoFocusCell = false,
  onAutoFocused,
}: MonthGridProps) {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);

  const tabStopMonth = useMemo(() => {
    if (!isMonthDisabled(year, viewedMonth, minDateTime, maxDateTime)) return viewedMonth;
    for (let m = 0; m < 12; m++) {
      if (!isMonthDisabled(year, m, minDateTime, maxDateTime)) return m;
    }
    return viewedMonth;
  }, [year, viewedMonth, minDateTime, maxDateTime]);

  useEffect(() => {
    if (!autoFocusCell) return;
    refs.current[tabStopMonth]?.focus();
    onAutoFocused?.();
  }, [autoFocusCell, tabStopMonth, onAutoFocused]);

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, m: number) => {
    const next = moveFocusedMonth(year, m, event.key, minDateTime, maxDateTime);
    if (!next || next.year !== year) return;
    event.preventDefault();
    refs.current[next.month]?.focus();
  };

  return (
    <div role="grid" className={styles.monthGrid}>
      {Array.from({ length: 12 }, (_, m) => {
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
  );
}

export interface YearGridProps {
  decadeStart: number;
  viewedYear: number;
  mode: DateTimePickerMode;
  single: Date | null;
  range: ModernDateRange;
  minDateTime?: Date | null;
  maxDateTime?: Date | null;
  onSelectYear: (year: number) => void;
  autoFocusCell?: boolean;
  onAutoFocused?: () => void;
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
  autoFocusCell = false,
  onAutoFocused,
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
    return viewedYear;
  }, [decadeStart, viewedYear, minDateTime, maxDateTime]);

  useEffect(() => {
    if (!autoFocusCell) return;
    const idx = tabStopYear - decadeStart;
    if (idx >= 0 && idx < 20) {
      refs.current[idx]?.focus();
    }
    onAutoFocused?.();
  }, [autoFocusCell, tabStopYear, decadeStart, onAutoFocused]);

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, y: number) => {
    const next = moveFocusedYear(y, event.key, minDateTime, maxDateTime);
    if (next === null) return;
    const idx = next - decadeStart;
    if (idx < 0 || idx >= 20) return;
    event.preventDefault();
    refs.current[idx]?.focus();
  };

  return (
    <div role="grid" className={styles.yearGrid}>
      {Array.from({ length: 20 }, (_, i) => {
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
  );
}
