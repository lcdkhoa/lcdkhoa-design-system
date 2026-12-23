"use client";

import { ModernButton } from "../ModernButton";
import type { ModernDateTimePickerMessages } from "./messages";
import styles from "./ModernDateTimePicker.module.css";

export interface PickerFooterProps {
  kind: "default" | "time";
  showToday: boolean;
  displayText: string;
  messages: ModernDateTimePickerMessages;
  onClear: () => void;
  onToday: () => void;
  onDone: () => void;
  onCancel: () => void;
}

export function PickerFooter({
  kind,
  showToday,
  displayText,
  messages,
  onClear,
  onToday,
  onDone,
  onCancel,
}: PickerFooterProps) {
  return (
    <div className={styles.footer}>
      <span className={styles.footerSummary}>
        {displayText ? (
          <>
            {messages.selected}: <strong className={styles.footerValue}>{displayText}</strong>
          </>
        ) : (
          messages.none
        )}
      </span>
      <div className={styles.footerActions}>
        {kind === "time" ? (
          <>
            <ModernButton buttonVariant="ghost" size="small" onClick={onCancel}>
              {messages.cancel}
            </ModernButton>
            <ModernButton buttonVariant="primary" size="small" onClick={onDone}>
              {messages.save}
            </ModernButton>
          </>
        ) : (
          <>
            <ModernButton buttonVariant="ghost" size="small" onClick={onClear}>
              {messages.clear}
            </ModernButton>
            {showToday ? (
              <ModernButton buttonVariant="ghost" size="small" onClick={onToday}>
                {messages.today}
              </ModernButton>
            ) : null}
            <ModernButton buttonVariant="primary" size="small" onClick={onDone}>
              {messages.done}
            </ModernButton>
          </>
        )}
      </div>
    </div>
  );
}
