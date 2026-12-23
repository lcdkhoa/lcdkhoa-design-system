"use client";

import * as TabsPrimitive from "@radix-ui/react-tabs";
import { useEffect, useId, useRef, type CSSProperties, type ReactNode } from "react";
import { hasContent } from "../../internal/hasContent";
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
  const hasPanel = hasContent(children);

  const encodedSelected = encodeTabValue(value);
  const selectedIndex = items.findIndex((item) => encodeTabValue(item.value) === encodedSelected);
  const hasMatch = selectedIndex !== -1;
  const panelId = `${baseId}-panel`;
  const selectedTabId = hasMatch ? `${baseId}-tab-${selectedIndex}` : undefined;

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
      {items.map((item, index) => {
        const encoded = encodeTabValue(item.value);
        const isSelected = hasMatch && index === selectedIndex;
        const tabId = `${baseId}-tab-${index}`;
        return (
          <TabsPrimitive.Trigger
            key={encoded}
            value={encoded}
            disabled={item.disabled}
            id={tabId}
            aria-controls={hasPanel && isSelected ? panelId : undefined}
            className={`${styles.tab} ${triggerSizeClass}`}
            onClick={() => {
              // Select on native click (mouse, touch, Enter, Space) rather than
              // Radix's onMouseDown/onKeyDown so dialogs opened by onChange do
              // not receive the trailing click and element.click() works.
              if (!item.disabled && item.value !== value) {
                onChange(item.value);
              }
            }}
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
      onValueChange={() => {
        // Selection is driven exclusively by the trigger's native onClick above.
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
