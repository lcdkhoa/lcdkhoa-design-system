"use client";

import * as TabsPrimitive from "@radix-ui/react-tabs";
import { useEffect, useId, useMemo, useRef, type CSSProperties, type ReactNode } from "react";
import styles from "./ModernTabs.module.css";

export interface ModernTabItem<T extends string | number> {
  value: T;
  label: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
}

export interface ModernTabsProps<T extends string | number> {
  items: ModernTabItem<T>[];
  value: T;
  onChange: (value: T) => void;
  children?: ReactNode;
  fullWidth?: boolean;
  size?: "small" | "medium";
  "aria-label"?: string;
  className?: string;
  style?: CSSProperties;
}

function encodeTabValue(value: string | number): string {
  return typeof value === "number" ? `n:${value}` : `s:${value}`;
}

export function ModernTabs<T extends string | number>({
  items,
  value,
  onChange,
  children,
  fullWidth = false,
  size = "small",
  "aria-label": ariaLabel,
  className,
  style,
}: ModernTabsProps<T>) {
  const baseId = useId();
  const listRef = useRef<HTMLDivElement | null>(null);
  const hasPanel = children !== undefined;

  const valueMap = useMemo(() => {
    const map = new Map<string, T>();
    for (const item of items) {
      map.set(encodeTabValue(item.value), item.value);
    }
    return map;
  }, [items]);

  const encodedSelected = encodeTabValue(value);
  const hasMatch = valueMap.has(encodedSelected);
  const firstEnabledEncoded = useMemo(() => {
    if (hasMatch) return undefined;
    const first = items.find((item) => !item.disabled);
    return first ? encodeTabValue(first.value) : undefined;
  }, [hasMatch, items]);
  const panelId = `${baseId}-panel`;
  const selectedTabId = hasMatch ? `${baseId}-tab-${encodedSelected}` : undefined;

  useEffect(() => {
    const list = listRef.current;
    if (!list || !hasMatch) return;
    const activeTab = list.querySelector<HTMLElement>('[data-state="active"]');
    if (!activeTab) return;

    const listRect = list.getBoundingClientRect();
    const tabRect = activeTab.getBoundingClientRect();
    const padding = 4;

    if (tabRect.left < listRect.left + padding) {
      list.scrollLeft += tabRect.left - listRect.left - padding;
    } else if (tabRect.right > listRect.right - padding) {
      list.scrollLeft += tabRect.right - listRect.right + padding;
    }
  }, [encodedSelected, hasMatch]);

  const listClassName = [styles.list, fullWidth ? styles.fullWidth : "", className ?? ""]
    .filter(Boolean)
    .join(" ");

  const triggerSizeClass = size === "medium" ? styles.medium : styles.small;

  const tabBar = (
    <TabsPrimitive.List
      ref={listRef}
      aria-label={ariaLabel}
      className={listClassName}
      style={style}
    >
      {items.map((item) => {
        const encoded = encodeTabValue(item.value);
        const isSelected = hasMatch && encoded === encodedSelected;
        const tabId = `${baseId}-tab-${encoded}`;
        return (
          <TabsPrimitive.Trigger
            key={encoded}
            value={encoded}
            disabled={item.disabled}
            id={tabId}
            aria-controls={hasPanel && isSelected ? panelId : undefined}
            tabIndex={encoded === firstEnabledEncoded ? 0 : undefined}
            className={`${styles.tab} ${triggerSizeClass}`}
          >
            {item.icon ? (
              <span className={styles.inner}>
                <span className={styles.icon} aria-hidden="true">
                  {item.icon}
                </span>
                <span className={styles.label}>{item.label}</span>
              </span>
            ) : (
              item.label
            )}
          </TabsPrimitive.Trigger>
        );
      })}
    </TabsPrimitive.List>
  );

  return (
    <TabsPrimitive.Root
      value={hasMatch ? encodedSelected : ""}
      activationMode="manual"
      onValueChange={(nextEncoded) => {
        const nextValue = valueMap.get(nextEncoded);
        if (nextValue !== undefined && nextValue !== value) {
          onChange(nextValue);
        }
      }}
      className={hasPanel ? styles.root : styles.barOnly}
    >
      {tabBar}
      {hasPanel && (
        <div role="tabpanel" id={panelId} aria-labelledby={selectedTabId} className={styles.panel}>
          {children}
        </div>
      )}
    </TabsPrimitive.Root>
  );
}
