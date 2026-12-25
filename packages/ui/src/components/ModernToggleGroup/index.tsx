"use client";

import {
  useId,
  useRef,
  type CSSProperties,
  type FocusEventHandler,
  type ReactNode,
  type Ref,
} from "react";
import styles from "./ModernToggleGroup.module.css";

export interface ModernToggleOption {
  value: string;
  label: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
  "aria-label"?: string;
}

interface ModernToggleGroupCommonProps {
  options: ModernToggleOption[];
  name?: string;
  size?: "small" | "medium";
  fullWidth?: boolean;
  disabled?: boolean;
  required?: boolean;
  id?: string;
  ref?: Ref<HTMLInputElement>;
  onBlur?: FocusEventHandler<HTMLDivElement>;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  className?: string;
  style?: CSSProperties;
}

export type ModernToggleGroupProps = ModernToggleGroupCommonProps &
  (
    | {
        multiple?: false;
        value?: string;
        defaultValue?: string;
        onChange?: (value: string) => void;
      }
    | {
        multiple: true;
        value?: string[];
        defaultValue?: string[];
        onChange?: (value: string[]) => void;
      }
  );

export function ModernToggleGroup(props: ModernToggleGroupProps) {
  const {
    options,
    name,
    size = "medium",
    fullWidth = false,
    disabled = false,
    required = false,
    id,
    ref,
    onBlur,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledBy,
    "aria-describedby": ariaDescribedBy,
    className,
    style,
  } = props;

  const isMultiple = props.multiple === true;
  const generatedId = useId();
  const groupId = id ?? generatedId;
  const groupName = name ?? `${groupId}-toggle`;
  const groupRef = useRef<HTMLDivElement | null>(null);

  const isControlled = props.value !== undefined;
  const selectedSet = isMultiple
    ? new Set(isControlled ? props.value : (props.defaultValue ?? []))
    : null;

  const checkedIdx = isMultiple
    ? options.findIndex((o) => selectedSet!.has(o.value) && !(disabled || o.disabled))
    : options.findIndex(
        (o) =>
          o.value === (isControlled ? props.value : props.defaultValue) &&
          !(disabled || o.disabled),
      );
  const firstEnabledIdx = options.findIndex((o) => !(disabled || o.disabled));
  const refTargetIdx = checkedIdx >= 0 ? checkedIdx : firstEnabledIdx;

  const handleBlur: FocusEventHandler<HTMLDivElement> = (event) => {
    if (event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget)) {
      return;
    }
    onBlur?.(event);
  };

  const rootClasses = [styles.root, fullWidth ? styles.fullWidth : "", className ?? ""]
    .filter(Boolean)
    .join(" ");
  const optionSizeClass = size === "small" ? styles.optionSmall : styles.optionMedium;

  return (
    <div
      ref={groupRef}
      id={groupId}
      role={isMultiple ? "group" : "radiogroup"}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      aria-describedby={ariaDescribedBy}
      aria-required={!isMultiple && required ? true : undefined}
      className={rootClasses}
      style={style}
      onBlur={handleBlur}
    >
      {options.map((option, index) => {
        const optDisabled = disabled || option.disabled;
        const checked = isMultiple
          ? isControlled
            ? selectedSet!.has(option.value)
            : undefined
          : isControlled
            ? props.value === option.value
            : undefined;
        const defaultChecked = !isControlled
          ? isMultiple
            ? selectedSet!.has(option.value)
            : props.defaultValue === option.value
          : undefined;

        return (
          <label key={option.value} className={`${styles.option} ${optionSizeClass}`}>
            <input
              ref={index === refTargetIdx ? ref : undefined}
              type={isMultiple ? "checkbox" : "radio"}
              name={groupName}
              value={option.value}
              checked={checked}
              defaultChecked={defaultChecked}
              disabled={optDisabled}
              required={!isMultiple ? required : undefined}
              aria-label={option["aria-label"]}
              className={styles.input}
              onChange={(event) => {
                if (isMultiple) {
                  let nextValues: string[];
                  if (isControlled) {
                    const current = new Set(props.value);
                    if (event.currentTarget.checked) {
                      current.add(option.value);
                    } else {
                      current.delete(option.value);
                    }
                    nextValues = options.filter((o) => current.has(o.value)).map((o) => o.value);
                  } else {
                    const inputs = Array.from(
                      groupRef.current?.querySelectorAll<HTMLInputElement>(
                        'input[type="checkbox"]',
                      ) ?? [],
                    );
                    const checkedValues = new Set(
                      inputs.filter((el) => el.checked).map((el) => el.value),
                    );
                    nextValues = options
                      .filter((o) => checkedValues.has(o.value))
                      .map((o) => o.value);
                  }
                  props.onChange?.(nextValues);
                } else {
                  props.onChange?.(option.value);
                }
              }}
            />
            <span className={styles.content}>
              {option.icon !== undefined && option.icon !== null && option.icon !== false ? (
                <span className={styles.icon} aria-hidden="true">
                  {option.icon}
                </span>
              ) : null}
              <span className={styles.label}>{option.label}</span>
            </span>
          </label>
        );
      })}
    </div>
  );
}
