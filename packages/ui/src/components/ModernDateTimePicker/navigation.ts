import { addDays } from "date-fns/addDays";
import { addMonths } from "date-fns/addMonths";
import { addYears } from "date-fns/addYears";
import { endOfWeek } from "date-fns/endOfWeek";
import { isAfter } from "date-fns/isAfter";
import { isBefore } from "date-fns/isBefore";
import { isSameMonth } from "date-fns/isSameMonth";
import { startOfDay } from "date-fns/startOfDay";
import { startOfWeek } from "date-fns/startOfWeek";
import {
  clampYear,
  isDayDisabled,
  isMonthDisabled,
  isYearDisabled,
  MAX_YEAR,
  MIN_YEAR,
  monthDays,
  normalizeDate,
  WEEK_STARTS_ON,
} from "./calendar";

export function pickActiveGrid(
  leftMonth: Date,
  rightMonth: Date,
  focusedDate: Date,
  min?: Date | null,
  max?: Date | null,
): "left" | "right" {
  // 1. Grid whose own month holds focusedDate, if that day is enabled.
  if (!isDayDisabled(focusedDate, min, max)) {
    if (isSameMonth(focusedDate, leftMonth)) return "left";
    if (isSameMonth(focusedDate, rightMonth)) return "right";
  }
  const leftDays = monthDays(leftMonth);
  const rightDays = monthDays(rightMonth);
  // 2. Left if it has an enabled day of its own month.
  if (leftDays.some((d) => isSameMonth(d, leftMonth) && !isDayDisabled(d, min, max))) return "left";
  // 3. Right if it has an enabled day of its own month.
  if (rightDays.some((d) => isSameMonth(d, rightMonth) && !isDayDisabled(d, min, max))) {
    return "right";
  }
  // 4. Left if it has any enabled cell, dimmed days included.
  if (leftDays.some((d) => !isDayDisabled(d, min, max))) return "left";
  // 5. Right if it has any enabled cell, dimmed days included.
  if (rightDays.some((d) => !isDayDisabled(d, min, max))) return "right";
  // 6. Left.
  return "left";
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
