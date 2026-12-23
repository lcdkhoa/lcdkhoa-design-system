"use client";

import { useId, useRef, type CSSProperties, type ReactNode } from "react";
import XIcon from "../../icons/XIcon";
import { hasContent } from "../../internal/hasContent";
import { ModalShell, ModalShellTitle, modalScrollRegionClass } from "../../internal/ModalShell";
import { useScrollableTabStop } from "../../internal/useScrollableTabStop";
import { useModernUI } from "../../provider/ModernUIProvider";
import { ModernIconButton } from "../ModernIconButton";
import styles from "./ModernFormDrawer.module.css";

export interface ModernFormDrawerProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  headerAction?: ReactNode;
  width?: number;
  className?: string;
  style?: CSSProperties;
}

export interface ModernDrawerSectionProps {
  title: ReactNode;
  children: ReactNode;
}

export function ModernFormDrawer({
  open,
  onClose,
  title,
  children,
  footer,
  headerAction,
  width = 520,
  className,
  style,
}: ModernFormDrawerProps) {
  const { messages } = useModernUI();
  const bodyRef = useRef<HTMLDivElement | null>(null);
  useScrollableTabStop(bodyRef);

  const frameClassName = [styles.frame, className ?? ""].filter(Boolean).join(" ");
  const mergedStyle = {
    "--lcd-drawer-width": `${width}px`,
    ...style,
  } as CSSProperties;
  const bodyClassName = [styles.body, modalScrollRegionClass].filter(Boolean).join(" ");

  return (
    <ModalShell
      open={open}
      onClose={onClose}
      layer="drawer"
      className={frameClassName}
      style={mergedStyle}
    >
      <div className={styles.header}>
        <ModalShellTitle className={styles.title}>{title}</ModalShellTitle>
        <div className={styles.headerActions}>
          {headerAction}
          <ModernIconButton size="medium" label={messages.close} onClick={onClose}>
            <XIcon size={20} />
          </ModernIconButton>
        </div>
      </div>
      <div ref={bodyRef} className={bodyClassName}>
        {children}
      </div>
      {hasContent(footer) ? <div className={styles.footer}>{footer}</div> : null}
    </ModalShell>
  );
}

export function ModernDrawerSection({ title, children }: ModernDrawerSectionProps) {
  const headingId = useId();
  return (
    <section className={styles.section} aria-labelledby={headingId}>
      <h3 id={headingId} className={styles.sectionTitle}>
        {title}
      </h3>
      <div className={styles.sectionBody}>{children}</div>
    </section>
  );
}
