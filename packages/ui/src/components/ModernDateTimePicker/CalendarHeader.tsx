"use client";

import { addMonths } from "date-fns/addMonths";
import type { RefObject } from "react";
import ChevronDoubleIcon from "../../icons/ChevronDoubleIcon";
import ChevronIcon from "../../icons/ChevronIcon";
import type { ModernLocale } from "../../provider/messages";
import { ModernIconButton } from "../ModernIconButton";
import { formatLocalized } from "./calendar";
import type { ModernDateTimePickerMessages } from "./messages";
import styles from "./ModernDateTimePicker.module.css";

export interface CalendarHeaderProps {
  calView: "day" | "month" | "year";
  view: Date;
  decadeStart: number;
  isRange: boolean;
  showDual: boolean;
  locale: ModernLocale;
  messages: ModernDateTimePickerMessages;
  yearDraft: string;
  prevDisabled: boolean;
  nextDisabled: boolean;
  yearInputRef: RefObject<HTMLInputElement | null>;
  prevArrowRef: RefObject<HTMLButtonElement | null>;
  nextArrowRef: RefObject<HTMLButtonElement | null>;
  headerRef?: RefObject<HTMLDivElement | null>;
  onYearInput: (raw: string) => void;
  onOpenMonthView: () => void;
  onOpenYearView: () => void;
  onStepPrev: () => void;
  onStepNext: () => void;
  onPrevYear: () => void;
  onNextYear: () => void;
}

export function CalendarHeader({
  calView,
  view,
  decadeStart,
  isRange,
  showDual,
  locale,
  messages,
  yearDraft,
  prevDisabled,
  nextDisabled,
  yearInputRef,
  prevArrowRef,
  nextArrowRef,
  headerRef,
  onYearInput,
  onOpenMonthView,
  onOpenYearView,
  onStepPrev,
  onStepNext,
  onPrevYear,
  onNextYear,
}: CalendarHeaderProps) {
  const monthLabel = messages.monthLabel
    .replace("{n}", String(view.getMonth() + 1))
    .replace("{name}", formatLocalized(view, "LLL", locale));
  const prevAria =
    calView === "day"
      ? messages.prevMonth
      : calView === "month"
        ? messages.prevYear
        : messages.prevYears;
  const nextAria =
    calView === "day"
      ? messages.nextMonth
      : calView === "month"
        ? messages.nextYear
        : messages.nextYears;

  return (
    <div ref={headerRef} className={styles.calendarHeader}>
      <div className={styles.headerLeft}>
        {calView === "year" ? (
          <>
            <input
              ref={yearInputRef}
              type="text"
              inputMode="numeric"
              maxLength={4}
              value={yearDraft}
              aria-label={messages.yearInput}
              placeholder={messages.yearInput}
              className={styles.yearInput}
              onChange={(e) => onYearInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                }
              }}
            />
            <span className={styles.decadeLabel}>
              {decadeStart} – {decadeStart + 19}
            </span>
          </>
        ) : (
          <>
            {calView === "day" ? (
              <button type="button" className={styles.headerButton} onClick={onOpenMonthView}>
                {monthLabel}
                <ChevronIcon size={14} aria-hidden="true" />
              </button>
            ) : null}
            <button
              type="button"
              className={[styles.headerButton, calView === "month" ? styles.headerButtonActive : ""]
                .filter(Boolean)
                .join(" ")}
              onClick={onOpenYearView}
            >
              {String(view.getFullYear())}
              <ChevronIcon size={14} aria-hidden="true" />
            </button>
          </>
        )}
      </div>

      {showDual ? (
        <span className={styles.monthTitle}>
          {formatLocalized(addMonths(view, 1), "LLLL yyyy", locale)}
        </span>
      ) : null}

      <div className={styles.navGroup}>
        {isRange && calView === "day" ? (
          <ModernIconButton label={messages.prevYear} size="small" onClick={onPrevYear}>
            <ChevronDoubleIcon size={16} className={styles.chevronLeft} />
          </ModernIconButton>
        ) : null}
        <ModernIconButton
          ref={prevArrowRef}
          label={prevAria}
          size="small"
          disabled={prevDisabled}
          onClick={onStepPrev}
        >
          <ChevronIcon size={16} className={styles.chevronLeft} />
        </ModernIconButton>
        <ModernIconButton
          ref={nextArrowRef}
          label={nextAria}
          size="small"
          disabled={nextDisabled}
          onClick={onStepNext}
        >
          <ChevronIcon size={16} className={styles.chevronRight} />
        </ModernIconButton>
        {isRange && calView === "day" ? (
          <ModernIconButton label={messages.nextYear} size="small" onClick={onNextYear}>
            <ChevronDoubleIcon size={16} className={styles.chevronRight} />
          </ModernIconButton>
        ) : null}
      </div>
    </div>
  );
}
