"use client";

import { useId, type InputHTMLAttributes, type ReactNode, type Ref } from "react";
import { hasContent } from "../../internal/hasContent";
import styles from "./ModernRadio.module.css";

type NativeCheck = Omit<InputHTMLAttributes<HTMLInputElement>, "size" | "type" | "children">;

export interface ModernRadioProps extends NativeCheck {
  label?: ReactNode;
  size?: "small" | "medium";
  ref?: Ref<HTMLInputElement>;
}

export function ModernRadio({
  label,
  size = "medium",
  ref,
  id,
  className,
  style,
  disabled,
  ...rest
}: ModernRadioProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const hasLabel = hasContent(label);

  const inputClasses = [styles.input, size === "small" ? styles.small : ""]
    .filter(Boolean)
    .join(" ");

  const inputEl = (
    <input
      {...rest}
      ref={ref}
      id={inputId}
      type="radio"
      disabled={disabled}
      className={inputClasses}
    />
  );

  if (!hasLabel) {
    return (
      <span
        className={[styles.controlWrap, className ?? ""].filter(Boolean).join(" ")}
        style={style}
      >
        {inputEl}
      </span>
    );
  }

  const rowClasses = [
    styles.row,
    size === "small" ? styles.smallRow : "",
    disabled ? styles.disabledRow : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <label htmlFor={inputId} className={rowClasses} style={style}>
      {inputEl}
      <span>{label}</span>
    </label>
  );
}
