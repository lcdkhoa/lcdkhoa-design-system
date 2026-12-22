"use client";

import { useId, type HTMLAttributes, type ReactNode, type Ref } from "react";
import { hasContent } from "../../internal/hasContent";
import { ModernRadio } from "../ModernRadio";
import styles from "./ModernRadioGroup.module.css";

export interface ModernRadioOption {
  value: string;
  label: ReactNode;
  description?: ReactNode;
  disabled?: boolean;
}

export interface ModernRadioGroupProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "onChange" | "defaultValue"
> {
  options: ModernRadioOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  name?: string;
  label?: ReactNode;
  row?: boolean;
  size?: "small" | "medium";
  required?: boolean;
  disabled?: boolean;
  error?: boolean;
  helperText?: ReactNode;
  /** Focuses the option matching `value`/`defaultValue` if enabled, otherwise the first enabled option. */
  ref?: Ref<HTMLInputElement>;
}

export function ModernRadioGroup({
  options,
  value,
  defaultValue,
  onChange,
  name,
  label,
  row = false,
  size = "medium",
  required = false,
  disabled = false,
  error = false,
  helperText,
  ref,
  id,
  className,
  style,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  "aria-describedby": ariaDescribedBy,
  ...rest
}: ModernRadioGroupProps) {
  const generatedId = useId();
  const groupId = id ?? generatedId;
  const groupName = name ?? `${groupId}-radio`;
  const isControlled = value !== undefined;

  const hasLabel = hasContent(label);
  const hasHelper = hasContent(helperText);
  const labelId = hasLabel ? `${groupId}-label` : undefined;
  const helperId = hasHelper ? `${groupId}-helper-text` : undefined;
  const groupLabelledBy = ariaLabelledBy ?? labelId;
  const describedBy = [ariaDescribedBy, helperId].filter(Boolean).join(" ") || undefined;

  const rootClasses = [styles.root, className ?? ""].filter(Boolean).join(" ");
  const labelClasses = [styles.label, error ? styles.labelError : ""].filter(Boolean).join(" ");
  const groupClasses = [styles.group, row ? styles.row : ""].filter(Boolean).join(" ");
  const helperClasses = [styles.helperText, error ? styles.helperError : ""]
    .filter(Boolean)
    .join(" ");
  const descriptionClasses = [styles.description, size === "small" ? styles.descriptionSmall : ""]
    .filter(Boolean)
    .join(" ");

  const activeValue = isControlled ? value : defaultValue;
  const checkedIdx = options.findIndex((o) => o.value === activeValue && !(disabled || o.disabled));
  const firstEnabledIdx = options.findIndex((o) => !(disabled || o.disabled));
  const refTargetIdx = checkedIdx >= 0 ? checkedIdx : firstEnabledIdx;

  return (
    <div className={rootClasses} style={style}>
      {hasLabel ? (
        <span id={labelId} className={labelClasses}>
          {label}
          {required ? (
            <span aria-hidden="true" className={styles.asterisk}>
              *
            </span>
          ) : null}
        </span>
      ) : null}
      <div
        {...rest}
        id={groupId}
        role="radiogroup"
        aria-label={ariaLabel}
        aria-labelledby={groupLabelledBy}
        aria-describedby={describedBy}
        aria-required={required || undefined}
        aria-invalid={error || undefined}
        data-error={error ? "true" : undefined}
        className={groupClasses}
      >
        {options.map((option, index) => {
          const optDisabled = disabled || option.disabled;
          const descId = hasContent(option.description)
            ? `${groupId}-opt-${index}-desc`
            : undefined;
          return (
            <div key={option.value} className={styles.option}>
              <ModernRadio
                ref={index === refTargetIdx ? ref : undefined}
                name={groupName}
                value={option.value}
                label={option.label}
                size={size}
                required={required}
                disabled={optDisabled}
                aria-describedby={descId}
                checked={isControlled ? value === option.value : undefined}
                defaultChecked={!isControlled ? defaultValue === option.value : undefined}
                onChange={() => onChange?.(option.value)}
              />
              {hasContent(option.description) ? (
                <p id={descId} className={descriptionClasses}>
                  {option.description}
                </p>
              ) : null}
            </div>
          );
        })}
      </div>
      {hasHelper ? (
        <p id={helperId} className={helperClasses}>
          {helperText}
        </p>
      ) : null}
    </div>
  );
}
