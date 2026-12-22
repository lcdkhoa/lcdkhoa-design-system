"use client";

import { Slot, Slottable } from "@radix-ui/react-slot";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, MouseEvent, ReactNode, Ref } from "react";
import ArrowIcon from "../../icons/ArrowIcon";
import { useModernUI } from "../../provider/ModernUIProvider";
import styles from "./ModernButton.module.css";

export type ModernButtonVariant = "primary" | "secondary" | "ghost" | "son" | "straw" | "danger";

export interface ModernButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "color"> {
  buttonVariant?: ModernButtonVariant;
  size?: "small" | "medium" | "large";
  startIcon?: ReactNode;
  endIcon?: ReactNode;
  withArrow?: boolean;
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
  onClick,
  children,
  ref,
  ...rest
}: ModernButtonProps) {
  const { LinkComponent } = useModernUI();
  const isInert = disabled || loading;

  const classes = [
    styles.root,
    styles[buttonVariant],
    size === "small" ? styles.small : size === "large" ? styles.large : "",
    fullWidth ? styles.fullWidth : "",
    loading && loadingPosition === "center" ? styles.loadingCenter : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  const resolvedRel = target === "_blank" && !rel ? "noopener noreferrer" : rel;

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

  const handleInertClick = (event: MouseEvent<HTMLElement>) => {
    if (isInert) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    if (onClick) {
      (onClick as unknown as (e: MouseEvent<HTMLElement>) => void)(event);
    }
  };

  if (asChild) {
    const slotProps = {
      ...(rest as Record<string, unknown>),
      ref,
      className: classes,
      "data-variant": buttonVariant,
      "aria-busy": loading || undefined,
      "aria-disabled": isInert || undefined,
      tabIndex: isInert ? -1 : rest.tabIndex,
      href: isInert ? undefined : href,
      target,
      rel: resolvedRel,
      onClick: handleInertClick,
    };

    return (
      <Slot {...slotProps}>
        {startNode}
        <Slottable>{children}</Slottable>
        {endNode}
        {centerSpinner}
      </Slot>
    );
  }

  if (href !== undefined) {
    const anchorProps: AnchorHTMLAttributes<HTMLAnchorElement> & {
      ref?: Ref<HTMLAnchorElement>;
      "data-variant"?: ModernButtonVariant;
    } = {
      ...(rest as AnchorHTMLAttributes<HTMLAnchorElement>),
      ref: ref as Ref<HTMLAnchorElement>,
      className: classes,
      "data-variant": buttonVariant,
      "aria-busy": loading || undefined,
      "aria-disabled": isInert || undefined,
      tabIndex: isInert ? -1 : rest.tabIndex,
      href: isInert ? undefined : href,
      target,
      rel: resolvedRel,
      onClick: handleInertClick as unknown as AnchorHTMLAttributes<HTMLAnchorElement>["onClick"],
    };

    if (LinkComponent !== "a" && !isInert) {
      return (
        <LinkComponent {...anchorProps} href={href}>
          {startNode}
          {children}
          {endNode}
          {centerSpinner}
        </LinkComponent>
      );
    }

    return (
      <a {...anchorProps}>
        {startNode}
        {children}
        {endNode}
        {centerSpinner}
      </a>
    );
  }

  return (
    <button
      {...rest}
      ref={ref as Ref<HTMLButtonElement>}
      type={type}
      disabled={isInert}
      aria-busy={loading || undefined}
      data-variant={buttonVariant}
      className={classes}
      onClick={handleInertClick as unknown as ButtonHTMLAttributes<HTMLButtonElement>["onClick"]}
    >
      {startNode}
      {children}
      {endNode}
      {centerSpinner}
    </button>
  );
}

export default ModernButton;
