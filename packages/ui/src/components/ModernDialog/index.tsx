"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";
import XIcon from "../../icons/XIcon";
import { hasContent } from "../../internal/hasContent";
import { ModalShell, ModalShellTitle, modalScrollRegionClass } from "../../internal/ModalShell";
import { useScrollableTabStop } from "../../internal/useScrollableTabStop";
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
  className,
  style,
  contentClassName,
}: ModernDialogProps) {
  const { messages } = useModernUI();
  const bodyRef = useRef<HTMLDivElement | null>(null);
  useScrollableTabStop(bodyRef);

  const sizeVars: Record<string, string> = {};
  if (width !== undefined) {
    sizeVars["--lcd-dialog-width"] = `${width}px`;
  }
  if (height !== undefined) {
    sizeVars["--lcd-dialog-height"] = `${height}px`;
  }

  const frameClassName = [
    styles.frame,
    width !== undefined ? styles.customWidth : MAX_WIDTH_CLASS[maxWidth],
    height !== undefined ? styles.customHeight : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  const mergedStyle = {
    ...sizeVars,
    ...style,
  } as CSSProperties;

  const bodyClassName = [styles.body, modalScrollRegionClass, contentClassName ?? ""]
    .filter(Boolean)
    .join(" ");

  return (
    <ModalShell
      open={open}
      onClose={onClose}
      layer="dialog"
      className={frameClassName}
      style={mergedStyle}
      dataAttrs={fullScreenBelow ? { "data-fullscreen-below": fullScreenBelow } : undefined}
    >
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
      <div ref={bodyRef} className={bodyClassName}>
        {children}
      </div>
      {hasContent(footer) ? <div className={styles.footer}>{footer}</div> : null}
    </ModalShell>
  );
}
