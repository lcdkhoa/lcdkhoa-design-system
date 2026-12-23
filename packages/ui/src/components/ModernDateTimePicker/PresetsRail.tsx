"use client";

import {
  isPresetDisabled,
  isRangePresetDisabled,
  type DateTimePickerMode,
  type InternalDefaultPreset,
} from "./calendar";
import type { ModernDateTimePickerMessages } from "./messages";
import styles from "./ModernDateTimePicker.module.css";

export interface ModernDatePreset {
  label: string;
  get: () => Date;
}

export interface ModernDateRangePreset {
  label: string;
  getRange: () => [Date, Date | null];
}

export interface PresetsRailProps {
  mode: DateTimePickerMode;
  messages: ModernDateTimePickerMessages;
  minDateTime?: Date | null;
  maxDateTime?: Date | null;
  rangePresets?: ModernDateRangePreset[];
  customPresets?: ModernDatePreset[];
  defaultPresets?: InternalDefaultPreset[];
  onApplyDate: (date: Date) => void;
  onApplyRangePreset: (range: [Date, Date | null]) => void;
}

export function PresetsRail({
  mode,
  messages,
  minDateTime,
  maxDateTime,
  rangePresets,
  customPresets,
  defaultPresets,
  onApplyDate,
  onApplyRangePreset,
}: PresetsRailProps) {
  const hasRangePresets = mode === "date" && Boolean(rangePresets && rangePresets.length > 0);

  return (
    <div className={styles.presetsRail}>
      <span className={styles.presetsHeading}>{messages.quickPick}</span>
      {hasRangePresets
        ? rangePresets!.map((rp) => {
            const range = rp.getRange();
            const disabled = isRangePresetDisabled(range, minDateTime, maxDateTime);
            return (
              <button
                key={rp.label}
                type="button"
                disabled={disabled}
                className={styles.presetButton}
                onClick={() => onApplyRangePreset(rp.getRange())}
              >
                {rp.label}
              </button>
            );
          })
        : customPresets
          ? customPresets.map((p) => {
              const target = p.get();
              const disabled = isPresetDisabled(target, mode, minDateTime, maxDateTime);
              return (
                <button
                  key={p.label}
                  type="button"
                  disabled={disabled}
                  className={styles.presetButton}
                  onClick={() => onApplyDate(p.get())}
                >
                  {p.label}
                </button>
              );
            })
          : (defaultPresets ?? []).map((p) => {
              const target = p.get();
              const disabled = isPresetDisabled(target, mode, minDateTime, maxDateTime);
              return (
                <button
                  key={p.id}
                  type="button"
                  disabled={disabled}
                  className={styles.presetButton}
                  onClick={() => onApplyDate(p.get())}
                >
                  {messages[p.id]}
                </button>
              );
            })}
    </div>
  );
}
