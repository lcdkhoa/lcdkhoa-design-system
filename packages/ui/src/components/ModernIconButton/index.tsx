"use client";

import type { ButtonHTMLAttributes, MouseEvent, ReactNode, Ref } from "react";
import { ActionElement } from "../../internal/ActionElement";
import styles from "./ModernIconButton.module.css";

export interface ModernIconButtonProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "color" | "aria-label"
> {
  label: string;
  children: ReactNode;
  size?: "small" | "medium" | "large";
  tone?: "neutral" | "primary" | "error" | "inherit";
  loading?: boolean;
  href?: string;
  target?: string;
  rel?: string;
  asChild?: boolean;
  ref?: Ref<HTMLButtonElement | HTMLAnchorElement>;
}

export function ModernIconButton({
  label,
  children,
  size = "medium",
  tone = "neutral",
  loading = false,
  href,
  target,
  rel,
  asChild = false,
  disabled = false,
  type = "button",
  className,
  tabIndex,
  role,
  onClick,
  ref,
  ...rest
}: ModernIconButtonProps) {
  const isInert = disabled || loading;

  const classes = [
    styles.root,
    styles[tone],
    size === "small" ? styles.small : size === "large" ? styles.large : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  const spinnerNode = loading ? (
    <span className={styles.spinnerOverlay} aria-hidden="true">
      <span className={styles.spinner} />
    </span>
  ) : null;

  const iconContent = loading ? (
    <span className={styles.hiddenIcon} aria-hidden="true">
      {children}
    </span>
  ) : (
    children
  );

  return (
    <ActionElement
      asChild={asChild}
      href={href}
      target={target}
      rel={rel}
      type={type}
      isInert={isInert}
      loading={loading}
      className={classes}
      ariaLabel={label}
      tabIndex={tabIndex}
      role={role}
      onClick={onClick as unknown as ((event: MouseEvent<HTMLElement>) => void) | undefined}
      ref={ref}
      rest={rest as Record<string, unknown>}
      content={
        <>
          {iconContent}
          {spinnerNode}
        </>
      }
      slottedChild={children}
      slotEnd={spinnerNode}
      transformSlottedChildren={
        loading
          ? (inner) => (
              <span className={styles.hiddenIcon} aria-hidden="true">
                {inner}
              </span>
            )
          : undefined
      }
    />
  );
}
