"use client";

import type { ComponentType, HTMLAttributes, Ref } from "react";
import AlertIcon from "../../icons/AlertIcon";
import CheckCircleIcon from "../../icons/CheckCircleIcon";
import InfoIcon from "../../icons/InfoIcon";
import XIcon from "../../icons/XIcon";
import type { IconProps } from "../../icons/types";
import { useModernUI } from "../../provider/ModernUIProvider";
import { ModernIconButton } from "../ModernIconButton";
import styles from "./ModernAlert.module.css";

export type ModernAlertSeverity = "success" | "error" | "warning" | "info";

const SEVERITY_ICON: Record<ModernAlertSeverity, ComponentType<IconProps>> = {
  success: CheckCircleIcon,
  error: XIcon,
  warning: AlertIcon,
  info: InfoIcon,
};

export interface ModernAlertProps extends HTMLAttributes<HTMLDivElement> {
  severity?: ModernAlertSeverity;
  onClose?: () => void;
  hideIcon?: boolean;
  ref?: Ref<HTMLDivElement>;
}

export function ModernAlert({
  severity = "info",
  onClose,
  hideIcon = false,
  className,
  children,
  ref,
  ...rest
}: ModernAlertProps) {
  const { messages } = useModernUI();
  const Icon = SEVERITY_ICON[severity];
  const classes = [styles.root, styles[severity], className ?? ""].filter(Boolean).join(" ");

  return (
    <div {...rest} ref={ref} role="alert" data-severity={severity} className={classes}>
      {!hideIcon && (
        <span className={styles.icon} aria-hidden="true">
          <Icon size={18} />
        </span>
      )}
      <div className={styles.content}>{children}</div>
      {onClose && (
        <ModernIconButton
          label={messages.close}
          size="small"
          tone="inherit"
          onClick={onClose}
          className={styles.closeButton}
        >
          <XIcon size={16} />
        </ModernIconButton>
      )}
    </div>
  );
}
