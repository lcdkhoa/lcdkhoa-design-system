"use client";

import type { HTMLAttributes, Ref } from "react";
import CheckCircleIcon from "../../icons/CheckCircleIcon";
import { useModernUI } from "../../provider/ModernUIProvider";
import styles from "./ModernSaveStatus.module.css";

export interface ModernSaveStatusProps extends HTMLAttributes<HTMLDivElement> {
  dirty: boolean;
  savedAt?: string | null;
  ref?: Ref<HTMLDivElement>;
}

export function ModernSaveStatus({
  dirty,
  savedAt,
  className,
  ref,
  ...rest
}: ModernSaveStatusProps) {
  const { messages } = useModernUI();
  const classes = [styles.root, className ?? ""].filter(Boolean).join(" ");

  if (dirty) {
    return (
      <div {...rest} ref={ref} className={classes} data-state="dirty">
        <span className={styles.dot} aria-hidden="true" />
        <span className={styles.dirtyText}>{messages.unsaved}</span>
      </div>
    );
  }

  return (
    <div {...rest} ref={ref} className={classes} data-state="saved">
      <CheckCircleIcon size={16} className={styles.savedIcon} />
      <span className={styles.savedText}>
        {savedAt ? messages.savedAt.replace("{time}", () => savedAt) : messages.synced}
      </span>
    </div>
  );
}
