"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type ChangeEventHandler,
  type InputHTMLAttributes,
  type ReactNode,
  type Ref,
  type TextareaHTMLAttributes,
} from "react";
import EyeIcon from "../../icons/EyeIcon";
import EyeOffIcon from "../../icons/EyeOffIcon";
import SearchIcon from "../../icons/SearchIcon";
import XIcon from "../../icons/XIcon";
import { FieldShell } from "../../internal/FieldShell";
import { hasContent } from "../../internal/hasContent";
import { mergeRefs } from "../../internal/mergeRefs";
import { useModernUI } from "../../provider/ModernUIProvider";
import { ModernHelpTooltip } from "../ModernHelpTooltip";
import { ModernIconButton } from "../ModernIconButton";
import styles from "./ModernTextField.module.css";

export type ModernTextFieldKind = "text" | "textarea" | "password" | "search";
export type ModernTextFieldLabelPlacement = "floating" | "above";
export type ModernTextFieldLabelVariant = "field" | "compact";

export interface ModernTextFieldProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "size" | "onChange" | "color"
> {
  kind?: ModernTextFieldKind;
  size?: "small" | "medium";
  label?: ReactNode;
  labelPlacement?: ModernTextFieldLabelPlacement;
  labelVariant?: ModernTextFieldLabelVariant;
  hint?: ReactNode;
  headerAction?: ReactNode;
  error?: boolean;
  helperText?: ReactNode;
  fullWidth?: boolean;
  startAdornment?: ReactNode;
  endAdornment?: ReactNode;
  rows?: number;
  minRows?: number;
  maxRows?: number;
  resize?: "none" | "vertical" | "horizontal" | "both";
  onClear?: () => void;
  onChange?: ChangeEventHandler<HTMLInputElement | HTMLTextAreaElement>;
  ref?: Ref<HTMLInputElement | HTMLTextAreaElement>;
}

const ALWAYS_FLOATED_TYPES = new Set(["date", "time", "datetime-local", "month", "week"]);

