"use client";

import * as PopoverPrimitive from "@radix-ui/react-popover";
import { isAfter } from "date-fns/isAfter";
import { isBefore } from "date-fns/isBefore";
import { startOfDay } from "date-fns/startOfDay";
import { startOfMonth } from "date-fns/startOfMonth";
import { useEffect, useId, useMemo, useRef, useState, type FocusEvent } from "react";
import { hasContent } from "../../internal/hasContent";
import { mergeRefs } from "../../internal/mergeRefs";
import { useModernUI } from "../../provider/ModernUIProvider";
import {
  clampDateTime,
  clampTimeOfDay,
  filterDefaultPresetsForMode,
  formatDisplayText,
  formatHiddenValue,
  isValidDate,
  isYearDisabled,
  MAX_YEAR,
  MIN_YEAR,
  normalizeDate,
} from "./calendar";
import { resolveDateTimePickerMessages } from "./messages";
import { PickerPopover } from "./PickerPopover";
import { PickerTrigger } from "./PickerTrigger";
import triggerStyles from "./PickerTrigger.module.css";
import { PresetsRail } from "./PresetsRail";
import type {
  ModernDatePreset,
  ModernDateRange,
  ModernDateRangePreset,
  ModernDateTimePickerMessages,
  ModernDateTimePickerProps,
} from "./types";
import { usePickerPopup } from "./usePickerPopup";
import { usePickerValue } from "./usePickerValue";
import { useWheelFlush } from "./useWheelFlush";

export type {
  ModernDatePreset,
  ModernDateRange,
  ModernDateRangePreset,
  ModernDateTimePickerMessages,
  ModernDateTimePickerProps,
};

