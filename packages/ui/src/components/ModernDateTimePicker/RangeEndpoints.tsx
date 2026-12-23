"use client";

import type { ModernLocale } from "../../provider/messages";
import { formatLocalized, type ModernDateRange } from "./calendar";
import type { ModernDateTimePickerMessages } from "./messages";
import styles from "./ModernDateTimePicker.module.css";

export interface RangeEndpointsProps {
  range: ModernDateRange;
  activeEnd: 0 | 1;
  locale: ModernLocale;
  messages: ModernDateTimePickerMessages;
  onSelectEnd: (end: 0 | 1) => void;
}

export function RangeEndpoints({
  range,
  activeEnd,
  locale,
  messages,
  onSelectEnd,
}: RangeEndpointsProps) {
  return (
    <div className={styles.rangeEndpoints}>
      {([0, 1] as const).map((i) => {
        const d = range[i];
        const kindLabel = i === 0 ? messages.start : messages.end;
        const dateText = d ? formatLocalized(d, "dd/MM/yyyy", locale) : null;
        const ariaLabel = dateText ? `${kindLabel}, ${dateText}` : kindLabel;
        return (
          <button
            key={i}
            type="button"
            aria-label={ariaLabel}
            aria-pressed={activeEnd === i}
            className={[
              styles.rangeEndpoint,
              d ? styles.rangeEndpointFilled : "",
              activeEnd === i ? styles.rangeEndpointActive : "",
            ]
              .filter(Boolean)
              .join(" ")}
            onClick={() => onSelectEnd(i)}
          >
            {dateText ?? kindLabel}
          </button>
        );
      })}
    </div>
  );
}
