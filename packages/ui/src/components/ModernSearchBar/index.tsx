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
  if (el.hidden || el.closest("[hidden], [inert], [aria-hidden='true']")) return false;
  if (typeof el.checkVisibility === "function") {
    try {
      return el.checkVisibility({
        visibilityProperty: true,
        checkVisibilityCSS: true,
      } as CheckVisibilityOptions);
    } catch {
      return el.checkVisibility();
    }
  }
  let cur: HTMLElement | null = el;
  while (cur) {
    const cs = window.getComputedStyle(cur);
    if (cs.display === "none" || cs.visibility === "hidden") return false;
    cur = cur.parentElement;
  }
  return true;
}

function isOpenModalBlocking(barEl: HTMLElement): boolean {
  const ariaModals = document.querySelectorAll('[role="dialog"][aria-modal="true"]');
  for (const dialog of ariaModals) {
    if (!dialog.contains(barEl)) return true;
  }
  const openDialogs = document.querySelectorAll("dialog[open]");
  for (const dialog of openDialogs) {
    if (dialog.contains(barEl)) continue;
    try {
      if (dialog.matches(":modal")) return true;
    } catch {
      // jsdom does not implement :modal; ignore non-modal <dialog open>.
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
  disabled,
  readOnly,
  autoComplete = "off",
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
    if (disabled || readOnly) return;
    if (onClear) {
      onClear();
    } else {
      onChange("");
    }
    inputRef.current?.focus();
  };

  const handleKeyDown: KeyboardEventHandler<HTMLInputElement> = (event) => {
    if (
      event.key === "Escape" &&
      !event.nativeEvent.isComposing &&
      !disabled &&
      !readOnly &&
      value.length > 0
    ) {
      event.preventDefault();
      event.stopPropagation();
      clear();
    }
    onKeyDown?.(event);
  };

  useEffect(() => {
    if (!shortcut || disabled) return;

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
      if (
        !barEl ||
        inputRef.current?.disabled ||
        !isElementVisible(barEl) ||
        isOpenModalBlocking(barEl)
      ) {
        return;
      }

      // When multiple search bars are mounted, only the first visible enabled one claims "/".
      const bars = document.querySelectorAll<HTMLElement>('[data-lcd-searchbar="true"]');
      let firstVisible: HTMLElement | null = null;
      for (const candidate of bars) {
        const candidateInput = candidate.querySelector("input");
        if (!candidateInput?.disabled && isElementVisible(candidate)) {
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
  }, [shortcut, disabled]);

  const rootClasses = [
    styles.root,
    expanded ? styles.expanded : "",
    disabled ? styles.disabled : "",
    className ?? "",
  ]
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
        disabled={disabled}
        readOnly={readOnly}
        autoComplete={autoComplete}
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
      {value.length > 0 && !disabled && !readOnly ? (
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
