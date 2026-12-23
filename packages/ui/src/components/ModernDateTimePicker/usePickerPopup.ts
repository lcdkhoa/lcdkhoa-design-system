"use client";

import { isSameMonth } from "date-fns/isSameMonth";
import { startOfMonth } from "date-fns/startOfMonth";
import { useEffect, useRef, useState, type RefObject } from "react";
import type { ModernLocale } from "../../provider/messages";
import {
  formatLocalized,
  isDayDisabled,
  isYearDisabled,
  MAX_YEAR,
  MIN_YEAR,
  type DateTimePickerMode,
  type ModernDateRange,
} from "./calendar";
import { clampDayToBounds } from "./navigation";

export function initialFocusDate(
  mode: DateTimePickerMode,
  single: Date | null,
  range: ModernDateRange,
  viewedMonth: Date,
  min?: Date | null,
  max?: Date | null,
): Date {
  const candidate = mode === "range" ? range[0] : single;
  if (candidate && isSameMonth(candidate, viewedMonth) && !isDayDisabled(candidate, min, max)) {
    return candidate;
  }
  const today = new Date();
  if (isSameMonth(today, viewedMonth) && !isDayDisabled(today, min, max)) {
    return today;
  }
  return startOfMonth(viewedMonth);
}

export interface UsePickerPopupOptions {
  mode: DateTimePickerMode;
  locale: ModernLocale;
  open: boolean;
  single: Date | null;
  range: ModernDateRange;
  minDateTime?: Date | null;
  maxDateTime?: Date | null;
  prevArrowRef: RefObject<HTMLButtonElement | null>;
  nextArrowRef: RefObject<HTMLButtonElement | null>;
  yearInputRef: RefObject<HTMLInputElement | null>;
}

export function usePickerPopup({
  mode,
  locale,
  open,
  single,
  range,
  minDateTime,
  maxDateTime,
  prevArrowRef,
  nextArrowRef,
  yearInputRef,
}: UsePickerPopupOptions) {
  const [calView, setCalView] = useState<"day" | "month" | "year">("day");
  const [view, setView] = useState<Date>(() => startOfMonth(single ?? range[0] ?? new Date()));
  const [focusedDate, setFocusedDate] = useState<Date>(() => single ?? range[0] ?? new Date());
  const [yearDraft, setYearDraft] = useState("");
  const [activeEnd, setActiveEnd] = useState<0 | 1>(0);
  const [isNarrow, setIsNarrow] = useState(false);
  const [focusViewPending, setFocusViewPending] = useState(false);
  const [focusYearCell, setFocusYearCell] = useState(false);
  const [monthAnnouncement, setMonthAnnouncement] = useState("");
  const lastArrowRef = useRef<"prev" | "next" | null>(null);
  const lastAnnouncedRef = useRef("");

  // Read breakpoint only while popup is open (never during SSR).
  useEffect(() => {
    if (!open || typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const mq = window.matchMedia("(max-width: 599.95px)");
    const sync = () => setIsNarrow(mq.matches);
    sync();
    mq.addEventListener?.("change", sync);
    return () => mq.removeEventListener?.("change", sync);
  }, [open]);

  // Announce visible month changes once via aria-live polite.
  useEffect(() => {
    if (!open || mode === "time" || calView !== "day") return;
    const text = formatLocalized(view, "LLLL yyyy", locale);
    if (text !== lastAnnouncedRef.current) {
      lastAnnouncedRef.current = text;
      setMonthAnnouncement(text);
    }
  }, [open, mode, calView, view, locale]);

  const decadeStart = Math.floor(view.getFullYear() / 20) * 20;
  const minBoundYear = minDateTime ? Math.max(MIN_YEAR, minDateTime.getFullYear()) : MIN_YEAR;
  const maxBoundYear = maxDateTime ? Math.min(MAX_YEAR, maxDateTime.getFullYear()) : MAX_YEAR;
  const prevDisabled =
    calView === "month"
      ? isYearDisabled(view.getFullYear() - 1, minDateTime, maxDateTime)
      : calView === "year"
        ? decadeStart - 1 < minBoundYear
        : false;
  const nextDisabled =
    calView === "month"
      ? isYearDisabled(view.getFullYear() + 1, minDateTime, maxDateTime)
      : calView === "year"
        ? decadeStart + 20 > maxBoundYear
        : false;

  // Move focus to opposite arrow when clicking a nav arrow disables it.
  useEffect(() => {
    if (!open || !lastArrowRef.current) return;
    const which = lastArrowRef.current;
    lastArrowRef.current = null;
    if (which === "prev" && prevDisabled && !nextDisabled) {
      nextArrowRef.current?.focus();
    } else if (which === "next" && nextDisabled && !prevDisabled) {
      prevArrowRef.current?.focus();
    }
  }, [prevDisabled, nextDisabled, open, view, prevArrowRef, nextArrowRef]);

  // Focus year input on desktop when entering year view (skip on coarse pointers or year-grid PageUp/Down).
  useEffect(() => {
    if (!open || !focusViewPending || calView !== "year" || focusYearCell) return;
    const isCoarse =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(pointer: coarse)").matches;
    if (!isCoarse && yearInputRef.current) {
      yearInputRef.current.focus();
      yearInputRef.current.select();
      setFocusViewPending(false);
    }
  }, [open, focusViewPending, calView, focusYearCell, yearInputRef]);

  const resetOnOpen = () => {
    const rawCandidate = mode === "range" ? range[0] : single;
    const clampedBase = clampDayToBounds(rawCandidate ?? new Date(), minDateTime, maxDateTime);
    const baseMonth = startOfMonth(clampedBase);
    setView(baseMonth);
    setCalView("day");
    setYearDraft("");
    setActiveEnd(0);
    setFocusedDate(initialFocusDate(mode, single, range, baseMonth, minDateTime, maxDateTime));
    setFocusYearCell(false);
    setFocusViewPending(true);
    lastAnnouncedRef.current = "";
  };

  return {
    calView,
    setCalView,
    view,
    setView,
    focusedDate,
    setFocusedDate,
    yearDraft,
    setYearDraft,
    activeEnd,
    setActiveEnd,
    isNarrow,
    focusViewPending,
    setFocusViewPending,
    focusYearCell,
    setFocusYearCell,
    monthAnnouncement,
    lastArrowRef,
    decadeStart,
    prevDisabled,
    nextDisabled,
    resetOnOpen,
  };
}
