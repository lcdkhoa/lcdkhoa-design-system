"use client";

import type { HTMLAttributes, MouseEvent, MouseEventHandler, ReactNode, Ref } from "react";
import SparkleIcon from "../../icons/SparkleIcon";
import XIcon from "../../icons/XIcon";
import { ActionElement } from "../../internal/ActionElement";
import { useModernUI } from "../../provider/ModernUIProvider";
import styles from "./ModernChip.module.css";

export type ChipTone =
  "neutral" | "success" | "warning" | "error" | "info" | "son" | "ultra" | "brand";

interface ModernChipBaseProps extends Omit<HTMLAttributes<HTMLElement>, "children" | "onClick"> {
  label: ReactNode;
  tone?: ChipTone;
  size?: "small" | "medium";
  icon?: ReactNode;
  selected?: boolean;
  disabled?: boolean;
  ref?: Ref<HTMLElement>;
}

interface ModernChipLinkProps extends ModernChipBaseProps {
  /** Renders the chip as a link through the provider's `LinkComponent`; cannot be combined with `onDelete`. */
  href: string;
  target?: string;
  rel?: string;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
  onDelete?: never;
  deleteLabel?: never;
}

interface ModernChipActionProps extends ModernChipBaseProps {
  href?: never;
  target?: never;
  rel?: never;
  onClick?: MouseEventHandler<HTMLButtonElement>;
  onDelete?: () => void;
  deleteLabel?: string;
}

export type ModernChipProps = ModernChipLinkProps | ModernChipActionProps;

export function ModernChip({
  label,
  tone = "neutral",
  size = "small",
  icon,
  selected,
  disabled = false,
  onClick,
  onDelete,
  deleteLabel,
  href,
  target,
  rel,
  className,
  ref,
  ...rest
}: ModernChipProps) {
  const { messages } = useModernUI();
  const resolvedIcon = icon ?? (tone === "ultra" ? <SparkleIcon size={15} /> : undefined);

  const rootClasses = [
    styles.root,
    styles[tone],
    size === "medium" ? styles.medium : styles.small,
    selected ? styles.selected : "",
    disabled ? styles.disabled : "",
    (href !== undefined && !disabled) || (href === undefined && Boolean(onClick) && !onDelete)
      ? styles.interactive
      : "",
    onDelete ? styles.withDelete : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  const resolvedDeleteLabel =
    deleteLabel ??
    messages.remove
      .replace("{label}", () => (typeof label === "string" ? label : ""))
      .replace(/\s+/g, " ")
      .trim();

  const iconNode = resolvedIcon ? (
    <span className={styles.icon} aria-hidden="true">
      {resolvedIcon}
    </span>
  ) : null;

  const labelNode = <span className={styles.label}>{label}</span>;

  const handleDelete = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    if (disabled) return;
    onDelete?.();
  };

  // `selected` only changes the look of a link, because a link is not a toggle.
  if (href !== undefined) {
    return (
      <ActionElement
        asChild={false}
        type="button"
        isInert={disabled}
        loading={false}
        href={href}
        target={target}
        rel={rel}
        role={rest.role}
        tabIndex={rest.tabIndex}
        className={rootClasses}
        onClick={onClick as unknown as ((event: MouseEvent<HTMLElement>) => void) | undefined}
        ref={ref as Ref<HTMLButtonElement | HTMLAnchorElement>}
        rest={{ ...rest, "data-tone": tone }}
        content={
          <>
            {iconNode}
            {labelNode}
          </>
        }
      />
    );
  }

  const handleButtonClick = onClick as MouseEventHandler<HTMLButtonElement> | undefined;

  if (onDelete) {
    return (
      <span
        {...rest}
        ref={ref as Ref<HTMLSpanElement>}
        data-tone={tone}
        data-disabled={disabled || undefined}
        className={rootClasses}
      >
        {onClick ? (
          <button
            type="button"
            disabled={disabled}
            aria-pressed={selected !== undefined ? selected : undefined}
            className={styles.mainButton}
            onClick={handleButtonClick}
          >
            {iconNode}
            {labelNode}
          </button>
        ) : (
          <span className={styles.staticContent}>
            {iconNode}
            {labelNode}
          </span>
        )}
        <button
          type="button"
          disabled={disabled}
          aria-label={resolvedDeleteLabel}
          className={styles.deleteButton}
          onClick={handleDelete}
        >
          <XIcon size={14} />
        </button>
      </span>
    );
  }

  if (onClick) {
    return (
      <button
        {...(rest as HTMLAttributes<HTMLButtonElement>)}
        ref={ref as Ref<HTMLButtonElement>}
        type="button"
        disabled={disabled}
        data-tone={tone}
        aria-pressed={selected !== undefined ? selected : undefined}
        className={rootClasses}
        onClick={handleButtonClick}
      >
        {iconNode}
        {labelNode}
      </button>
    );
  }

  return (
    <span
      {...rest}
      ref={ref as Ref<HTMLSpanElement>}
      data-tone={tone}
      data-disabled={disabled || undefined}
      className={rootClasses}
    >
      {iconNode}
      {labelNode}
    </span>
  );
}
