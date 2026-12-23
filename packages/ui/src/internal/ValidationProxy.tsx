"use client";

import type { RefObject } from "react";
import styles from "./ValidationProxy.module.css";

export interface ValidationProxyProps {
  required?: boolean;
  disabled?: boolean;
  filled: boolean;
  targetRef: RefObject<HTMLElement | null>;
}

/**
 * Visually hidden text input that participates in native HTML constraint
 * validation for button-backed controls (ModernSelect, ModernDateTimePicker).
 * Uses a no-op onChange instead of readOnly because readOnly disables validation.
 */
export function ValidationProxy({
  required = false,
  disabled = false,
  filled,
  targetRef,
}: ValidationProxyProps) {
  if (!required) return null;
  return (
    <input
      type="text"
      className={styles.proxy}
      aria-hidden="true"
      tabIndex={-1}
      required
      disabled={disabled}
      value={filled ? "1" : ""}
      data-validation-proxy="true"
      onChange={() => {}}
      onFocus={() => {
        targetRef.current?.focus();
      }}
    />
  );
}
