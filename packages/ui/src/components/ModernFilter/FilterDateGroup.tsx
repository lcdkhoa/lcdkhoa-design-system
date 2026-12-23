"use client";

import { useId, useMemo } from "react";
import { ModernDateTimePicker } from "../ModernDateTimePicker";
import {
  customValue,
  DATE_GROUP_PRESETS,
  matchPresetToken,
  presetValue,
  readDateGroup,
} from "./dateGroupValue";
import type { ModernFilterGroup } from "./filterValues";
import type { ModernFilterMessages } from "./messages";
import styles from "./ModernFilter.module.css";

export function FilterDateGroup({
  group,
  value,
  onChange,
  messages,
}: {
  group: Extract<ModernFilterGroup, { type: "dateRange" }>;
  value: string[];
  onChange: (next: string[]) => void;
  messages: ModernFilterMessages;
}) {
  const baseId = useId();
  const display = readDateGroup(value, new Date());

  const rangePresets = useMemo(
    () =>
      DATE_GROUP_PRESETS.map((preset) => ({
        label: messages[preset.messageKey],
        getRange: preset.getRange,
      })),
    [messages],
  );

  const handleRangePreset = (range: [Date, Date | null]) => {
    const token = matchPresetToken(range);
    if (token) {
      onChange(presetValue(token));
    } else {
      onChange(customValue(range[0], range[1]));
    }
  };

  const presetLabel = display.preset
    ? messages[DATE_GROUP_PRESETS.find((p) => p.token === display.preset)!.messageKey]
    : null;

  return (
    <div role="group" aria-label={group.label} className={styles.dateGroup}>
      <div className={styles.dateGrid}>
        <ModernDateTimePicker
          mode="date"
          size="small"
          labelPlacement="above"
          fullWidth
          label={messages.dateFrom}
          placeholder={messages.datePlaceholder}
          id={`${baseId}-from`}
          value={display.from}
          rangePresets={rangePresets}
          onRangePreset={handleRangePreset}
          onChange={(d) => onChange(customValue(d, display.to))}
          maxDateTime={display.to ?? undefined}
        />
        <ModernDateTimePicker
          mode="date"
          size="small"
          labelPlacement="above"
          fullWidth
          label={messages.dateTo}
          placeholder={messages.datePlaceholder}
          id={`${baseId}-to`}
          value={display.to}
          rangePresets={rangePresets}
          onRangePreset={handleRangePreset}
          onChange={(d) => onChange(customValue(display.from, d))}
          minDateTime={display.from ?? undefined}
        />
      </div>
      {presetLabel && <span className={styles.presetCaption}>{presetLabel}</span>}
    </div>
  );
}
