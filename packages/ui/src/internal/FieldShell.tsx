"use client";

import type { ReactNode } from "react";
import { hasContent } from "./hasContent";
import styles from "./FieldShell.module.css";

export interface FieldShellProps {
  id: string;
  label?: ReactNode;
  labelFloating?: boolean;
  alwaysFloated?: boolean;
  floated?: boolean;
  active?: boolean;
  required?: boolean;
  size?: "small" | "medium";
  fullWidth?: boolean;
  multiline?: boolean;
  error?: boolean;
  disabled?: boolean;
  startAdornment?: ReactNode;
  endAdornment?: ReactNode;
  children: ReactNode;
}

/**
 * Internal bordered input shell shared by text fields, selects and date pickers.
 * Floats the label with pure CSS (:focus-within, :not(:placeholder-shown),
 * :autofill) so server-rendered and uncontrolled controls match before hydration.
 */
export function FieldShell({
  id,
  label,
  labelFloating = false,
  alwaysFloated = false,
  floated = false,
  active = false,
  required = false,
  size = "medium",
  fullWidth = false,
  multiline = false,
  error = false,
  disabled = false,
  startAdornment,
  endAdornment,
  children,
}: FieldShellProps) {
  const showFloatingLabel = labelFloating && hasContent(label);
  const hasStart = hasContent(startAdornment);
  const hasEnd = hasContent(endAdornment);

  const classes = [
    styles.root,
    size === "small" ? styles.small : "",
    fullWidth ? styles.fullWidth : "",
    multiline ? styles.multiline : "",
    error ? styles.error : "",
    disabled ? styles.disabled : "",
    hasStart ? styles.hasStart : "",
    hasEnd ? styles.hasEnd : "",
    showFloatingLabel ? styles.withFloatingLabel : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      className={classes}
      data-has-start={hasStart ? "true" : undefined}
      data-floated={alwaysFloated || floated ? "true" : undefined}
      data-active={active ? "true" : undefined}
      onClick={(event) => {
        if (disabled) return;
        const target = event.target as HTMLElement | null;
        if (!target || !event.currentTarget.contains(target)) return;
        const selection = window.getSelection();
        if (selection && !selection.isCollapsed) return;
        if (
          target.closest(
            'button, a, input, textarea, select, label, [role="button"], [role="switch"], [role="checkbox"], [role="radio"], [contenteditable]',
          )
        ) {
          return;
        }
        const control = event.currentTarget.querySelector<HTMLElement>(
          ':scope > input:not([type="hidden"]), :scope > textarea',
        );
        if (control && !control.matches(":disabled")) {
          control.focus();
        }
      }}
    >
      {showFloatingLabel ? (
        <label id={`${id}-label`} htmlFor={id} className={styles.label}>
          {label}
          {required ? (
            <span aria-hidden="true" className={styles.asterisk}>
              *
            </span>
          ) : null}
        </label>
      ) : null}

      {hasStart ? <span className={styles.startAdornment}>{startAdornment}</span> : null}

      {children}

      {hasEnd ? <span className={styles.endAdornment}>{endAdornment}</span> : null}

      <fieldset aria-hidden="true" className={styles.outline}>
        <legend className={styles.legend}>
          {showFloatingLabel ? (
            <span className={styles.legendLabel}>
              {label}
              {required ? "*" : null}
            </span>
          ) : (
            <span aria-hidden="true">&#8203;</span>
          )}
        </legend>
      </fieldset>
    </div>
  );
}
