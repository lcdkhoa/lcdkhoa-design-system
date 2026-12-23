"use client";

import * as PopoverPrimitive from "@radix-ui/react-popover";
import { addMonths } from "date-fns/addMonths";
import { isAfter } from "date-fns/isAfter";
import { isBefore } from "date-fns/isBefore";
import { isSameMonth } from "date-fns/isSameMonth";
import { startOfDay } from "date-fns/startOfDay";
import { startOfMonth } from "date-fns/startOfMonth";
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent,
  type FocusEventHandler,
  type ReactNode,
  type Ref,
} from "react";
import CalendarIcon from "../../icons/CalendarIcon";
import ChevronDoubleIcon from "../../icons/ChevronDoubleIcon";
import ChevronIcon from "../../icons/ChevronIcon";
import ClockIcon from "../../icons/ClockIcon";
import { FieldShell } from "../../internal/FieldShell";
import { hasContent } from "../../internal/hasContent";
import { mergeRefs } from "../../internal/mergeRefs";
import srOnlyStyles from "../../internal/srOnly.module.css";
import { ValidationProxy } from "../../internal/ValidationProxy";
import { useModernUI } from "../../provider/ModernUIProvider";
import { ModernIconButton } from "../ModernIconButton";
import {
  clampDateTime,
  clampTimeOfDay,
  clampYear,
  filterDefaultPresetsForMode,
  formatDisplayText,
  formatHiddenValue,
  formatLocalized,
  isDayDisabled,
  isValidDate,
  isYearDisabled,
  MIN_YEAR,
  MAX_YEAR,
  normalizeDate,
  normalizeRange,
  type ModernDateRange,
} from "./calendar";
import { DayGrid, MonthGrid, YearGrid } from "./CalendarGrid";
import { resolveDateTimePickerMessages, type ModernDateTimePickerMessages } from "./messages";
import styles from "./ModernDateTimePicker.module.css";
import { PickerFooter } from "./PickerFooter";
import { PresetsRail, type ModernDatePreset, type ModernDateRangePreset } from "./PresetsRail";
import { TimeWheel, type TimeWheelHandle } from "./TimeWheel";

export type {
  ModernDatePreset,
  ModernDateRange,
  ModernDateRangePreset,
  ModernDateTimePickerMessages,
};

interface PickerBaseProps {
  label?: ReactNode;
  labelPlacement?: "floating" | "above";
  size?: "small" | "medium";
  fullWidth?: boolean;
  error?: boolean;
  helperText?: ReactNode;
  placeholder?: string;
  name?: string;
  required?: boolean;
  disabled?: boolean;
  minDateTime?: Date;
  maxDateTime?: Date;
  onBlur?: FocusEventHandler<HTMLButtonElement>;
  id?: string;
  className?: string;
  style?: CSSProperties;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  ref?: Ref<HTMLButtonElement>;
  [key: `data-${string}`]: string | number | boolean | undefined;
}

export type ModernDateTimePickerProps =
  | (PickerBaseProps & {
      mode?: "datetime" | "date" | "time";
      value?: Date | null;
      defaultValue?: Date | null;
      onChange?: (value: Date | null) => void;
      presets?: ModernDatePreset[] | false;
      rangePresets?: ModernDateRangePreset[];
      onRangePreset?: (range: [Date, Date | null]) => void;
    })
  | (PickerBaseProps & {
      mode: "range";
      value?: ModernDateRange;
      defaultValue?: ModernDateRange;
      onChange?: (value: ModernDateRange) => void;
      presets?: never;
      rangePresets?: never;
      onRangePreset?: never;
    });

const HOUR_LABELS = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, "0"));
const MIN_LABELS = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, "0"));
const AMPM_LABELS = ["AM", "PM"];

