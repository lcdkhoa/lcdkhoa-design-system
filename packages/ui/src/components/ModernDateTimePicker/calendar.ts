import { addDays } from "date-fns/addDays";
import { addMonths } from "date-fns/addMonths";
import { addYears } from "date-fns/addYears";
import { endOfMonth } from "date-fns/endOfMonth";
import { endOfWeek } from "date-fns/endOfWeek";
import { format } from "date-fns/format";
import { isAfter } from "date-fns/isAfter";
import { isBefore } from "date-fns/isBefore";
import { isSameDay } from "date-fns/isSameDay";
import { isSameMonth } from "date-fns/isSameMonth";
import { isToday } from "date-fns/isToday";
import { lastDayOfMonth } from "date-fns/lastDayOfMonth";
import { startOfDay } from "date-fns/startOfDay";
import { startOfMonth } from "date-fns/startOfMonth";
import { startOfWeek } from "date-fns/startOfWeek";
import { enUS } from "date-fns/locale/en-US";
import { vi as viLocale } from "date-fns/locale/vi";
import type { ModernLocale } from "../../provider/messages";

export type DateTimePickerMode = "datetime" | "date" | "time" | "range";
export type ModernDateRange = [Date | null, Date | null];

export const MIN_YEAR = 1900;
export const MAX_YEAR = 2100;
export const WEEK_STARTS_ON = 1 as const;

function getDateFnsLocale(locale: ModernLocale) {
  return locale === "vi" ? viLocale : enUS;
}

export function formatLocalized(date: Date, pattern: string, locale: ModernLocale): string {
  return format(date, pattern, { locale: getDateFnsLocale(locale) });
}

export function isValidDate(value: unknown): value is Date {
  return value instanceof Date && !Number.isNaN(value.getTime());
}

export function normalizeDate(value: Date | null | undefined): Date | null {
  return isValidDate(value) ? value : null;
}

export function normalizeRange(value: ModernDateRange | null | undefined): ModernDateRange {
  if (!Array.isArray(value)) return [null, null];
  return [normalizeDate(value[0]), normalizeDate(value[1])];
}

export function clampYear(year: number): number {
  return Math.max(MIN_YEAR, Math.min(MAX_YEAR, year));
}

export function timeOfDayMinutes(date: Date): number {
  return date.getHours() * 60 + date.getMinutes();
}

export function clampDateTime(date: Date, min?: Date | null, max?: Date | null): Date {
  const minD = normalizeDate(min);
  const maxD = normalizeDate(max);
  let t = date.getTime();
  if (minD && t < minD.getTime()) t = minD.getTime();
  if (maxD && t > maxD.getTime()) t = maxD.getTime();
  return new Date(t);
}

export function clampTimeOfDay(date: Date, min?: Date | null, max?: Date | null): Date {
  const minD = normalizeDate(min);
  const maxD = normalizeDate(max);
  const next = new Date(date.getTime());
  const cur = timeOfDayMinutes(next);
  if (minD) {
    const minM = timeOfDayMinutes(minD);
    if (cur < minM) {
      next.setHours(minD.getHours(), minD.getMinutes(), 0, 0);
      return next;
    }
  }
  if (maxD) {
    const maxM = timeOfDayMinutes(maxD);
    if (cur > maxM) {
      next.setHours(maxD.getHours(), maxD.getMinutes(), 0, 0);
      return next;
    }
  }
  return next;
}

export function isDayDisabled(day: Date, min?: Date | null, max?: Date | null): boolean {
  const minD = normalizeDate(min);
  const maxD = normalizeDate(max);
  const d = startOfDay(day);
  if (day.getFullYear() < MIN_YEAR || day.getFullYear() > MAX_YEAR) return true;
  if (minD && isBefore(d, startOfDay(minD))) return true;
  if (maxD && isAfter(d, startOfDay(maxD))) return true;
  return false;
}

export function isMonthDisabled(
  year: number,
  month: number,
  min?: Date | null,
  max?: Date | null,
): boolean {
  if (year < MIN_YEAR || year > MAX_YEAR) return true;
  const minD = normalizeDate(min);
  const maxD = normalizeDate(max);
  if (minD && isBefore(endOfMonth(new Date(year, month, 1)), startOfDay(minD))) return true;
  if (maxD && isAfter(startOfMonth(new Date(year, month, 1)), startOfDay(maxD))) return true;
  return false;
}

