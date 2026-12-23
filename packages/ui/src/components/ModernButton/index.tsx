"use client";

import type { ButtonHTMLAttributes, MouseEvent, ReactNode, Ref } from "react";
import ArrowIcon from "../../icons/ArrowIcon";
import { ActionElement } from "../../internal/ActionElement";
import styles from "./ModernButton.module.css";

export type ModernButtonVariant = "primary" | "secondary" | "ghost" | "son" | "straw" | "danger";

export interface ModernButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "color"> {
  buttonVariant?: ModernButtonVariant;
  size?: "small" | "medium" | "large";
  startIcon?: ReactNode;
  endIcon?: ReactNode;
  withArrow?: boolean;
  collapseLabel?: boolean;
  loading?: boolean;
  loadingPosition?: "start" | "center" | "end";
  fullWidth?: boolean;
  href?: string;
  target?: string;
  rel?: string;
  asChild?: boolean;
  ref?: Ref<HTMLButtonElement | HTMLAnchorElement>;
}

function Spinner() {
  return <span className={styles.spinner} aria-hidden="true" />;
}

export function ModernButton({
  buttonVariant = "primary",
  size = "medium",
  startIcon,
  endIcon,
  withArrow = false,
  collapseLabel = false,
  loading = false,
  loadingPosition = "center",
  fullWidth = false,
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
  children,
  ref,
  ...rest
}: ModernButtonProps) {
  const isInert = disabled || loading;
  const shouldCollapse = collapseLabel && Boolean(startIcon);

  const classes = [
    styles.root,
    styles[buttonVariant],
    size === "small" ? styles.small : size === "large" ? styles.large : "",
    fullWidth ? styles.fullWidth : "",
    shouldCollapse ? styles.collapseLabel : "",
    loading && loadingPosition === "center" ? styles.loadingCenter : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  const startNode =
    loading && loadingPosition === "start" ? (
      <span className={styles.startIcon}>
        <Spinner />
      </span>
    ) : startIcon ? (
      <span className={styles.startIcon}>{startIcon}</span>
    ) : null;

  const rawEndIcon = withArrow ? <ArrowIcon size={18} className={styles.arrow} /> : endIcon;
  const endNode =
    loading && loadingPosition === "end" ? (
      <span className={styles.endIcon}>
        <Spinner />
      </span>
    ) : rawEndIcon ? (
      <span className={styles.endIcon}>{rawEndIcon}</span>
    ) : null;

  const centerSpinner =
    loading && loadingPosition === "center" ? (
      <span className={styles.spinnerOverlay} aria-hidden="true">
        <Spinner />
      </span>
    ) : null;

  const labelContent = shouldCollapse ? <span className={styles.label}>{children}</span> : children;

  const content = (
    <>
      {startNode}
      {labelContent}
      {endNode}
      {centerSpinner}
    </>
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
      dataVariant={buttonVariant}
      tabIndex={tabIndex}
      role={role}
      onClick={onClick as unknown as ((event: MouseEvent<HTMLElement>) => void) | undefined}
      ref={ref}
      rest={rest as Record<string, unknown>}
      content={content}
      slottedChild={children}
      slotStart={startNode}
      slotEnd={
        <>
          {endNode}
          {centerSpinner}
        </>
      }
      transformSlottedChildren={
        shouldCollapse ? (inner) => <span className={styles.label}>{inner}</span> : undefined
      }
    />
  );
}
