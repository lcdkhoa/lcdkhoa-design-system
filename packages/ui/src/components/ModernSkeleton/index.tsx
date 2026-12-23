import type { HTMLAttributes, Ref } from "react";
import styles from "./ModernSkeleton.module.css";

export interface ModernSkeletonProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: "rounded" | "circular";
  width?: number | string;
  height?: number | string;
  ref?: Ref<HTMLSpanElement>;
}

export function ModernSkeleton({
  variant = "rounded",
  width = "100%",
  height = 20,
  className,
  style,
  ref,
  ...rest
}: ModernSkeletonProps) {
  const classes = [styles.root, styles[variant], className ?? ""].filter(Boolean).join(" ");

  return (
    <span
      aria-hidden="true"
      {...rest}
      ref={ref}
      className={classes}
      style={{ width, height, ...style }}
    />
  );
}
