"use client";

import { addMonths } from "date-fns/addMonths";
import { isSameMonth } from "date-fns/isSameMonth";
import { startOfMonth } from "date-fns/startOfMonth";
import type { RefObject } from "react";
import type { ModernLocale } from "../../provider/messages";
import { clampYear, type DateTimePickerMode, type ModernDateRange } from "./calendar";
import { DayGrid, MonthGrid, YearGrid } from "./CalendarGrid";
import gridStyles from "./CalendarGrid.module.css";
import { CalendarHeader } from "./CalendarHeader";
import type { ModernDateTimePickerMessages } from "./messages";
import styles from "./ModernDateTimePicker.module.css";
import { RangeEndpoints } from "./RangeEndpoints";
import { initialFocusDate, type usePickerPopup } from "./usePickerPopup";

export interface CalendarPanelProps {
  mode: DateTimePickerMode;
  isRange: boolean;
  showDual: boolean;
  locale: ModernLocale;
  messages: ModernDateTimePickerMessages;
  single: Date | null;
  range: ModernDateRange;
  minDateTime?: Date | null;
  maxDateTime?: Date | null;
  popup: ReturnType<typeof usePickerPopup>;
  yearInputRef: RefObject<HTMLInputElement | null>;
  prevArrowRef: RefObject<HTMLButtonElement | null>;
  nextArrowRef: RefObject<HTMLButtonElement | null>;
  onPickDay: (day: Date) => void;
  onYearInput: (raw: string) => void;
}

