"use client";

import type { CSSProperties, ReactNode } from "react";
import XIcon from "../../icons/XIcon";
import { hasContent } from "../../internal/hasContent";
import { ModalShell, ModalShellBody, ModalShellTitle } from "../../internal/ModalShell";
import srOnlyStyles from "../../internal/srOnly.module.css";
import { useModernUI } from "../../provider/ModernUIProvider";
import { ModernIconButton } from "../ModernIconButton";
import styles from "./ModernDialog.module.css";

export interface ModernDialogProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  icon?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  showClose?: boolean;
  maxWidth?: "xs" | "sm" | "md" | "lg";
  width?: number;
  height?: number;
  fullScreenBelow?: "sm" | "md";
  /** Covers the whole screen at every viewport width. Takes precedence over `maxWidth`, `width`, `height` and `fullScreenBelow`. */
  fullScreen?: boolean;
  /** Hides the header bar, so neither `icon` nor the close button is rendered. The title still names the dialog for assistive technology, and the content must contain a visible close button. */
  hideHeader?: boolean;
  className?: string;
  style?: CSSProperties;
  contentClassName?: string;
}

const MAX_WIDTH_CLASS = {
  xs: styles.maxXs,
  sm: styles.maxSm,
  md: styles.maxMd,
  lg: styles.maxLg,
} as const;

export function ModernDialog({
  open,
  onClose,
  title,
  icon,
  children,
  footer,
  showClose = false,
  maxWidth = "xs",
  width,
  height,
  fullScreenBelow,
  fullScreen = false,
  hideHeader = false,
  className,
  style,
  contentClassName,
}: ModernDialogProps) {
  const { messages } = useModernUI();

  const sizeVars: Record<string, string> = {};
  if (!fullScreen) {
    if (width !== undefined) {
      sizeVars["--lcd-dialog-width"] = `${width}px`;
    }
    if (height !== undefined) {
      sizeVars["--lcd-dialog-height"] = `${height}px`;
    }
  }

  const frameClassName = (
    fullScreen
      ? [styles.frame, className ?? ""]
      : [
          styles.frame,
          width !== undefined ? styles.customWidth : MAX_WIDTH_CLASS[maxWidth],
          height !== undefined ? styles.customHeight : "",
          className ?? "",
        ]
  )
    .filter(Boolean)
    .join(" ");

  const mergedStyle = {
    ...sizeVars,
    ...style,
  } as CSSProperties;

  const dataAttrs = fullScreen
    ? { "data-fullscreen": "true" }
    : fullScreenBelow
      ? { "data-fullscreen-below": fullScreenBelow }
      : undefined;

  const bodyClassName = [styles.body, contentClassName ?? ""].filter(Boolean).join(" ");

  return (
    <ModalShell
      open={open}
      onClose={onClose}
      layer="dialog"
      className={frameClassName}
      style={mergedStyle}
      dataAttrs={dataAttrs}
    >
      {hideHeader ? (
        <ModalShellTitle className={srOnlyStyles.srOnly}>{title}</ModalShellTitle>
      ) : (
        <div className={styles.header}>
          {hasContent(icon) ? <span className={styles.icon}>{icon}</span> : null}
          <ModalShellTitle className={styles.title}>{title}</ModalShellTitle>
          {showClose ? (
            <ModernIconButton
              size="small"
              label={messages.close}
              onClick={onClose}
              className={styles.closeButton}
            >
              <XIcon size={18} />
            </ModernIconButton>
          ) : null}
        </div>
      )}
      <ModalShellBody className={bodyClassName}>{children}</ModalShellBody>
      {hasContent(footer) ? <div className={styles.footer}>{footer}</div> : null}
    </ModalShell>
  );
}
