"use client";

import { Slot, Slottable } from "@radix-ui/react-slot";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, MouseEvent, ReactNode, Ref } from "react";
import { useModernUI } from "../../provider/ModernUIProvider";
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
  onClick,
  ref,
  ...rest
}: ModernIconButtonProps) {
  const { LinkComponent } = useModernUI();
  const isInert = disabled || loading;

  const classes = [
    styles.root,
    styles[tone],
    size === "small" ? styles.small : size === "large" ? styles.large : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  const resolvedRel = target === "_blank" && !rel ? "noopener noreferrer" : rel;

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

  if (asChild) {
    const slotProps = {
      ...(rest as Record<string, unknown>),
      ref,
      className: classes,
      "aria-label": label,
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
        <Slottable>{children}</Slottable>
        {spinnerNode}
      </Slot>
    );
  }

  if (href !== undefined) {
    const anchorProps: AnchorHTMLAttributes<HTMLAnchorElement> & {
      ref?: Ref<HTMLAnchorElement>;
    } = {
      ...(rest as AnchorHTMLAttributes<HTMLAnchorElement>),
      ref: ref as Ref<HTMLAnchorElement>,
      className: classes,
      "aria-label": label,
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
          {iconContent}
          {spinnerNode}
        </LinkComponent>
      );
    }

    return (
      <a {...anchorProps}>
        {iconContent}
        {spinnerNode}
      </a>
    );
  }

  return (
    <button
      {...rest}
      ref={ref as Ref<HTMLButtonElement>}
      type={type}
      disabled={isInert}
      aria-label={label}
      aria-busy={loading || undefined}
      className={classes}
      onClick={handleInertClick as unknown as ButtonHTMLAttributes<HTMLButtonElement>["onClick"]}
    >
      {iconContent}
      {spinnerNode}
    </button>
  );
}

export default ModernIconButton;
