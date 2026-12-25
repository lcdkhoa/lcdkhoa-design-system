"use client";

import type { CSSProperties, ReactNode } from "react";
import XIcon from "../../icons/XIcon";
import { ModalShell, ModalShellBody, ModalShellTitle } from "../../internal/ModalShell";
import srOnlyStyles from "../../internal/srOnly.module.css";
import { useModernUI } from "../../provider/ModernUIProvider";
import { ModernIconButton } from "../ModernIconButton";
import styles from "./ModernDrawer.module.css";

export interface ModernDrawerProps {
  open: boolean;
  onClose: () => void;
  "aria-label": string;
  side?: "left" | "right";
  width?: number;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}

export function ModernDrawer({
  open,
  onClose,
  "aria-label": ariaLabel,
  side = "left",
  width = 280,
  children,
  className,
  style,
}: ModernDrawerProps) {
  const { messages } = useModernUI();

  const frameClassName = [
    styles.frame,
    side === "right" ? styles.right : styles.left,
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  const mergedStyle = {
    "--lcd-drawer-width": `${width}px`,
    ...style,
  } as CSSProperties;

  return (
    <ModalShell
      open={open}
      onClose={onClose}
      layer="drawer"
      className={frameClassName}
      style={mergedStyle}
    >
      <ModalShellTitle className={srOnlyStyles.srOnly}>{ariaLabel}</ModalShellTitle>
      <ModernIconButton
        size="medium"
        label={messages.close}
        className={styles.closeButton}
        onClick={onClose}
      >
        <XIcon size={24} />
      </ModernIconButton>
      <ModalShellBody className={styles.body}>{children}</ModalShellBody>
    </ModalShell>
  );
}