export function CalendarPanel({
  mode,
  isRange,
  showDual,
  locale,
  messages,
  single,
  range,
  minDateTime,
  maxDateTime,
  popup,
  yearInputRef,
  prevArrowRef,
  nextArrowRef,
  onPickDay,
  onYearInput,
}: CalendarPanelProps) {
  const rightMonth = addMonths(popup.view, 1);

  const shiftYear = (
    delta: number,
    keepYearCellFocus = false,
    anchorYear?: number,
    anchorMonth?: number,
  ) => {
    const ny = clampYear((anchorYear ?? popup.view.getFullYear()) + delta);
    const nm = anchorMonth ?? popup.view.getMonth();
    popup.setView(new Date(ny, nm, 1));
    if (popup.calView === "year") {
      popup.setYearDraft(String(ny));
      popup.setFocusYearCell(keepYearCellFocus);
    }
    popup.setFocusViewPending(true);
  };

  const stepPrev = () => {
    popup.lastArrowRef.current = "prev";
    if (popup.calView === "day") popup.setView(addMonths(popup.view, -1));
    else if (popup.calView === "month") shiftYear(-1);
    else shiftYear(-20, false);
  };

  const stepNext = () => {
    popup.lastArrowRef.current = "next";
    if (popup.calView === "day") popup.setView(addMonths(popup.view, 1));
    else if (popup.calView === "month") shiftYear(1);
    else shiftYear(20, false);
  };

  const ensureVisible = (next: Date) => {
    if (!showDual || (!isSameMonth(next, popup.view) && !isSameMonth(next, rightMonth))) {
      popup.setView(startOfMonth(next));
    }
    popup.setFocusViewPending(true);
  };

  const autoFocusYearCell =
    popup.focusViewPending &&
    (popup.focusYearCell ||
      (typeof window !== "undefined" && Boolean(window.matchMedia?.("(pointer: coarse)").matches)));

  return (
    <div className={isRange ? styles.rangeSection : styles.calendarColumn}>
      {isRange ? (
        <RangeEndpoints
          range={range}
          activeEnd={popup.activeEnd}
          locale={locale}
          messages={messages}
          onSelectEnd={popup.setActiveEnd}
        />
      ) : null}

      <CalendarHeader
        calView={popup.calView}
        view={popup.view}
        decadeStart={popup.decadeStart}
        isRange={isRange}
        showDual={showDual}
        locale={locale}
        messages={messages}
        yearDraft={popup.yearDraft}
        prevDisabled={popup.prevDisabled}
        nextDisabled={popup.nextDisabled}
        yearInputRef={yearInputRef}
        prevArrowRef={prevArrowRef}
        nextArrowRef={nextArrowRef}
        onYearInput={onYearInput}
        onOpenMonthView={() => {
          popup.setCalView("month");
          popup.setFocusViewPending(true);
        }}
        onOpenYearView={() => {
          popup.setYearDraft(String(popup.view.getFullYear()));
          popup.setCalView("year");
          popup.setFocusYearCell(false);
          popup.setFocusViewPending(true);
        }}
        onStepPrev={stepPrev}
        onStepNext={stepNext}
        onPrevYear={() => popup.setView(addMonths(popup.view, -12))}
        onNextYear={() => popup.setView(addMonths(popup.view, 12))}
      />

      <div className={styles.gridsRow}>
        <div
          className={[
            gridStyles.gridWrap,
            popup.calView !== "day" && showDual ? gridStyles.gridWrapWide : "",
          ]
            .filter(Boolean)
            .join(" ")}
        >
          {popup.calView === "day" ? (
            <DayGrid
              month={popup.view}
              mode={mode}
              locale={locale}
              messages={messages}
              single={single}
              range={range}
              minDateTime={minDateTime}
              maxDateTime={maxDateTime}
              focusedDate={popup.focusedDate}
              onFocusDate={popup.setFocusedDate}
              onPickDay={onPickDay}
              isActiveGrid={!showDual || isSameMonth(popup.focusedDate, popup.view)}
              onEnsureVisible={ensureVisible}
              autoFocusCell={popup.focusViewPending}
              onAutoFocused={() => popup.setFocusViewPending(false)}
            />
          ) : popup.calView === "month" ? (
            <MonthGrid
              year={popup.view.getFullYear()}
              viewedMonth={popup.view.getMonth()}
              mode={mode}
              locale={locale}
              messages={messages}
              single={single}
              range={range}
              minDateTime={minDateTime}
              maxDateTime={maxDateTime}
              onSelectMonth={(m) => {
                const next = new Date(popup.view.getFullYear(), m, 1);
                popup.setView(next);
                popup.setFocusedDate(
                  initialFocusDate(mode, single, range, next, minDateTime, maxDateTime),
                );
                popup.setCalView("day");
                popup.setFocusViewPending(true);
              }}
              onPageChange={(delta, fromMonth) => shiftYear(delta, false, undefined, fromMonth)}
              autoFocusCell={popup.focusViewPending}
              onAutoFocused={() => popup.setFocusViewPending(false)}
            />
          ) : (
            <YearGrid
              decadeStart={popup.decadeStart}
              viewedYear={popup.view.getFullYear()}
              mode={mode}
              single={single}
              range={range}
              minDateTime={minDateTime}
              maxDateTime={maxDateTime}
              onSelectYear={(y) => {
                popup.setView(new Date(y, popup.view.getMonth(), 1));
                popup.setCalView("month");
                popup.setYearDraft("");
                popup.setFocusYearCell(false);
                popup.setFocusViewPending(true);
              }}
              onPageChange={(delta, fromYear) => shiftYear(delta, true, fromYear)}
              autoFocusCell={autoFocusYearCell}
              onAutoFocused={() => popup.setFocusViewPending(false)}
            />
          )}
        </div>

        {showDual ? (
          <>
            <div className={styles.gridDivider} aria-hidden="true" />
            <div className={gridStyles.gridWrap}>
              <DayGrid
                month={rightMonth}
                mode={mode}
                locale={locale}
                messages={messages}
                single={single}
                range={range}
                minDateTime={minDateTime}
                maxDateTime={maxDateTime}
                focusedDate={popup.focusedDate}
                onFocusDate={popup.setFocusedDate}
                onPickDay={onPickDay}
                isActiveGrid={isSameMonth(popup.focusedDate, rightMonth)}
                onEnsureVisible={ensureVisible}
                autoFocusCell={popup.focusViewPending}
                onAutoFocused={() => popup.setFocusViewPending(false)}
              />
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
