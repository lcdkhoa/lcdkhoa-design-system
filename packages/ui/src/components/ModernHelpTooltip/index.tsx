"use client";

import type { ComponentType, CSSProperties, ReactNode, Ref } from "react";
import AlertCircleIcon from "../../icons/AlertCircleIcon";
import AlertIcon from "../../icons/AlertIcon";
import HelpIcon from "../../icons/HelpIcon";
import InfoIcon from "../../icons/InfoIcon";
import type { IconProps } from "../../icons/types";
import { Tooltip, type TooltipPlacement } from "../../internal/Tooltip";
import { useModernUI } from "../../provider/ModernUIProvider";
import styles from "./ModernHelpTooltip.module.css";

export type ModernTooltipPlacement = TooltipPlacement;
export type ModernHelpTooltipVariant = "help" | "info" | "warning" | "error";

export interface ModernHelpTooltipProps {
  title: ReactNode;
  variant?: ModernHelpTooltipVariant;
  size?: "small" | "medium";
  bare?: boolean;
  placement?: ModernTooltipPlacement;
  ariaLabel?: string;
  className?: string;
  style?: CSSProperties;
  id?: string;
  ref?: Ref<HTMLButtonElement>;
}

const VARIANT_ICON: Record<ModernHelpTooltipVariant, ComponentType<IconProps>> = {
  help: HelpIcon,
  info: InfoIcon,
  warning: AlertIcon,
  error: AlertCircleIcon,
};

export function ModernHelpTooltip({
  title,
  variant = "help",
  size = "small",
  bare = false,
  placement = "top",
  ariaLabel,
  className,
  style,
  id,
  ref,
}: ModernHelpTooltipProps) {
  const { messages } = useModernUI();
  const Icon = VARIANT_ICON[variant];
  const iconSize = bare ? 14 : size === "small" ? 16 : 20;

  const classes = [
    styles.trigger,
    styles[variant],
    bare ? styles.bare : styles[size],
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <Tooltip content={title} placement={placement} openOnClick keepOpenOnClick>
      <button
        ref={ref}
        id={id}
        type="button"
        aria-label={ariaLabel ?? messages.moreInfo}
        className={classes}
        style={style}
      >
        <Icon size={iconSize} />
      </button>
    </Tooltip>
  );
}
