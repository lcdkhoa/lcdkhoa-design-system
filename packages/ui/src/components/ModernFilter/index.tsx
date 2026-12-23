"use client";

import { Fragment, useMemo, useState, type CSSProperties } from "react";
import CheckIcon from "../../icons/CheckIcon";
import FilterIcon from "../../icons/FilterIcon";
import RestoreIcon from "../../icons/RestoreIcon";
import { useModernUI } from "../../provider/ModernUIProvider";
import { ModernButton } from "../ModernButton";
import { ModernPopover } from "../ModernPopover";
import { FilterChipGroup } from "./FilterChipGroup";
import { FilterDateGroup } from "./FilterDateGroup";
import {
  countActiveFilters,
  pruneInactiveFilters,
  type ModernFilterGroup,
  type ModernFilterOption,
  type ModernFilterValues,
} from "./filterValues";
import { resolveFilterMessages, type ModernFilterMessages } from "./messages";
import styles from "./ModernFilter.module.css";

export type { ModernFilterGroup, ModernFilterMessages, ModernFilterOption, ModernFilterValues };
export { countActiveFilters, isGroupActive, pruneInactiveFilters } from "./filterValues";

export interface ModernFilterProps {
  config: ModernFilterGroup[];
  value: ModernFilterValues;
  onApply: (next: ModernFilterValues) => void;
  className?: string;
  style?: CSSProperties;
}

function FilterPopupContent({
  config,
  initialValue,
  activeCount,
  messages,
  onApply,
  onClose,
}: {
  config: ModernFilterGroup[];
  initialValue: ModernFilterValues;
  activeCount: number;
  messages: ModernFilterMessages;
  onApply: (next: ModernFilterValues) => void;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState<ModernFilterValues>(initialValue);

  const setGroup = (name: string, next: string[]) => {
    setDraft((prev) => {
      const copy = { ...prev };
      if (next.length === 0) delete copy[name];
      else copy[name] = next;
      return copy;
    });
  };

  const apply = () => {
    onApply(pruneInactiveFilters(draft, config));
    onClose();
  };

  const reset = () => {
    onApply({});
    onClose();
  };

  return (
    <div className={styles.popupBody}>
      <div className={styles.groups}>
        {config.map((group, index) => (
          <Fragment key={group.name}>
            {group.type === "dateRange" && index > 0 && <hr className={styles.divider} />}
            <div className={styles.section}>
              <p className={styles.sectionTitle}>{group.label}</p>
              {group.type === "dateRange" ? (
                <FilterDateGroup
                  group={group}
                  value={draft[group.name] ?? []}
                  onChange={(next) => setGroup(group.name, next)}
                  messages={messages}
                />
              ) : (
                <FilterChipGroup
                  group={group}
                  value={draft[group.name] ?? []}
                  onChange={(next) => setGroup(group.name, next)}
                  messages={messages}
                />
              )}
            </div>
          </Fragment>
        ))}
      </div>

      <div className={styles.actions}>
        <ModernButton
          buttonVariant="ghost"
          startIcon={<RestoreIcon size={16} aria-hidden="true" />}
          onClick={reset}
          disabled={activeCount === 0}
        >
          {messages.reset}
        </ModernButton>
        <ModernButton
          buttonVariant="primary"
          startIcon={<CheckIcon size={16} aria-hidden="true" />}
          onClick={apply}
        >
          {messages.apply}
        </ModernButton>
      </div>
    </div>
  );
}

export function ModernFilter({ config, value, onApply, className, style }: ModernFilterProps) {
  const { locale, messages } = useModernUI();
  const [open, setOpen] = useState(false);

  const msg = useMemo(
    () => resolveFilterMessages(locale, messages.filter),
    [locale, messages.filter],
  );

  const activeCount = useMemo(() => countActiveFilters(value, config), [value, config]);
  const triggerClassName = [styles.trigger, className ?? ""].filter(Boolean).join(" ");
  const triggerAriaLabel = activeCount > 0 ? `${msg.button} ${activeCount}` : msg.button;

  return (
    <ModernPopover
      open={open}
      onOpenChange={setOpen}
      aria-label={msg.button}
      className={styles.popover}
      trigger={
        <button
          type="button"
          aria-label={triggerAriaLabel}
          className={triggerClassName}
          style={style}
        >
          <FilterIcon size={16} aria-hidden="true" />
          <span className={styles.triggerLabel}>{msg.button}</span>
          {activeCount > 0 && <span className={styles.badge}>{activeCount}</span>}
        </button>
      }
    >
      <FilterPopupContent
        config={config}
        initialValue={value}
        activeCount={activeCount}
        messages={msg}
        onApply={onApply}
        onClose={() => setOpen(false)}
      />
    </ModernPopover>
  );
}
