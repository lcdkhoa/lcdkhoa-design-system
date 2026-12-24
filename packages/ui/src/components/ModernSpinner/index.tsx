"use client";

import type { HTMLAttributes, Ref } from "react";
import { useModernUI } from "../../provider/ModernUIProvider";
import styles from "./ModernSpinner.module.css";

export interface ModernSpinnerProps extends HTMLAttributes<HTMLSpanElement> {
  size?: number;
  tone?: "primary" | "inherit";
  label?: string;
  decorative?: boolean;
  ref?: Ref<HTMLSpanElement>;
}

/**
 * Circular indeterminate spinner.
 */
export function ModernSpinner({
  size = 24,
  tone = "primary",
  label,
  decorative = false,
  className,
  style,
  ref,
  "aria-label": ariaLabel,
  ...rest
}: ModernSpinnerProps) {
  const { messages } = useModernUI();
  const accessibleLabel = label ?? ariaLabel ?? messages.loading;
  const strokeWidth = Math.max(2, size / 9);
  const rootClass = [styles.root, tone === "inherit" ? styles.inherit : "", className ?? ""]
    .filter(Boolean)
    .join(" ");

  return (
    <span
      {...rest}
      ref={ref}
      className={rootClass}
      style={{
        width: size,
        height: size,
        borderWidth: strokeWidth,
        ...style,
      }}
      role={decorative ? undefined : "progressbar"}
      aria-label={decorative ? undefined : accessibleLabel}
      aria-hidden={decorative ? true : undefined}
    />
  );
}
