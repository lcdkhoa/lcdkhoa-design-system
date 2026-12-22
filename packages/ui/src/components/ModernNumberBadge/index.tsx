import type { HTMLAttributes, Ref } from "react";
import styles from "./ModernNumberBadge.module.css";

export interface ModernNumberBadgeProps extends HTMLAttributes<HTMLSpanElement> {
  n: number;
  size?: number;
  ref?: Ref<HTMLSpanElement>;
}

export function ModernNumberBadge({
  n,
  size = 26,
  className,
  style,
  ref,
  ...rest
}: ModernNumberBadgeProps) {
  const classes = [styles.root, className ?? ""].filter(Boolean).join(" ");

  return (
    <span
      {...rest}
      ref={ref}
      aria-hidden="true"
      className={classes}
      style={{
        width: size,
        height: size,
        fontSize: size * 0.5,
        ...style,
      }}
    >
      {n}
    </span>
  );
}
