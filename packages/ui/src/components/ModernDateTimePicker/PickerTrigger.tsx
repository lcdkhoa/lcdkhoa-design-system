"use client";

import * as PopoverPrimitive from "@radix-ui/react-popover";
import type { FocusEventHandler, ReactNode, Ref, RefObject } from "react";
import CalendarIcon from "../../icons/CalendarIcon";
import ClockIcon from "../../icons/ClockIcon";
import { FieldShell } from "../../internal/FieldShell";
import srOnlyStyles from "../../internal/srOnly.module.css";
import { ValidationProxy } from "../../internal/ValidationProxy";
import type { DateTimePickerMode } from "./calendar";
import styles from "./PickerTrigger.module.css";

export interface PickerTriggerProps {
  fieldId: string;
  valueId: string;
  mode: DateTimePickerMode;
  label?: ReactNode;
  isFloating: boolean;
  hasValue: boolean;
  isFilled?: boolean;
  open: boolean;
  required: boolean;
  requiredId?: string;
  requiredMessage?: string;
  disabled: boolean;
  size: "small" | "medium";
  fullWidth: boolean;
  error: boolean;
  displayText: string;
  placeholder: string;
  ariaLabel?: string;
  ariaLabelId?: string;
  ariaLabelledBy?: string;
  describedBy?: string;
  onBlur: FocusEventHandler<HTMLButtonElement>;
  mergedRef: Ref<HTMLButtonElement>;
  triggerRef: RefObject<HTMLButtonElement | null>;
  dataProps: Record<string, string | number | boolean | undefined>;
}

export function PickerTrigger({
  fieldId,
  valueId,
  mode,
  label,
  isFloating,
  hasValue,
  isFilled = hasValue,
  open,
  required,
  requiredId,
  requiredMessage,
  disabled,
  size,
  fullWidth,
  error,
  displayText,
  placeholder,
  ariaLabel,
  ariaLabelId,
  ariaLabelledBy,
  describedBy,
  onBlur,
  mergedRef,
  triggerRef,
  dataProps,
}: PickerTriggerProps) {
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

  return (
    <div className={styles.fieldWrap}>
      {ariaLabel && ariaLabelId ? (
        <span id={ariaLabelId} className={srOnlyStyles.srOnly}>
          {ariaLabel}
        </span>
      ) : null}
      {required && requiredId && requiredMessage ? (
        <span id={requiredId} className={srOnlyStyles.srOnly}>
          {requiredMessage}
        </span>
      ) : null}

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
            {...dataProps}
            ref={mergedRef}
            id={fieldId}
            type="button"
            disabled={disabled}
            className={triggerClasses}
            aria-labelledby={ariaLabelledBy}
            aria-describedby={describedBy}
            aria-invalid={error ? true : undefined}
            onBlur={onBlur}
          >
            <span
              id={valueId}
              className={[styles.value, !hasValue ? styles.placeholder : ""]
                .filter(Boolean)
                .join(" ")}
            >
              {displayText || placeholder}
            </span>
            <span className={styles.icon} aria-hidden="true">
              {mode === "time" ? <ClockIcon size={18} /> : <CalendarIcon size={18} />}
            </span>
          </button>
        </PopoverPrimitive.Trigger>
      </FieldShell>

      <ValidationProxy
        required={required}
        disabled={disabled}
        filled={isFilled}
        targetRef={triggerRef}
      />
    </div>
  );
}
