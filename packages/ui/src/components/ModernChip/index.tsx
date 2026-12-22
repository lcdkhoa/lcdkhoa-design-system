"use client";

import type { HTMLAttributes, MouseEvent, MouseEventHandler, ReactNode, Ref } from "react";
import SparkleIcon from "../../icons/SparkleIcon";
import XIcon from "../../icons/XIcon";
import { useModernUI } from "../../provider/ModernUIProvider";
import styles from "./ModernChip.module.css";

export type ChipTone =
  "neutral" | "success" | "warning" | "error" | "info" | "son" | "ultra" | "brand";

export interface ModernChipProps extends Omit<HTMLAttributes<HTMLElement>, "children" | "onClick"> {
  label: ReactNode;
  tone?: ChipTone;
  size?: "small" | "medium";
  icon?: ReactNode;
  selected?: boolean;
  disabled?: boolean;
  onClick?: MouseEventHandler<HTMLButtonElement>;
  onDelete?: () => void;
  deleteLabel?: string;
  ref?: Ref<HTMLElement>;
}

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
    onClick && !onDelete ? styles.interactive : "",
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
            onClick={onClick}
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
        onClick={onClick}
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
