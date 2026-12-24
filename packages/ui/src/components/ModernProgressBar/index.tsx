"use client";

import type { HTMLAttributes, Ref } from "react";
import { useModernUI } from "../../provider/ModernUIProvider";
import styles from "./ModernProgressBar.module.css";

export interface ModernProgressBarProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  value?: number;
  tone?: "primary" | "success" | "warning" | "error";
  height?: number;
  label?: string;
  decorative?: boolean;
  ref?: Ref<HTMLDivElement>;
}

const TONE_CLASS = {
  primary: styles.tonePrimary,
  success: styles.toneSuccess,
  warning: styles.toneWarning,
  error: styles.toneError,
} as const;

function clampPercent(value: number): number {
  if (Number.isNaN(value)) return 0;
  return Math.min(100, Math.max(0, value));
}

/**
 * Linear determinate or indeterminate progress bar.
 */
export function ModernProgressBar({
  value,
  tone = "primary",
  height = 6,
  label,
  decorative = false,
  className,
  style,
  ref,
  "aria-label": ariaLabel,
  ...rest
}: ModernProgressBarProps) {
  const { messages } = useModernUI();
  const accessibleLabel = label ?? ariaLabel ?? messages.progress;
  const isDeterminate = value !== undefined;
  const clamped = isDeterminate ? clampPercent(value) : undefined;
  const rootClass = [styles.root, className ?? ""].filter(Boolean).join(" ");
  const fillClass = [styles.fill, TONE_CLASS[tone], isDeterminate ? "" : styles.indeterminate]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      {...rest}
      ref={ref}
      className={rootClass}
      style={{ height, ...style }}
      role={decorative ? undefined : "progressbar"}
      aria-label={decorative ? undefined : accessibleLabel}
      aria-hidden={decorative ? true : undefined}
      aria-valuemin={decorative || !isDeterminate ? undefined : 0}
      aria-valuemax={decorative || !isDeterminate ? undefined : 100}
      aria-valuenow={decorative || clamped === undefined ? undefined : Math.round(clamped)}
    >
      <div
        className={fillClass}
        style={clamped === undefined ? undefined : { width: `${clamped}%` }}
      />
    </div>
  );
}
