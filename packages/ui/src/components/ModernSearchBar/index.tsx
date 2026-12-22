"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type InputHTMLAttributes,
  type KeyboardEventHandler,
  type Ref,
} from "react";
import SearchIcon from "../../icons/SearchIcon";
import XIcon from "../../icons/XIcon";
import { mergeRefs } from "../../internal/mergeRefs";
import { useModernUI } from "../../provider/ModernUIProvider";
import { ModernIconButton } from "../ModernIconButton";
import styles from "./ModernSearchBar.module.css";

export interface ModernSearchBarProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "value" | "defaultValue" | "onChange" | "type" | "width"
> {
  value: string;
  onChange: (value: string) => void;
  "aria-label": string;
  onClear?: () => void;
  shortcut?: boolean;
  width?: number;
  expandedWidth?: number;
  ref?: Ref<HTMLInputElement>;
}

function isElementVisible(el: HTMLElement): boolean {
  if (el.hidden || el.closest("[hidden]")) return false;
  const cs = window.getComputedStyle(el);
  return cs.display !== "none" && cs.visibility !== "hidden";
}

function isOpenModalBlocking(barEl: HTMLElement): boolean {
  const dialogs = document.querySelectorAll('dialog[open], [role="dialog"][aria-modal="true"]');
  for (const dialog of dialogs) {
    if (!dialog.contains(barEl)) {
      return true;
    }
  }
  return false;
}

export function ModernSearchBar({
  value,
  onChange,
  onClear,
  onKeyDown,
  onFocus,
  onBlur,
  shortcut = true,
  width = 240,
  expandedWidth = 320,
  className,
  style,
  ref,
  ...rest
}: ModernSearchBarProps) {
  const { messages } = useModernUI();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const mergedRef = useMemo(() => mergeRefs(inputRef, ref), [ref]);
  const [focused, setFocused] = useState(false);

  const expanded = focused || value.length > 0;

  const clear = () => {
    if (onClear) {
      onClear();
    } else {
      onChange("");
    }
    inputRef.current?.focus();
  };

  const handleKeyDown: KeyboardEventHandler<HTMLInputElement> = (event) => {
    if (event.key === "Escape" && !event.nativeEvent.isComposing && value.length > 0) {
      clear();
      event.stopPropagation();
    }
    onKeyDown?.(event);
  };

  useEffect(() => {
    if (!shortcut) return;

    const handleDocumentKeyDown = (event: KeyboardEvent) => {
      if (
        event.key !== "/" ||
        event.isComposing ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          target.closest("input, textarea, select, [contenteditable]") !== null)
      ) {
        return;
      }

      const barEl = rootRef.current;
      if (!barEl || !isElementVisible(barEl) || isOpenModalBlocking(barEl)) {
        return;
      }

      // When multiple search bars are mounted, only the first visible one claims "/".
      const bars = document.querySelectorAll<HTMLElement>('[data-lcd-searchbar="true"]');
      let firstVisible: HTMLElement | null = null;
      for (const candidate of bars) {
        if (isElementVisible(candidate)) {
          firstVisible = candidate;
          break;
        }
      }
      if (firstVisible !== barEl) return;

      event.preventDefault();
      inputRef.current?.focus();
    };

    document.addEventListener("keydown", handleDocumentKeyDown);
    return () => {
      document.removeEventListener("keydown", handleDocumentKeyDown);
    };
  }, [shortcut]);

  const rootClasses = [styles.root, expanded ? styles.expanded : "", className ?? ""]
    .filter(Boolean)
    .join(" ");

  const rootStyle = {
    "--lcd-sb-width": `${width}px`,
    "--lcd-sb-expanded": `${expandedWidth}px`,
    ...style,
  } as CSSProperties;

  return (
    <div ref={rootRef} data-lcd-searchbar="true" className={rootClasses} style={rootStyle}>
      <span className={styles.icon} aria-hidden="true">
        <SearchIcon size={18} />
      </span>
      <input
        {...rest}
        ref={mergedRef}
        role="searchbox"
        type="text"
        autoComplete="off"
        value={value}
        className={styles.input}
        onChange={(event) => onChange(event.target.value)}
        onFocus={(event) => {
          setFocused(true);
          onFocus?.(event);
        }}
        onBlur={(event) => {
          setFocused(false);
          onBlur?.(event);
        }}
        onKeyDown={handleKeyDown}
      />
      {value.length > 0 ? (
        <ModernIconButton
          label={messages.clearSearch}
          size="small"
          className={styles.clearButton}
          onClick={clear}
        >
          <XIcon size={14} />
        </ModernIconButton>
      ) : shortcut && !focused ? (
        <kbd className={styles.kbd} aria-hidden="true">
          /
        </kbd>
      ) : null}
    </div>
  );
}