export function ModernTextField({
  kind = "text",
  size = "medium",
  label,
  labelPlacement = "floating",
  labelVariant = "field",
  hint,
  headerAction,
  error = false,
  helperText,
  fullWidth = false,
  startAdornment,
  endAdornment,
  rows,
  minRows,
  maxRows,
  resize = "vertical",
  onClear,
  onChange,
  ref,
  id,
  className,
  style,
  required,
  disabled,
  placeholder,
  type,
  value,
  defaultValue,
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
  ...rest
}: ModernTextFieldProps) {
  const { messages } = useModernUI();
  const generatedId = useId();
  const fieldId = id ?? generatedId;

  const controlRef = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const isControlled = value !== undefined;
  const [uncontrolledHasValue, setUncontrolledHasValue] = useState(
    () => defaultValue !== undefined && defaultValue !== null && String(defaultValue).length > 0,
  );

  const mergedRef = useMemo(() => mergeRefs(controlRef, ref), [ref]);

  const hasLabel = hasContent(label);
  const hasHint = hasContent(hint);
  const hasHeaderAction = hasContent(headerAction);
  const isAbove = hasLabel && labelPlacement === "above";
  const isFloating = hasLabel && labelPlacement === "floating";
  const hasHelper = hasContent(helperText);
  const helperId = hasHelper ? `${fieldId}-helper-text` : undefined;
  const describedBy = [ariaDescribedBy, helperId].filter(Boolean).join(" ") || undefined;
  const resolvedInvalid = error ? true : ariaInvalid;

  const syncTextareaHeight = useCallback(() => {
    if (kind !== "textarea" || rows !== undefined) return;
    const el = controlRef.current;
    if (!(el instanceof HTMLTextAreaElement)) return;

    const cs = window.getComputedStyle(el);
    const lineHeight = Number.parseFloat(cs.lineHeight) || 24.4375;
    const padTop = Number.parseFloat(cs.paddingTop) || 0;
    const padBottom = Number.parseFloat(cs.paddingBottom) || 0;
    const minR = minRows ?? (maxRows !== undefined ? 1 : 3);
    const minHeight = minR * lineHeight + padTop + padBottom;

    el.style.height = "auto";
    let nextHeight = Math.max(el.scrollHeight, minHeight);
    if (maxRows !== undefined) {
      const maxHeight = maxRows * lineHeight + padTop + padBottom;
      nextHeight = Math.min(nextHeight, maxHeight);
    }
    el.style.height = `${nextHeight}px`;
  }, [kind, rows, minRows, maxRows]);

  useLayoutEffect(() => {
    syncTextareaHeight();
  }, [syncTextareaHeight, value]);

  // Recalculate textarea height on width change (incl. mounted hidden -> shown) without loops.
  useEffect(() => {
    if (kind !== "textarea" || rows !== undefined) return;
    const el = controlRef.current;
    if (!(el instanceof HTMLTextAreaElement) || typeof ResizeObserver === "undefined") return;

    let lastWidth = el.getBoundingClientRect().width;
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const nextWidth = entry.contentRect.width;
      if (nextWidth !== lastWidth) {
        lastWidth = nextWidth;
        syncTextareaHeight();
      }
    });
    observer.observe(el);
    return () => {
      observer.disconnect();
    };
  }, [kind, rows, syncTextareaHeight]);

  // Sync uncontrolled search clear button when a form library (e.g. react-hook-form) sets el.value via ref.
  useEffect(() => {
    if (kind !== "search" || isControlled) return;
    const el = controlRef.current;
    if (el && el.value.length > 0) {
      setUncontrolledHasValue(true);
    }
  }, [kind, isControlled]);

  // Keep uncontrolled search clear button and auto-growing textarea synced on native form reset.
  useEffect(() => {
    const el = controlRef.current;
    const form = el?.form;
    if (!form) return;
    if (!(kind === "search" && !isControlled) && !(kind === "textarea" && rows === undefined)) {
      return;
    }

    let timer: ReturnType<typeof setTimeout> | undefined;
    const handleReset = () => {
      if (kind === "search" && !isControlled) {
        setUncontrolledHasValue(
          defaultValue !== undefined && defaultValue !== null && String(defaultValue).length > 0,
        );
      }
      if (kind === "textarea" && rows === undefined) {
        timer = setTimeout(syncTextareaHeight, 0);
      }
    };
    form.addEventListener("reset", handleReset);
    return () => {
      form.removeEventListener("reset", handleReset);
      if (timer !== undefined) clearTimeout(timer);
    };
  }, [kind, isControlled, defaultValue, rows, syncTextareaHeight]);

  const handleChange = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (!isControlled && kind === "search") {
      setUncontrolledHasValue(event.target.value.length > 0);
    }
    syncTextareaHeight();
    onChange?.(event);
  };

  const handleClearSearch = () => {
    const el = controlRef.current;
    if (!isControlled && el instanceof HTMLInputElement) {
      const descriptor = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value");
      descriptor?.set?.call(el, "");
      el.dispatchEvent(new Event("input", { bubbles: true }));
      setUncontrolledHasValue(false);
    }
    onClear?.();
    el?.focus();
  };

  const hasSearchValue = isControlled
    ? typeof value === "string"
      ? value.length > 0
      : String(value ?? "").length > 0
    : uncontrolledHasValue;

  const resolvedStart = hasContent(startAdornment) ? (
    startAdornment
  ) : kind === "search" ? (
    <SearchIcon size={20} />
  ) : undefined;

  let resolvedEnd: ReactNode = hasContent(endAdornment) ? endAdornment : undefined;
  if (kind === "password") {
    resolvedEnd = (
      <ModernIconButton
        label={messages.togglePassword}
        size="small"
        disabled={disabled}
        aria-pressed={showPassword}
        className={styles.adornmentButton}
        onClick={() => setShowPassword((prev) => !prev)}
      >
        {showPassword ? <EyeOffIcon size={20} /> : <EyeIcon size={20} />}
      </ModernIconButton>
    );
  } else if (kind === "search" && onClear && hasSearchValue) {
    resolvedEnd = (
      <ModernIconButton
        label={messages.clearSearch}
        size="small"
        disabled={disabled}
        className={styles.adornmentButton}
        onClick={handleClearSearch}
      >
        <XIcon size={20} />
      </ModernIconButton>
    );
  }

  // Space placeholder lets pure-CSS :placeholder-shown detect empty floating inputs.
  const inputPlaceholder = isFloating ? (placeholder ?? " ") : placeholder;
  const resolvedType =
    kind === "password" ? (showPassword ? "text" : "password") : kind === "search" ? "text" : type;
  const alwaysFloated = resolvedType !== undefined && ALWAYS_FLOATED_TYPES.has(resolvedType);

  const rootClasses = [styles.root, fullWidth ? styles.fullWidth : "", className ?? ""]
    .filter(Boolean)
    .join(" ");
  const aboveRowClasses = [styles.aboveRow, hasHeaderAction ? styles.aboveRowWithAction : ""]
    .filter(Boolean)
    .join(" ");
  const aboveLabelClasses = [
    styles.aboveLabel,
    labelVariant === "compact" ? styles.aboveLabelCompact : "",
    error ? styles.aboveLabelError : "",
  ]
    .filter(Boolean)
    .join(" ");
  const helperClasses = [styles.helperText, error ? styles.helperError : ""]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={rootClasses} style={style}>
      {isAbove ? (
        <div className={aboveRowClasses}>
          <div className={styles.aboveLabelGroup}>
            <label htmlFor={fieldId} className={aboveLabelClasses}>
              {label}
              {required ? (
                <span aria-hidden="true" className={styles.asterisk}>
                  *
                </span>
              ) : null}
            </label>
            {hasHint ? (
              <ModernHelpTooltip
                title={hint}
                variant="info"
                bare
                ariaLabel={
                  typeof label === "string"
                    ? messages.moreInfoAbout.replace("{field}", label)
                    : undefined
                }
              />
            ) : null}
          </div>
          {hasHeaderAction ? headerAction : null}
        </div>
      ) : null}

      <FieldShell
        id={fieldId}
        label={label}
        labelFloating={isFloating}
        alwaysFloated={alwaysFloated}
        required={required}
        size={size}
        fullWidth={fullWidth}
        multiline={kind === "textarea"}
        error={error}
        disabled={disabled}
        startAdornment={resolvedStart}
        endAdornment={resolvedEnd}
      >
        {kind === "textarea" ? (
          <textarea
            {...(rest as TextareaHTMLAttributes<HTMLTextAreaElement>)}
            ref={mergedRef}
            id={fieldId}
            required={required}
            disabled={disabled}
            placeholder={inputPlaceholder}
            rows={rows ?? minRows ?? 3}
            value={value}
            defaultValue={defaultValue}
            aria-invalid={resolvedInvalid}
            aria-describedby={describedBy}
            style={{ resize }}
            onChange={handleChange}
          />
        ) : (
          <input
            {...rest}
            ref={mergedRef}
            id={fieldId}
            type={resolvedType}
            required={required}
            disabled={disabled}
            placeholder={inputPlaceholder}
            value={value}
            defaultValue={defaultValue}
            aria-invalid={resolvedInvalid}
            aria-describedby={describedBy}
            onChange={handleChange}
          />
        )}
      </FieldShell>

      {hasHelper ? (
        <p id={helperId} className={helperClasses}>
          {helperText}
        </p>
      ) : null}
    </div>
  );
}
