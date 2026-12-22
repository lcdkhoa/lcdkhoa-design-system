"use client";

import {
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  type ChangeEvent,
  type InputHTMLAttributes,
  type ReactNode,
  type Ref,
} from "react";
import { hasContent } from "../../internal/hasContent";
import { mergeRefs } from "../../internal/mergeRefs";
import styles from "./ModernCheckbox.module.css";

type NativeCheck = Omit<InputHTMLAttributes<HTMLInputElement>, "size" | "type" | "children">;

export interface ModernCheckboxProps extends NativeCheck {
  label?: ReactNode;
  size?: "small" | "medium";
  indeterminate?: boolean;
  error?: boolean;
  helperText?: ReactNode;
  ref?: Ref<HTMLInputElement>;
}

export function ModernCheckbox({
  label,
  size = "medium",
  indeterminate = false,
  error = false,
  helperText,
  ref,
  id,
  className,
  style,
  disabled,
  onChange,
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
  ...rest
}: ModernCheckboxProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const inputRef = useRef<HTMLInputElement | null>(null);
  const mergedRef = useMemo(() => mergeRefs(inputRef, ref), [ref]);

  useLayoutEffect(() => {
    if (inputRef.current) {
      inputRef.current.indeterminate = indeterminate;
    }
  }, [indeterminate]);

  const hasLabel = hasContent(label);
  const hasHelper = hasContent(helperText);
  const helperId = hasHelper ? `${inputId}-helper-text` : undefined;
  const describedBy = [ariaDescribedBy, helperId].filter(Boolean).join(" ") || undefined;
  const resolvedInvalid = error ? true : ariaInvalid;

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    onChange?.(event);
    // Keep DOM indeterminate property synced with prop after browser toggles checked.
    if (inputRef.current) {
      inputRef.current.indeterminate = indeterminate;
    }
  };

  const inputClasses = [
    styles.input,
    size === "small" ? styles.small : "",
    error ? styles.error : "",
  ]
    .filter(Boolean)
    .join(" ");

  const inputEl = (
    <input
      {...rest}
      ref={mergedRef}
      id={inputId}
      type="checkbox"
      disabled={disabled}
      aria-invalid={resolvedInvalid}
      aria-describedby={describedBy}
      className={inputClasses}
      onChange={handleChange}
    />
  );

  const wrapperClasses = [styles.wrapper, className ?? ""].filter(Boolean).join(" ");
  const rowClasses = [
    styles.row,
    size === "small" ? styles.smallRow : "",
    disabled ? styles.disabledRow : "",
  ]
    .filter(Boolean)
    .join(" ");
  const helperClasses = [styles.helperText, error ? styles.helperError : ""]
    .filter(Boolean)
    .join(" ");

  if (!hasLabel && !hasHelper) {
    return (
      <span
        className={[styles.controlWrap, className ?? ""].filter(Boolean).join(" ")}
        style={style}
      >
        {inputEl}
      </span>
    );
  }

  return (
    <div className={wrapperClasses} style={style}>
      {hasLabel ? (
        <label htmlFor={inputId} className={rowClasses}>
          {inputEl}
          <span>{label}</span>
        </label>
      ) : (
        <span className={styles.controlWrap}>{inputEl}</span>
      )}
      {hasHelper ? (
        <p id={helperId} className={helperClasses}>
          {helperText}
        </p>
      ) : null}
    </div>
  );
}
