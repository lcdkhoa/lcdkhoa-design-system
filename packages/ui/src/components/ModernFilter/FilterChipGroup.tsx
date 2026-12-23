"use client";

import { useState } from "react";
import CheckIcon from "../../icons/CheckIcon";
import { ModernTextField } from "../ModernTextField";
import type { ModernFilterGroup } from "./filterValues";
import type { ModernFilterMessages } from "./messages";
import styles from "./ModernFilter.module.css";

function normalizeForSearch(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "d")
    .toLowerCase();
}

export function FilterChipGroup({
  group,
  value,
  onChange,
  messages,
}: {
  group: Extract<ModernFilterGroup, { type: "multiselect" | "single" }>;
  value: string[];
  onChange: (next: string[]) => void;
  messages: ModernFilterMessages;
}) {
  const [needle, setNeedle] = useState("");
  const [pinnedValues, setPinnedValues] = useState<ReadonlySet<string>>(() => new Set());

  const updateNeedle = (nextNeedle: string) => {
    setNeedle(nextNeedle);
    setPinnedValues(new Set(value));
  };

  const searchable = group.type === "multiselect" && group.searchable === true;
  const trimmed = needle.trim();
  const normalizedNeedle = normalizeForSearch(trimmed);

  const visible =
    !searchable || normalizedNeedle.length === 0
      ? group.options
      : group.options.filter(
          (option) =>
            value.includes(option.value) ||
            pinnedValues.has(option.value) ||
            normalizeForSearch(option.label).includes(normalizedNeedle) ||
            (option.searchText !== undefined &&
              normalizeForSearch(option.searchText).includes(normalizedNeedle)),
        );

  const toggle = (optionValue: string) => {
    const isOn = value.includes(optionValue);
    if (group.type === "single") {
      onChange(isOn ? [] : [optionValue]);
      return;
    }
    onChange(isOn ? value.filter((v) => v !== optionValue) : [...value, optionValue]);
  };

  return (
    <div role="group" aria-label={group.label}>
      {searchable && (
        <div className={styles.searchWrap}>
          <ModernTextField
            kind="search"
            size="small"
            fullWidth
            aria-label={messages.searchInGroup}
            placeholder={messages.searchInGroup}
            value={needle}
            onChange={(e) => updateNeedle(e.target.value)}
            onClear={() => updateNeedle("")}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
              }
            }}
          />
        </div>
      )}

      <div className={styles.chips}>
        {visible.map((option) => {
          const selected = value.includes(option.value);
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={selected}
              onClick={() => toggle(option.value)}
              className={`${styles.chip} ${selected ? styles.chipSelected : ""}`}
            >
              {selected && <CheckIcon size={13} aria-hidden="true" className={styles.chipCheck} />}
              <span className={styles.chipLabel}>{option.label}</span>
            </button>
          );
        })}
        {visible.length === 0 && <span className={styles.noOption}>{messages.noOption}</span>}
      </div>
    </div>
  );
}
