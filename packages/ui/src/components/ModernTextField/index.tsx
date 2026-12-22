"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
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

function assignRef<T>(ref: Ref<T> | undefined, node: T | null) {
  if (typeof ref === "function") {
    ref(node);
  } else if (ref && "current" in ref) {
    (ref as { current: T | null }).current = node;
  }
}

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

  const setMergedRef = useCallback(
    (node: HTMLInputElement | HTMLTextAreaElement | null) => {
      controlRef.current = node;
      assignRef(ref, node);
    },
    [ref],
  );

  const hasLabel = label != null && label !== "";
  const isAbove = hasLabel && labelPlacement === "above";
  const isFloating = hasLabel && labelPlacement === "floating";
  const hasHelper = helperText != null && helperText !== "";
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

  // Keep uncontrolled search clear button synced on native form reset.
  useEffect(() => {
    if (kind !== "search" || isControlled) return;
    const el = controlRef.current;
    const form = el?.form;
    if (!form) return;
    const handleReset = () => {
      setUncontrolledHasValue(
        defaultValue !== undefined && defaultValue !== null && String(defaultValue).length > 0,
      );
    };
    form.addEventListener("reset", handleReset);
    return () => {
      form.removeEventListener("reset", handleReset);
    };
  }, [kind, isControlled, defaultValue]);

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
      el.value = "";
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

  const resolvedStart =
    startAdornment ?? (kind === "search" ? <SearchIcon size={20} /> : undefined);

  let resolvedEnd: ReactNode = endAdornment;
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
  const aboveRowClasses = [styles.aboveRow, headerAction ? styles.aboveRowWithAction : ""]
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
            {hint ? (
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
          {headerAction}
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
            ref={setMergedRef}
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
            ref={setMergedRef}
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
