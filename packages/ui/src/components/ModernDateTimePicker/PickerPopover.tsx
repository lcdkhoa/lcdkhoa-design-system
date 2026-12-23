"use client";

import * as PopoverPrimitive from "@radix-ui/react-popover";
import { startOfMonth } from "date-fns/startOfMonth";
import type { ReactNode, RefObject } from "react";
import srOnlyStyles from "../../internal/srOnly.module.css";
import { useTapDismiss } from "../../internal/useTapDismiss";
import type { ModernLocale } from "../../provider/messages";
import type { DateTimePickerMode, ModernDateRange } from "./calendar";
import { CalendarPanel } from "./CalendarPanel";
import type { ModernDateTimePickerMessages } from "./messages";
import styles from "./ModernDateTimePicker.module.css";
import { PickerFooter } from "./PickerFooter";
import { TimeSection } from "./TimeSection";
import type { TimeWheelHandle } from "./TimeWheel";
import type { usePickerPopup } from "./usePickerPopup";

export interface PickerPopoverProps {
  mode: DateTimePickerMode;
  isRange: boolean;
  showDual: boolean;
  locale: ModernLocale;
  messages: ModernDateTimePickerMessages;
  portalContainer: HTMLElement | null;
  labelId?: string;
  dialogLabelledBy: string;
  valueId: string;
  displayText: string;
  single: Date | null;
  range: ModernDateRange;
  minDateTime?: Date | null;
  maxDateTime?: Date | null;
  h12: number;
  h24: number;
  minutes: number;
  pm: number;
  popup: ReturnType<typeof usePickerPopup>;
  presetsElement: ReactNode;
  contentRef: RefObject<HTMLDivElement | null>;
  triggerRef: RefObject<HTMLButtonElement | null>;
  yearInputRef: RefObject<HTMLInputElement | null>;
  prevArrowRef: RefObject<HTMLButtonElement | null>;
  nextArrowRef: RefObject<HTMLButtonElement | null>;
  hourWheelRef: RefObject<TimeWheelHandle | null>;
  minWheelRef: RefObject<TimeWheelHandle | null>;
  ampmWheelRef: RefObject<TimeWheelHandle | null>;
  onChangeTime: (nextH24: number, nextMin: number) => void;
  alignTick?: number;
  onScrollActivity?: () => void;
  onPickDay: (day: Date) => void;
  onYearInput: (raw: string) => void;
  onClear: () => void;
  onDone: () => void;
  onCancel: () => void;
}

export function PickerPopover({
  mode,
  isRange,
  showDual,
  locale,
  messages,
  portalContainer,
  dialogLabelledBy,
  displayText,
  single,
  range,
  minDateTime,
  maxDateTime,
  h12,
  h24,
  minutes,
  pm,
  popup,
  presetsElement,
  contentRef,
  triggerRef,
  yearInputRef,
  prevArrowRef,
  nextArrowRef,
  hourWheelRef,
  minWheelRef,
  ampmWheelRef,
  onChangeTime,
  alignTick,
  onScrollActivity,
  onPickDay,
  onYearInput,
  onClear,
  onDone,
  onCancel,
}: PickerPopoverProps) {
  const handlePointerDownOutside = useTapDismiss(onDone);

  return (
    <PopoverPrimitive.Portal container={portalContainer ?? undefined}>
      <PopoverPrimitive.Content
        ref={contentRef}
        role="dialog"
        align="start"
        aria-labelledby={dialogLabelledBy}
        sideOffset={6}
        collisionPadding={8}
        className={styles.popover}
        onPointerDownOutside={handlePointerDownOutside}
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          if (mode === "time") hourWheelRef.current?.focus();
          else popup.setFocusViewPending(true);
        }}
        onCloseAutoFocus={(event) => {
          if (!event.defaultPrevented) triggerRef.current?.focus();
        }}
      >
        <span role="status" aria-live="polite" className={srOnlyStyles.srOnly}>
          {popup.monthAnnouncement}
        </span>
        <div
          className={[styles.popoverBody, popup.isNarrow ? styles.popoverBodyStacked : ""]
            .filter(Boolean)
            .join(" ")}
        >
          {!popup.isNarrow ? presetsElement : null}
          {mode === "time" ? (
            <TimeSection
              standalone
              stacked={false}
              h12={h12}
              h24={h24}
              minutes={minutes}
              pm={pm}
              messages={messages}
              hourWheelRef={hourWheelRef}
              minWheelRef={minWheelRef}
              ampmWheelRef={ampmWheelRef}
              onChangeTime={onChangeTime}
              alignTick={alignTick}
              onScrollActivity={onScrollActivity}
            />
          ) : (
            <CalendarPanel
              mode={mode}
              isRange={isRange}
              showDual={showDual}
              locale={locale}
              messages={messages}
              single={single}
              range={range}
              minDateTime={minDateTime}
              maxDateTime={maxDateTime}
              popup={popup}
              yearInputRef={yearInputRef}
              prevArrowRef={prevArrowRef}
              nextArrowRef={nextArrowRef}
              onPickDay={onPickDay}
              onYearInput={onYearInput}
            />
          )}
          {mode === "datetime" ? (
            <TimeSection
              standalone={false}
              stacked={popup.isNarrow}
              h12={h12}
              h24={h24}
              minutes={minutes}
              pm={pm}
              messages={messages}
              hourWheelRef={hourWheelRef}
              minWheelRef={minWheelRef}
              ampmWheelRef={ampmWheelRef}
              onChangeTime={onChangeTime}
              alignTick={alignTick}
              onScrollActivity={onScrollActivity}
            />
          ) : null}
          {popup.isNarrow ? presetsElement : null}
        </div>
        <PickerFooter
          kind={mode === "time" ? "time" : "default"}
          showToday={!isRange}
          displayText={displayText}
          messages={messages}
          onClear={onClear}
          onToday={() => {
            const today = new Date();
            popup.setView(startOfMonth(today));
            popup.setFocusedDate(today);
            popup.setCalView("day");
            popup.setYearDraft("");
            popup.setFocusViewPending(true);
          }}
          onDone={onDone}
          onCancel={onCancel}
        />
      </PopoverPrimitive.Content>
    </PopoverPrimitive.Portal>
  );
}