export function isYearDisabled(year: number, min?: Date | null, max?: Date | null): boolean {
  if (year < MIN_YEAR || year > MAX_YEAR) return true;
  const minD = normalizeDate(min);
  const maxD = normalizeDate(max);
  if (minD && year < minD.getFullYear()) return true;
  if (maxD && year > maxD.getFullYear()) return true;
  return false;
}

export function isPresetDisabled(
  date: Date,
  mode: DateTimePickerMode,
  min?: Date | null,
  max?: Date | null,
): boolean {
  if (!isValidDate(date)) return true;
  if (mode === "date" || mode === "range") {
    return isDayDisabled(date, min, max);
  }
  if (mode === "time") {
    const minD = normalizeDate(min);
    const maxD = normalizeDate(max);
    const m = timeOfDayMinutes(date);
    if (minD && m < timeOfDayMinutes(minD)) return true;
    if (maxD && m > timeOfDayMinutes(maxD)) return true;
    return false;
  }
  const minD = normalizeDate(min);
  const maxD = normalizeDate(max);
  if (minD && date.getTime() < minD.getTime()) return true;
  if (maxD && date.getTime() > maxD.getTime()) return true;
  return false;
}

export function isRangePresetDisabled(
  range: [Date, Date | null],
  min?: Date | null,
  max?: Date | null,
): boolean {
  if (isDayDisabled(range[0], min, max)) return true;
  if (range[1] !== null && isDayDisabled(range[1], min, max)) return true;
  return false;
}

export function monthDays(monthDate: Date): Date[] {
  const start = startOfWeek(startOfMonth(monthDate), { weekStartsOn: WEEK_STARTS_ON });
  return Array.from({ length: 42 }, (_, i) => addDays(start, i));
}

export function getWeekdayHeaders(locale: ModernLocale): Array<{ short: string; full: string }> {
  const dfLocale = getDateFnsLocale(locale);
  const base = startOfWeek(new Date(2026, 0, 5), { weekStartsOn: WEEK_STARTS_ON });
  return Array.from({ length: 7 }, (_, i) => {
    const d = addDays(base, i);
    return {
      short: format(d, "EEEEEE", { locale: dfLocale }),
      full: format(d, "EEEE", { locale: dfLocale }),
    };
  });
}

export interface DayCellState {
  selected: boolean;
  inRange: boolean;
  isStart: boolean;
  isEnd: boolean;
  dim: boolean;
  today: boolean;
}

export function dayState(
  day: Date,
  month: Date,
  mode: DateTimePickerMode,
  single: Date | null,
  range: ModernDateRange,
): DayCellState {
  const [rs, re] = range;
  const isStart = mode === "range" && Boolean(rs && isSameDay(day, rs));
  const isEnd = mode === "range" && Boolean(re && isSameDay(day, re));
  const selected = mode === "range" ? isStart || isEnd : Boolean(single && isSameDay(day, single));
  const inRange =
    mode === "range" &&
    Boolean(
      rs &&
      re &&
      isAfter(startOfDay(day), startOfDay(rs)) &&
      isBefore(startOfDay(day), startOfDay(re)),
    );
  return {
    selected,
    inRange,
    isStart,
    isEnd,
    dim: !isSameMonth(day, month),
    today: isToday(day),
  };
}

export function formatHiddenValue(date: Date | null, mode: "date" | "datetime" | "time"): string {
  if (!isValidDate(date)) return "";
  if (mode === "date") return format(date, "yyyy-MM-dd");
  if (mode === "time") return format(date, "HH:mm");
  return format(date, "yyyy-MM-dd'T'HH:mm");
}

export function formatDisplayText(
  mode: DateTimePickerMode,
  single: Date | null,
  range: ModernDateRange,
  locale: ModernLocale,
): string {
  const dfLocale = getDateFnsLocale(locale);
  if (mode === "range") {
    const [s, e] = range;
    if (!s && !e) return "";
    return `${s ? format(s, "dd/MM/yyyy", { locale: dfLocale }) : "…"} ~ ${
      e ? format(e, "dd/MM/yyyy", { locale: dfLocale }) : "…"
    }`;
  }
  if (!single) return "";
  const pattern = mode === "date" ? "dd/MM/yyyy" : mode === "time" ? "HH:mm" : "dd/MM/yyyy HH:mm";
  return format(single, pattern, { locale: dfLocale });
}

export type DefaultPresetId = "now" | "todayEnd" | "tomorrow9" | "plus3" | "plus7" | "endOfMonth";