const PLACEHOLDER_KEY = {
  date: "placeholderDate",
  time: "placeholderTime",
  range: "placeholderRange",
  datetime: "placeholderDateTime",
} as const;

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

  const minLimit = normalizeDate(minDateTime);
  const maxLimit = normalizeDate(maxDateTime);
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
  const requiredId = required ? `${fieldId}-required` : undefined;
  const describedBy =
    [ariaDescribedBy, helperId, requiredId].filter(Boolean).join(" ") || undefined;
  const isRange = mode === "range";

  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const yearInputRef = useRef<HTMLInputElement | null>(null);
  const prevArrowRef = useRef<HTMLButtonElement | null>(null);
  const nextArrowRef = useRef<HTMLButtonElement | null>(null);
  const snapshotSingleRef = useRef<Date | null>(null);
  const openRef = useRef(false);
  const mergedRef = useMemo(() => mergeRefs(triggerRef, ref), [ref]);

  const [open, setOpen] = useState(false);
  const { single, range, commitSingle, commitRange } = usePickerValue({
    isRange,
    value,
    defaultValue,
    onChange,
    triggerRef,
  });
  const popup = usePickerPopup({
    mode,
    locale,
    open,
    single,
    range,
    minDateTime: minLimit,
    maxDateTime: maxLimit,
    prevArrowRef,
    nextArrowRef,
    yearInputRef,
  });

  const timeBase = single ?? new Date();
  const h24 = timeBase.getHours();
  const minutes = timeBase.getMinutes();
  const h12 = ((h24 + 11) % 12) + 1;
  const pm = h24 >= 12 ? 1 : 0;

  const setTime = (nextH24: number, nextMin: number) => {
    const base = single ? new Date(single.getTime()) : new Date();
    base.setHours(nextH24, nextMin, 0, 0);
    commitSingle(
      mode === "time"
        ? clampTimeOfDay(base, minLimit, maxLimit)
        : clampDateTime(base, minLimit, maxLimit),
    );
  };

  const wheels = useWheelFlush({ h12, minutes, pm, onCommit: setTime });

  // Close immediately without calling onChange if disabled becomes true while open.
  useEffect(() => {
    if (disabled && open) {
      wheels.dropPending();
      openRef.current = false;
      setOpen(false);
    }
  }, [disabled, open, wheels.dropPending]);

  const handleOpenChange = (nextOpen: boolean) => {
    if (nextOpen && disabled) return;
    if (!nextOpen) {
      wheels.flushWheels();
      openRef.current = false;
      setOpen(false);
      return;
    }
    snapshotSingleRef.current = single ? new Date(single.getTime()) : null;
    popup.resetOnOpen();
    openRef.current = true;
    setOpen(true);
  };

  const closePop = () => handleOpenChange(false);

  const handleCancelTime = () => {
    wheels.dropPending();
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
      if (popup.activeEnd === 0 || (rs && isBefore(startOfDay(day), startOfDay(rs)))) {
        const nextEnd = re && isAfter(startOfDay(day), startOfDay(re)) ? null : re;
        commitRange([startOfDay(day), nextEnd]);
        popup.setActiveEnd(1);
      } else {
        commitRange([rs, startOfDay(day)]);
        popup.setActiveEnd(0);
      }
      return;
    }
    const base = single ? new Date(single.getTime()) : new Date();
    if (!single) {
      if (mode === "date") base.setHours(0, 0, 0, 0);
      else base.setSeconds(0, 0);
    }
    base.setFullYear(day.getFullYear(), day.getMonth(), day.getDate());
    commitSingle(mode === "datetime" ? clampDateTime(base, minLimit, maxLimit) : base);
  };

  const handleYearInput = (raw: string) => {
    const digits = raw.replace(/\D/g, "").slice(0, 4);
    popup.setYearDraft(digits);
    if (digits.length === 4) {
      const y = Number(digits);
      if (y >= MIN_YEAR && y <= MAX_YEAR && !isYearDisabled(y, minLimit, maxLimit)) {
        popup.setView(new Date(y, popup.view.getMonth(), 1));
        popup.setCalView("month");
        popup.setYearDraft("");
        popup.setFocusViewPending(true);
      }
    }
  };

  const displayText = formatDisplayText(mode, single, range, locale);
  const ph = placeholder ?? msg[PLACEHOLDER_KEY[mode]];
  const hasValue = isRange ? Boolean(range[0] || range[1]) : isValidDate(single);
  const isFilled = isRange ? Boolean(range[0] && range[1]) : isValidDate(single);
  const isFloating = hasContent(label) && labelPlacement === "floating";
  const isAbove = hasContent(label) && labelPlacement === "above";
  const showDual = isRange && !popup.isNarrow && popup.calView === "day";

  const customPresets = !isRange && Array.isArray(presets) ? presets : undefined;
  const defaultPresets =
    !isRange && presets !== false && !customPresets ? filterDefaultPresetsForMode(mode) : undefined;
  const activeRangePresets = !isRange && mode === "date" ? rangePresets : undefined;
  const showPresets =
    !isRange &&
    mode !== "time" &&
    Boolean(activeRangePresets?.length || customPresets?.length || defaultPresets?.length);

  const ariaLabelId = ariaLabel ? `${fieldId}-aria-label` : undefined;
  const primaryLabelId = ariaLabelledBy ?? ariaLabelId ?? labelId;
  const triggerLabelledBy = primaryLabelId ? `${primaryLabelId} ${valueId}` : valueId;
  const dialogLabelledBy = primaryLabelId ?? valueId;

  const presetsElement = showPresets ? (
    <PresetsRail
      mode={mode}
      messages={msg}
      minDateTime={minLimit}
      maxDateTime={maxLimit}
      rangePresets={activeRangePresets}
      customPresets={customPresets}
      defaultPresets={defaultPresets}
      onApplyDate={(d) => {
        wheels.discardAndAlign();
        commitSingle(mode === "datetime" ? clampDateTime(d, minLimit, maxLimit) : d);
        popup.setView(startOfMonth(d));
        popup.setCalView("day");
        popup.setYearDraft("");
      }}
      onApplyRangePreset={(r) => {
        if (!isRange) onRangePreset?.(r);
        closePop();
      }}
    />
  ) : null;

  return (
    <div
      className={[triggerStyles.root, fullWidth ? triggerStyles.fullWidth : "", className ?? ""]
        .filter(Boolean)
        .join(" ")}
      style={style}
    >
      {isAbove ? (
        <label
          htmlFor={fieldId}
          id={labelId}
          className={[triggerStyles.aboveLabel, error ? triggerStyles.aboveLabelError : ""]
            .filter(Boolean)
            .join(" ")}
        >
          {label}
          {required ? (
            <span aria-hidden="true" className={triggerStyles.asterisk}>
              *
            </span>
          ) : null}
        </label>
      ) : null}

      <PopoverPrimitive.Root modal open={open} onOpenChange={handleOpenChange}>
        <PickerTrigger
          fieldId={fieldId}
          valueId={valueId}
          mode={mode}
          label={label}
          isFloating={isFloating}
          hasValue={hasValue}
          isFilled={isFilled}
          open={open}
          required={required}
          requiredId={requiredId}
          requiredMessage={msg.required}
          disabled={disabled}
          size={size}
          fullWidth={fullWidth}
          error={error}
          displayText={displayText}
          placeholder={ph}
          ariaLabel={ariaLabel}
          ariaLabelId={ariaLabelId}
          ariaLabelledBy={triggerLabelledBy}
          describedBy={describedBy}
          onBlur={handleTriggerBlur}
          mergedRef={mergedRef}
          triggerRef={triggerRef}
          dataProps={rest}
        />

        <PickerPopover
          mode={mode}
          isRange={isRange}
          showDual={showDual}
          locale={locale}
          messages={msg}
          portalContainer={portalContainer}
          dialogLabelledBy={dialogLabelledBy}
          labelId={labelId}
          valueId={valueId}
          displayText={displayText}
          single={single}
          range={range}
          minDateTime={minLimit}
          maxDateTime={maxLimit}
          h12={h12}
          h24={h24}
          minutes={minutes}
          pm={pm}
          popup={popup}
          presetsElement={presetsElement}
          contentRef={contentRef}
          triggerRef={triggerRef}
          yearInputRef={yearInputRef}
          prevArrowRef={prevArrowRef}
          nextArrowRef={nextArrowRef}
          hourWheelRef={wheels.hourWheelRef}
          minWheelRef={wheels.minWheelRef}
          ampmWheelRef={wheels.ampmWheelRef}
          onChangeTime={setTime}
          alignTick={wheels.alignTick}
          onScrollActivity={wheels.scheduleWheelFlush}
          onPickDay={pickDay}
          onYearInput={handleYearInput}
          onClear={() => {
            wheels.discardAndAlign();
            return isRange ? commitRange([null, null]) : commitSingle(null);
          }}
          onDone={closePop}
          onCancel={handleCancelTime}
        />
      </PopoverPrimitive.Root>

      {name !== undefined &&
        (isRange ? range : [single]).map((d, idx) => (
          <input
            key={idx}
            type="hidden"
            name={name}
            value={formatHiddenValue(d, isRange ? "date" : mode)}
            disabled={disabled}
          />
        ))}

      {hasContent(helperText) ? (
        <p
          id={helperId}
          className={[triggerStyles.helperText, error ? triggerStyles.helperError : ""]
            .filter(Boolean)
            .join(" ")}
        >
          {helperText}
        </p>
      ) : null}
    </div>
  );
}