function initialFocusDate(
  mode: "datetime" | "date" | "time" | "range",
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

export function ModernDateTimePicker(props: ModernDateTimePickerProps) {
  const {
    mode = "datetime",
    value,
    defaultValue,
    onChange,
    presets,
    rangePresets,
    onRangePreset,
    label,
    labelPlacement = "floating",
    size = "medium",
    fullWidth = false,
    error = false,
    helperText,
    placeholder,
    name,
    required = false,
    disabled = false,
    minDateTime,
    maxDateTime,
    onBlur,
    id,
    className,
    style,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledBy,
    "aria-describedby": ariaDescribedBy,
    ref,
    ...rest
  } = props;

  const { locale, messages: uiMessages, portalContainer } = useModernUI();
  const msg = useMemo(
    () => resolveDateTimePickerMessages(locale, uiMessages.dateTimePicker),
    [locale, uiMessages.dateTimePicker],
  );
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const labelId = hasContent(label) ? `${fieldId}-label` : undefined;
  const valueId = `${fieldId}-value`;
  const helperId = hasContent(helperText) ? `${fieldId}-helper-text` : undefined;
  const describedBy = [ariaDescribedBy, helperId].filter(Boolean).join(" ") || undefined;

  const isRange = mode === "range";
  const isControlled = value !== undefined;
  const singleDefault = !isRange ? normalizeDate(defaultValue as Date | null | undefined) : null;
  const rangeDefault: ModernDateRange = isRange
    ? normalizeRange(defaultValue as ModernDateRange | undefined)
    : [null, null];

  const [internalSingle, setInternalSingle] = useState<Date | null>(singleDefault);
  const [internalRange, setInternalRange] = useState<ModernDateRange>(rangeDefault);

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

  const [open, setOpen] = useState(false);
  const [calView, setCalView] = useState<"day" | "month" | "year">("day");
  const [view, setView] = useState<Date>(() => startOfMonth(single ?? range[0] ?? new Date()));
  const [focusedDate, setFocusedDate] = useState<Date>(() => single ?? range[0] ?? new Date());
  const [yearDraft, setYearDraft] = useState("");
  const [activeEnd, setActiveEnd] = useState<0 | 1>(0);
  const [isNarrow, setIsNarrow] = useState(false);
  const [focusViewPending, setFocusViewPending] = useState(false);
  const [monthAnnouncement, setMonthAnnouncement] = useState("");

  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const yearInputRef = useRef<HTMLInputElement | null>(null);
  const prevArrowRef = useRef<HTMLButtonElement | null>(null);
  const nextArrowRef = useRef<HTMLButtonElement | null>(null);
  const hourWheelRef = useRef<TimeWheelHandle | null>(null);
  const minWheelRef = useRef<TimeWheelHandle | null>(null);
  const ampmWheelRef = useRef<TimeWheelHandle | null>(null);
  const snapshotSingleRef = useRef<Date | null>(null);
  const openRef = useRef(false);
  const lastArrowRef = useRef<"prev" | "next" | null>(null);
  const lastAnnouncedRef = useRef("");
  const mergedRef = useMemo(() => mergeRefs(triggerRef, ref), [ref]);

  const flushWheels = () => {
    hourWheelRef.current?.flush();
    minWheelRef.current?.flush();
    ampmWheelRef.current?.flush();
  };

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
  }, [isControlled, isRange, defaultValue]);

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
  }, [prevDisabled, nextDisabled, open, view]);

  // Handle focus on view switch (year input skipped on coarse pointers).
  useEffect(() => {
    if (!open || !focusViewPending || calView !== "year") return;
    const isCoarse =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(pointer: coarse)").matches;
    if (!isCoarse && yearInputRef.current) {
      yearInputRef.current.focus();
      yearInputRef.current.select();
      setFocusViewPending(false);
    }
  }, [open, focusViewPending, calView]);

  const commitSingle = (next: Date | null) => {
    if (!isRange) {
      if (!isControlled) setInternalSingle(next);
      (onChange as ((value: Date | null) => void) | undefined)?.(next);
    }
  };

  const commitRange = (next: ModernDateRange) => {
    if (isRange) {
      if (!isControlled) setInternalRange(next);
      (onChange as ((value: ModernDateRange) => void) | undefined)?.(next);
    }
  };

  const handleOpenChange = (nextOpen: boolean) => {
    if (nextOpen && disabled) return;
    if (!nextOpen) {
      flushWheels();
      openRef.current = false;
      setOpen(false);
      return;
    }
    const baseMonth = startOfMonth(single ?? range[0] ?? new Date());
    snapshotSingleRef.current = single ? new Date(single.getTime()) : null;
    setView(baseMonth);
    setCalView("day");
    setYearDraft("");
    setActiveEnd(0);
    setFocusedDate(initialFocusDate(mode, single, range, baseMonth, minDateTime, maxDateTime));
    setFocusViewPending(true);
    lastAnnouncedRef.current = "";
    openRef.current = true;
    setOpen(true);
  };

  const closePop = () => handleOpenChange(false);

  const handleCancelTime = () => {
    flushWheels();
    commitSingle(snapshotSingleRef.current);
    openRef.current = false;
    setOpen(false);
  };

  const handleTriggerBlur = (event: FocusEvent<HTMLButtonElement>) => {
    if (openRef.current) return;
    const next = event.relatedTarget as Node | null;
    if (next && contentRef.current?.contains(next)) return;
    onBlur?.(event);
  };

  const pickDay = (day: Date) => {
    if (isRange) {
      const [rs, re] = range;
      if (activeEnd === 0 || (rs && isBefore(startOfDay(day), startOfDay(rs)))) {
        const nextEnd = re && isAfter(startOfDay(day), startOfDay(re)) ? null : re;
        commitRange([startOfDay(day), nextEnd]);
        setActiveEnd(1);
      } else {
        commitRange([rs, startOfDay(day)]);
        setActiveEnd(0);
      }
      return;
    }
    const base = single ? new Date(single.getTime()) : new Date();
    if (!single) {
      if (mode === "date") {
        base.setHours(0, 0, 0, 0);
      } else {
        base.setSeconds(0, 0);
      }
    }
    base.setFullYear(day.getFullYear(), day.getMonth(), day.getDate());
    commitSingle(mode === "datetime" ? clampDateTime(base, minDateTime, maxDateTime) : base);
  };

  const timeBase = single ?? new Date();
  const h24 = timeBase.getHours();
  const minutes = timeBase.getMinutes();
  const h12 = ((h24 + 11) % 12) + 1;
  const pm = h24 >= 12 ? 1 : 0;

  const setTime = (nextH24: number, nextMin: number) => {
    const base = single ? new Date(single.getTime()) : new Date();
    base.setHours(nextH24, nextMin, 0, 0);
    const next =
      mode === "time"
        ? clampTimeOfDay(base, minDateTime, maxDateTime)
        : clampDateTime(base, minDateTime, maxDateTime);
    commitSingle(next);
  };

  const handleYearInput = (raw: string) => {
    const digits = raw.replace(/\D/g, "").slice(0, 4);
    setYearDraft(digits);
    if (digits.length === 4) {
      const y = Number(digits);
      if (y >= MIN_YEAR && y <= MAX_YEAR && !isYearDisabled(y, minDateTime, maxDateTime)) {
        setView(new Date(y, view.getMonth(), 1));
        setCalView("month");
        setYearDraft("");
        setFocusViewPending(true);
      }
    }
  };

  const stepPrev = () => {
    lastArrowRef.current = "prev";
    if (calView === "day") setView(addMonths(view, -1));
    else if (calView === "month")
      setView(new Date(clampYear(view.getFullYear() - 1), view.getMonth(), 1));
    else {
      const ny = clampYear(view.getFullYear() - 20);
      setView(new Date(ny, view.getMonth(), 1));
      setYearDraft(String(ny));
    }
  };

  const stepNext = () => {
    lastArrowRef.current = "next";
    if (calView === "day") setView(addMonths(view, 1));
    else if (calView === "month")
      setView(new Date(clampYear(view.getFullYear() + 1), view.getMonth(), 1));
    else {
      const ny = clampYear(view.getFullYear() + 20);
      setView(new Date(ny, view.getMonth(), 1));
      setYearDraft(String(ny));
    }
  };

  const displayText = formatDisplayText(mode, single, range, locale);
  const ph =
    placeholder ??
    (mode === "date"
      ? msg.placeholderDate
      : mode === "time"
        ? msg.placeholderTime
        : mode === "range"
          ? msg.placeholderRange
          : msg.placeholderDateTime);
  const hasValue = isRange ? Boolean(range[0] || range[1]) : isValidDate(single);
  const isFloating = hasContent(label) && labelPlacement === "floating";
  const isAbove = hasContent(label) && labelPlacement === "above";
  const showDual = isRange && !isNarrow && calView === "day";

  const customPresets = !isRange && Array.isArray(presets) ? presets : undefined;
  const defaultPresets =
    !isRange && presets !== false && !customPresets ? filterDefaultPresetsForMode(mode) : undefined;
  const activeRangePresets = !isRange && mode === "date" ? rangePresets : undefined;
  const showPresets =
    mode !== "range" &&
    mode !== "time" &&
    (Boolean(activeRangePresets?.length) ||
      Boolean(customPresets?.length) ||
      Boolean(defaultPresets?.length));

  const rowH = mode === "time" ? 44 : 34;
  const wcol = mode === "time" ? 60 : 48;
  const apcol = mode === "time" ? 54 : 46;

  const monthLabelFor = (m: Date) =>
    msg.monthLabel
      .replace("{n}", String(m.getMonth() + 1))
      .replace("{name}", formatLocalized(m, "LLL", locale));

  const prevAria =
    calView === "day" ? msg.prevMonth : calView === "month" ? msg.prevYear : msg.prevYears;
  const nextAria =
    calView === "day" ? msg.nextMonth : calView === "month" ? msg.nextYear : msg.nextYears;

  const triggerLabelledBy =
    ariaLabelledBy ?? (labelId ? `${labelId} ${valueId}` : ariaLabel ? undefined : valueId);
  const dialogLabelledBy = labelId ?? valueId;

  const rootClasses = [styles.root, fullWidth ? styles.fullWidth : "", className ?? ""]
    .filter(Boolean)
    .join(" ");
  const triggerClasses = [
    styles.trigger,
    size === "small" ? styles.triggerSmall : "",
    isFloating ? styles.triggerFloating : "",
    open ? styles.triggerOpen : "",
    hasValue ? styles.triggerHasValue : "",
    disabled ? styles.triggerDisabled : "",
  ]
    .filter(Boolean)
    .join(" ");

  const renderTimeSection = (standalone: boolean) => (
    <div
      className={[styles.timeSection, standalone ? styles.timeSectionStandalone : ""]
        .filter(Boolean)
        .join(" ")}
    >
      {standalone ? <div className={styles.timeTitle}>{msg.selectTime}</div> : null}
      {!standalone ? (
        <div
          className={styles.timeHeaders}
          style={{ gridTemplateColumns: `${wcol}px 14px ${wcol}px 10px ${apcol}px` }}
        >
          <span className={styles.timeHeadLabel}>{msg.hour}</span>
          <span />
          <span className={styles.timeHeadLabel}>{msg.minute}</span>
          <span />
          <span />
        </div>
      ) : null}
      <div
        className={styles.timeWheelsRow}
        style={{ gridTemplateColumns: `${wcol}px 14px ${wcol}px 10px ${apcol}px` }}
      >
        <div
          aria-hidden="true"
          className={styles.wheelBand}
          style={{ top: 22 + rowH * 2, height: rowH }}
        />
        <TimeWheel
          ref={hourWheelRef}
          labels={HOUR_LABELS}
          index={h12 - 1}
          onIndex={(i) => setTime(((i + 1) % 12) + pm * 12, minutes)}
          rowH={rowH}
          colWidth={wcol}
          label={msg.hour}
          ariaIncrease={msg.increase.replace("{field}", msg.hour)}
          ariaDecrease={msg.decrease.replace("{field}", msg.hour)}
          cyclic
        />
        <span className={styles.wheelColon} aria-hidden="true">
          :
        </span>
        <TimeWheel
          ref={minWheelRef}
          labels={MIN_LABELS}
          index={minutes}
          onIndex={(i) => setTime(h24, i)}
          rowH={rowH}
          colWidth={wcol}
          label={msg.minute}
          ariaIncrease={msg.increase.replace("{field}", msg.minute)}
          ariaDecrease={msg.decrease.replace("{field}", msg.minute)}
          pageStep={10}
          cyclic
        />
        <span />
        <TimeWheel
          ref={ampmWheelRef}
          labels={AMPM_LABELS}
          index={pm}
          onIndex={(i) => setTime((h24 % 12) + i * 12, minutes)}
          rowH={rowH}
          colWidth={apcol}
          label={msg.ampm}
          ariaIncrease={msg.increase.replace("{field}", msg.ampm)}
          ariaDecrease={msg.decrease.replace("{field}", msg.ampm)}
        />
      </div>
    </div>
  );

  const ensureVisible = (next: Date) => {
    const rightMonth = addMonths(view, 1);
    if (showDual && isSameMonth(next, rightMonth)) return;
    if (!isSameMonth(next, view)) {
      setView(startOfMonth(next));
      setFocusViewPending(true);
    }
  };

  return (
    <div className={rootClasses} style={style}>
      {isAbove ? (
        <label
          htmlFor={fieldId}
          id={labelId}
          className={[styles.aboveLabel, error ? styles.aboveLabelError : ""]
            .filter(Boolean)
            .join(" ")}
        >
          {label}
          {required ? (
            <span aria-hidden="true" className={styles.asterisk}>
              *
            </span>
          ) : null}
        </label>
      ) : null}

      <div className={styles.fieldWrap}>
        <PopoverPrimitive.Root modal open={open} onOpenChange={handleOpenChange}>
          <FieldShell
            id={fieldId}
            label={label}
            labelFloating={isFloating}
            floated={hasValue || open}
            active={open}
            required={required}
            size={size}
            fullWidth={fullWidth}
            error={error}
            disabled={disabled}
          >
            <PopoverPrimitive.Trigger asChild>
              <button
                {...rest}
                ref={mergedRef}
                id={fieldId}
                type="button"
                disabled={disabled}
                className={triggerClasses}
                aria-label={ariaLabel}
                aria-labelledby={triggerLabelledBy}
                aria-describedby={describedBy}
                aria-invalid={error ? true : undefined}
                aria-required={required ? true : undefined}
                onBlur={handleTriggerBlur}
              >
                <span
                  id={valueId}
                  className={[styles.value, !hasValue ? styles.placeholder : ""]
                    .filter(Boolean)
                    .join(" ")}
                >
                  {displayText || ph}
                </span>
                <span className={styles.icon} aria-hidden="true">
                  {mode === "time" ? <ClockIcon size={18} /> : <CalendarIcon size={18} />}
                </span>
              </button>
            </PopoverPrimitive.Trigger>
          </FieldShell>

          <PopoverPrimitive.Portal container={portalContainer ?? undefined}>
            <PopoverPrimitive.Content
              ref={contentRef}
              role="dialog"
              aria-labelledby={dialogLabelledBy}
              sideOffset={6}
              collisionPadding={8}
              className={styles.popover}
              onOpenAutoFocus={(event) => {
                if (mode === "time") {
                  event.preventDefault();
                  hourWheelRef.current?.focus();
                } else {
                  event.preventDefault();
                  setFocusViewPending(true);
                }
              }}
              onCloseAutoFocus={(event) => {
                if (!event.defaultPrevented) {
                  triggerRef.current?.focus();
                }
              }}
            >
              <span role="status" aria-live="polite" className={srOnlyStyles.srOnly}>
                {monthAnnouncement}
              </span>

              <div
                className={[styles.popoverBody, isNarrow ? styles.popoverBodyStacked : ""]
                  .filter(Boolean)
                  .join(" ")}
              >
                {showPresets && !isNarrow ? (
                  <PresetsRail
                    mode={mode}
                    messages={msg}
                    minDateTime={minDateTime}
                    maxDateTime={maxDateTime}
                    rangePresets={activeRangePresets}
                    customPresets={customPresets}
                    defaultPresets={defaultPresets}
                    onApplyDate={(d) => {
                      commitSingle(
                        mode === "datetime" ? clampDateTime(d, minDateTime, maxDateTime) : d,
                      );
                      setView(startOfMonth(d));
                      setCalView("day");
                      setYearDraft("");
                    }}
                    onApplyRangePreset={(r) => {
                      if (!isRange) onRangePreset?.(r);
                      closePop();
                    }}
                  />
                ) : null}

                {mode === "time" ? (
                  renderTimeSection(true)
                ) : (
                  <div className={isRange ? styles.rangeSection : styles.calendarColumn}>
                    {isRange ? (
                      <div className={styles.rangeEndpoints}>
                        {([0, 1] as const).map((i) => {
                          const d = range[i];
                          return (
                            <button
                              key={i}
                              type="button"
                              className={[
                                styles.rangeEndpoint,
                                d ? styles.rangeEndpointFilled : "",
                                activeEnd === i ? styles.rangeEndpointActive : "",
                              ]
                                .filter(Boolean)
                                .join(" ")}
                              onClick={() => setActiveEnd(i)}
                            >
                              {d
                                ? formatLocalized(d, "dd/MM/yyyy", locale)
                                : i === 0
                                  ? msg.start
                                  : msg.end}
                            </button>
                          );
                        })}
                      </div>
                    ) : null}

                    <div className={styles.calendarHeader}>
                      <div className={styles.headerLeft}>
                        {calView === "year" ? (
                          <>
                            <input
                              ref={yearInputRef}
                              type="text"
                              inputMode="numeric"
                              maxLength={4}
                              value={yearDraft}
                              aria-label={msg.yearInput}
                              placeholder={msg.yearInput}
                              className={styles.yearInput}
                              onChange={(e) => handleYearInput(e.target.value)}
                            />
                            <span className={styles.decadeLabel}>
                              {decadeStart} – {decadeStart + 19}
                            </span>
                          </>
                        ) : (
                          <>
                            {calView === "day" ? (
                              <button
                                type="button"
                                className={styles.headerButton}
                                onClick={() => {
                                  setCalView("month");
                                  setFocusViewPending(true);
                                }}
                              >
                                {monthLabelFor(view)}
                                <ChevronIcon size={14} aria-hidden="true" />
                              </button>
                            ) : null}
                            <button
                              type="button"
                              className={[
                                styles.headerButton,
                                calView === "month" ? styles.headerButtonActive : "",
                              ]
                                .filter(Boolean)
                                .join(" ")}
                              onClick={() => {
                                setYearDraft(String(view.getFullYear()));
                                setCalView("year");
                                setFocusViewPending(true);
                              }}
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
                          <ModernIconButton
                            label={msg.prevYear}
                            size="small"
                            onClick={() => setView(addMonths(view, -12))}
                          >
                            <ChevronDoubleIcon size={16} className={styles.chevronLeft} />
                          </ModernIconButton>
                        ) : null}
                        <ModernIconButton
                          ref={prevArrowRef}
                          label={prevAria}
                          size="small"
                          disabled={prevDisabled}
                          onClick={stepPrev}
                        >
                          <ChevronIcon size={16} className={styles.chevronLeft} />
                        </ModernIconButton>
                        <ModernIconButton
                          ref={nextArrowRef}
                          label={nextAria}
                          size="small"
                          disabled={nextDisabled}
                          onClick={stepNext}
                        >
                          <ChevronIcon size={16} className={styles.chevronRight} />
                        </ModernIconButton>
                        {isRange && calView === "day" ? (
                          <ModernIconButton
                            label={msg.nextYear}
                            size="small"
                            onClick={() => setView(addMonths(view, 12))}
                          >
                            <ChevronDoubleIcon size={16} className={styles.chevronRight} />
                          </ModernIconButton>
                        ) : null}
                      </div>
                    </div>

                    <div className={styles.gridsRow}>
                      <div
                        className={[
                          styles.gridWrap,
                          calView !== "day" && showDual ? styles.gridWrapWide : "",
                        ]
                          .filter(Boolean)
                          .join(" ")}
                      >
                        {calView === "day" ? (
                          <DayGrid
                            month={view}
                            mode={mode}
                            locale={locale}
                            messages={msg}
                            single={single}
                            range={range}
                            minDateTime={minDateTime}
                            maxDateTime={maxDateTime}
                            focusedDate={focusedDate}
                            onFocusDate={setFocusedDate}
                            onPickDay={pickDay}
                            isActiveGrid={!showDual || isSameMonth(focusedDate, view)}
                            onEnsureVisible={ensureVisible}
                            autoFocusCell={focusViewPending}
                            onAutoFocused={() => setFocusViewPending(false)}
                          />
                        ) : calView === "month" ? (
                          <MonthGrid
                            year={view.getFullYear()}
                            viewedMonth={view.getMonth()}
                            mode={mode}
                            locale={locale}
                            messages={msg}
                            single={single}
                            range={range}
                            minDateTime={minDateTime}
                            maxDateTime={maxDateTime}
                            onSelectMonth={(m) => {
                              const next = new Date(view.getFullYear(), m, 1);
                              setView(next);
                              setFocusedDate(
                                initialFocusDate(
                                  mode,
                                  single,
                                  range,
                                  next,
                                  minDateTime,
                                  maxDateTime,
                                ),
                              );
                              setCalView("day");
                              setFocusViewPending(true);
                            }}
                            autoFocusCell={focusViewPending}
                            onAutoFocused={() => setFocusViewPending(false)}
                          />
                        ) : (
                          <YearGrid
                            decadeStart={decadeStart}
                            viewedYear={view.getFullYear()}
                            mode={mode}
                            single={single}
                            range={range}
                            minDateTime={minDateTime}
                            maxDateTime={maxDateTime}
                            onSelectYear={(y) => {
                              setView(new Date(y, view.getMonth(), 1));
                              setCalView("month");
                              setYearDraft("");
                              setFocusViewPending(true);
                            }}
                            autoFocusCell={
                              focusViewPending &&
                              typeof window !== "undefined" &&
                              window.matchMedia?.("(pointer: coarse)").matches
                            }
                            onAutoFocused={() => setFocusViewPending(false)}
                          />
                        )}
                      </div>

                      {showDual ? (
                        <>
                          <div className={styles.gridDivider} aria-hidden="true" />
                          <div className={styles.gridWrap}>
                            <DayGrid
                              month={addMonths(view, 1)}
                              mode={mode}
                              locale={locale}
                              messages={msg}
                              single={single}
                              range={range}
                              minDateTime={minDateTime}
                              maxDateTime={maxDateTime}
                              focusedDate={focusedDate}
                              onFocusDate={setFocusedDate}
                              onPickDay={pickDay}
                              isActiveGrid={isSameMonth(focusedDate, addMonths(view, 1))}
                              onEnsureVisible={ensureVisible}
                            />
                          </div>
                        </>
                      ) : null}
                    </div>
                  </div>
                )}

                {mode === "datetime" ? renderTimeSection(false) : null}

                {showPresets && isNarrow ? (
                  <PresetsRail
                    mode={mode}
                    messages={msg}
                    minDateTime={minDateTime}
                    maxDateTime={maxDateTime}
                    rangePresets={activeRangePresets}
                    customPresets={customPresets}
                    defaultPresets={defaultPresets}
                    onApplyDate={(d) => {
                      commitSingle(
                        mode === "datetime" ? clampDateTime(d, minDateTime, maxDateTime) : d,
                      );
                      setView(startOfMonth(d));
                      setCalView("day");
                      setYearDraft("");
                    }}
                    onApplyRangePreset={(r) => {
                      if (!isRange) onRangePreset?.(r);
                      closePop();
                    }}
                  />
                ) : null}
              </div>

              <PickerFooter
                kind={mode === "time" ? "time" : "default"}
                showToday={!isRange}
                displayText={displayText}
                messages={msg}
                onClear={() => (isRange ? commitRange([null, null]) : commitSingle(null))}
                onToday={() => {
                  const today = new Date();
                  setView(startOfMonth(today));
                  setFocusedDate(today);
                  setCalView("day");
                  setYearDraft("");
                  setFocusViewPending(true);
                }}
                onDone={closePop}
                onCancel={handleCancelTime}
              />
            </PopoverPrimitive.Content>
          </PopoverPrimitive.Portal>
        </PopoverPrimitive.Root>

        <ValidationProxy
          required={required}
          disabled={disabled}
          filled={hasValue}
          targetRef={triggerRef}
        />
      </div>

      {name !== undefined ? (
        isRange ? (
          <>
            <input
              type="hidden"
              name={name}
              value={formatHiddenValue(range[0], "date")}
              disabled={disabled}
            />
            <input
              type="hidden"
              name={name}
              value={formatHiddenValue(range[1], "date")}
              disabled={disabled}
            />
          </>
        ) : (
          <input
            type="hidden"
            name={name}
            value={formatHiddenValue(single, mode)}
            disabled={disabled}
          />
        )
      ) : null}

      {hasContent(helperText) ? (
        <p
          id={helperId}
          className={[styles.helperText, error ? styles.helperError : ""].filter(Boolean).join(" ")}
        >
          {helperText}
        </p>
      ) : null}
    </div>
  );
}
