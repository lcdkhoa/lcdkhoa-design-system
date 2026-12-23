"use client";

import type { RefObject } from "react";
import type { ModernDateTimePickerMessages } from "./messages";
import { TimeWheel, type TimeWheelHandle } from "./TimeWheel";
import styles from "./TimeWheel.module.css";

const HOUR_LABELS = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, "0"));
const MIN_LABELS = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, "0"));
const AMPM_LABELS = ["AM", "PM"];

export interface TimeSectionProps {
  standalone: boolean;
  stacked: boolean;
  h12: number;
  h24: number;
  minutes: number;
  pm: number;
  messages: ModernDateTimePickerMessages;
  hourWheelRef: RefObject<TimeWheelHandle | null>;
  minWheelRef: RefObject<TimeWheelHandle | null>;
  ampmWheelRef: RefObject<TimeWheelHandle | null>;
  onChangeTime: (nextH24: number, nextMin: number) => void;
  alignTick?: number;
  onScrollActivity?: () => void;
}

export function TimeSection({
  standalone,
  stacked,
  h12,
  h24,
  minutes,
  pm,
  messages,
  hourWheelRef,
  minWheelRef,
  ampmWheelRef,
  onChangeTime,
  alignTick,
  onScrollActivity,
}: TimeSectionProps) {
  const rowH = standalone ? 44 : 34;
  const wcol = standalone ? 60 : 48;
  const apcol = standalone ? 54 : 46;

  return (
    <div
      className={[
        styles.timeSection,
        standalone ? styles.timeSectionStandalone : "",
        stacked ? styles.timeSectionStacked : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {standalone ? <div className={styles.timeTitle}>{messages.selectTime}</div> : null}
      {!standalone ? (
        <div
          className={styles.timeHeaders}
          style={{ gridTemplateColumns: `${wcol}px 14px ${wcol}px 10px ${apcol}px` }}
        >
          <span className={styles.timeHeadLabel}>{messages.hour}</span>
          <span />
          <span className={styles.timeHeadLabel}>{messages.minute}</span>
          <span />
          <span />
        </div>
      ) : null}
      <div
        className={styles.timeWheelsRow}
        style={{ gridTemplateColumns: `${wcol}px 14px ${wcol}px 10px ${apcol}px` }}
      >
        <div
          aria-hidden="true"
          className={styles.wheelBand}
          style={{ top: 22 + rowH * 2, height: rowH }}
        />
        <TimeWheel
          ref={hourWheelRef}
          labels={HOUR_LABELS}
          index={h12 - 1}
          onIndex={(i) => onChangeTime(((i + 1) % 12) + pm * 12, minutes)}
          rowH={rowH}
          colWidth={wcol}
          label={messages.hour}
          ariaIncrease={messages.increase.replace("{field}", messages.hour)}
          ariaDecrease={messages.decrease.replace("{field}", messages.hour)}
          alignTick={alignTick}
          onScrollActivity={onScrollActivity}
          cyclic
        />
        <span className={styles.wheelColon} aria-hidden="true">
          :
        </span>
        <TimeWheel
          ref={minWheelRef}
          labels={MIN_LABELS}
          index={minutes}
          onIndex={(i) => onChangeTime(h24, i)}
          rowH={rowH}
          colWidth={wcol}
          label={messages.minute}
          ariaIncrease={messages.increase.replace("{field}", messages.minute)}
          ariaDecrease={messages.decrease.replace("{field}", messages.minute)}
          pageStep={10}
          alignTick={alignTick}
          onScrollActivity={onScrollActivity}
          cyclic
        />
        <span />
        <TimeWheel
          ref={ampmWheelRef}
          labels={AMPM_LABELS}
          index={pm}
          onIndex={(i) => onChangeTime((h24 % 12) + i * 12, minutes)}
          rowH={rowH}
          colWidth={apcol}
          label={messages.ampm}
          ariaIncrease={messages.increase.replace("{field}", messages.ampm)}
          ariaDecrease={messages.decrease.replace("{field}", messages.ampm)}
          alignTick={alignTick}
          onScrollActivity={onScrollActivity}
        />
      </div>
    </div>
  );
}
