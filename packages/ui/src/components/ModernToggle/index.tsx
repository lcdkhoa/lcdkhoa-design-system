"use client";

import { useId, type InputHTMLAttributes, type ReactNode, type Ref } from "react";
import { hasContent } from "../../internal/hasContent";
import styles from "./ModernToggle.module.css";

type NativeCheck = Omit<InputHTMLAttributes<HTMLInputElement>, "size" | "type" | "children">;

export interface ModernToggleProps extends NativeCheck {
  label?: ReactNode;
  labelPlacement?: "start" | "end";
  size?: "small" | "medium";
  width?: number | string;
  ref?: Ref<HTMLInputElement>;
}

export function ModernToggle({
  label,
  labelPlacement = "end",
  size = "medium",
  width,
  ref,
  id,
  className,
  style,
  disabled,
  ...rest
}: ModernToggleProps) {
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
      type="checkbox"
      role="switch"
      disabled={disabled}
      className={inputClasses}
    />
  );

  if (hasLabel) {
    const rowClasses = [
      styles.row,
      labelPlacement === "start" ? styles.rowStart : "",
      disabled ? styles.disabledRow : "",
      className ?? "",
    ]
      .filter(Boolean)
      .join(" ");
    return (
      <label
        htmlFor={inputId}
        className={rowClasses}
        style={width !== undefined ? { width, ...style } : style}
      >
        {inputEl}
        <span>{label}</span>
      </label>
    );
  }

  if (width !== undefined) {
    return (
      <span
        className={[styles.slot, className ?? ""].filter(Boolean).join(" ")}
        style={{ width, ...style }}
      >
        {inputEl}
      </span>
    );
  }

  return (
    <span className={[styles.slot, className ?? ""].filter(Boolean).join(" ")} style={style}>
      {inputEl}
    </span>
  );
}