export interface InternalDefaultPreset {
  id: DefaultPresetId;
  get: () => Date;
}

export const DEFAULT_PRESETS: InternalDefaultPreset[] = [
  { id: "now", get: () => new Date() },
  {
    id: "todayEnd",
    get: () => {
      const d = new Date();
      d.setHours(23, 59, 0, 0);
      return d;
    },
  },
  {
    id: "tomorrow9",
    get: () => {
      const d = addDays(new Date(), 1);
      d.setHours(9, 0, 0, 0);
      return d;
    },
  },
  { id: "plus3", get: () => addDays(new Date(), 3) },
  { id: "plus7", get: () => addDays(new Date(), 7) },
  {
    id: "endOfMonth",
    get: () => {
      const d = lastDayOfMonth(new Date());
      d.setHours(23, 59, 0, 0);
      return d;
    },
  },
];

export function filterDefaultPresetsForMode(mode: DateTimePickerMode): InternalDefaultPreset[] {
  if (mode === "date") {
    return DEFAULT_PRESETS.filter(
      (p) => p.id !== "now" && p.id !== "todayEnd" && p.id !== "tomorrow9",
    );
  }
  return DEFAULT_PRESETS;
}

export function clampDayToBounds(day: Date, min?: Date | null, max?: Date | null): Date {
  let d = startOfDay(day);
  if (d.getFullYear() < MIN_YEAR) d = new Date(MIN_YEAR, 0, 1);
  if (d.getFullYear() > MAX_YEAR) d = new Date(MAX_YEAR, 11, 31);
  const minD = normalizeDate(min);
  const maxD = normalizeDate(max);
  if (minD && isBefore(d, startOfDay(minD))) d = startOfDay(minD);
  if (maxD && isAfter(d, startOfDay(maxD))) d = startOfDay(maxD);
  return d;
}

export function moveFocusedDay(
  current: Date,
  key: string,
  shiftKey: boolean,
  min?: Date | null,
  max?: Date | null,
): Date | null {
  let next: Date | null = null;
  switch (key) {
    case "ArrowLeft":
      next = addDays(current, -1);
      break;
    case "ArrowRight":
      next = addDays(current, 1);
      break;
    case "ArrowUp":
      next = addDays(current, -7);
      break;
    case "ArrowDown":
      next = addDays(current, 7);
      break;
    case "Home":
      next = startOfWeek(current, { weekStartsOn: WEEK_STARTS_ON });
      break;
    case "End":
      next = endOfWeek(current, { weekStartsOn: WEEK_STARTS_ON });
      break;
    case "PageUp":
      next = shiftKey ? addYears(current, -1) : addMonths(current, -1);
      break;
    case "PageDown":
      next = shiftKey ? addYears(current, 1) : addMonths(current, 1);
      break;
    default:
      return null;
  }
  return clampDayToBounds(next, min, max);
}

export function moveFocusedMonth(
  year: number,
  month: number,
  key: string,
  min?: Date | null,
  max?: Date | null,
): { year: number; month: number } | null {
  let nextMonth = month;
  let nextYear = year;
  switch (key) {
    case "ArrowLeft":
      nextMonth -= 1;
      break;
    case "ArrowRight":
      nextMonth += 1;
      break;
    case "ArrowUp":
      nextMonth -= 3;
      break;
    case "ArrowDown":
      nextMonth += 3;
      break;
    case "Home":
      nextMonth = 0;
      break;
    case "End":
      nextMonth = 11;
      break;
    default:
      return null;
  }
  const d = new Date(nextYear, nextMonth, 1);
  nextYear = clampYear(d.getFullYear());
  nextMonth = d.getMonth();
  if (isMonthDisabled(nextYear, nextMonth, min, max)) {
    return null;
  }
  return { year: nextYear, month: nextMonth };
}

export function moveFocusedYear(
  year: number,
  key: string,
  min?: Date | null,
  max?: Date | null,
): number | null {
  let next = year;
  switch (key) {
    case "ArrowLeft":
      next -= 1;
      break;
    case "ArrowRight":
      next += 1;
      break;
    case "ArrowUp":
      next -= 4;
      break;
    case "ArrowDown":
      next += 4;
      break;
    case "Home":
      next = Math.floor(year / 20) * 20;
      break;
    case "End":
      next = Math.floor(year / 20) * 20 + 19;
      break;
    default:
      return null;
  }
  next = clampYear(next);
  if (isYearDisabled(next, min, max)) return null;
  return next;
}
