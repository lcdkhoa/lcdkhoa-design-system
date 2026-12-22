"use client";

import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type Ref } from "react";
import CheckIcon from "../../icons/CheckIcon";
import CopyIcon from "../../icons/CopyIcon";
import { useModernUI } from "../../provider/ModernUIProvider";
import { ModernIconButton } from "../ModernIconButton";
import styles from "./ModernCopyButton.module.css";

export interface ModernCopyButtonProps {
  value: string;
  label?: string;
  tooltipText?: string;
  size?: "small" | "medium" | "large";
  onCopied?: (value: string) => void;
  onCopyError?: (error: unknown) => void;
  className?: string;
  style?: CSSProperties;
  id?: string;
  disabled?: boolean;
  ref?: Ref<HTMLButtonElement>;
}

export function ModernCopyButton({
  value,
  label,
  tooltipText,
  size = "small",
  onCopied,
  onCopyError,
  className,
  style,
  id,
  disabled = false,
  ref,
}: ModernCopyButtonProps) {
  const { messages } = useModernUI();
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, []);

  const handleCopy = async (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    if (disabled) return;

    const clipboard = typeof navigator !== "undefined" ? navigator.clipboard : undefined;
    if (!clipboard || typeof clipboard.writeText !== "function") {
      onCopyError?.(new Error("Clipboard API unavailable"));
      return;
    }

    try {
      await clipboard.writeText(value);
      if (!mountedRef.current) return;
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
      }
      setCopied(true);
      onCopied?.(value);
      timerRef.current = setTimeout(() => {
        timerRef.current = null;
        if (mountedRef.current) {
          setCopied(false);
        }
      }, 2000);
    } catch (error) {
      if (mountedRef.current) {
        onCopyError?.(error);
      }
    }
  };

  const liveRegion = (
    <span role="status" className={styles.srOnly}>
      {copied ? messages.copied : ""}
    </span>
  );

  if (label) {
    const classes = [styles.labeledButton, className ?? ""].filter(Boolean).join(" ");
    return (
      <>
        <button
          ref={ref}
          id={id}
          type="button"
          disabled={disabled}
          className={classes}
          style={style}
          onClick={(e) => void handleCopy(e)}
        >
          <span className={styles.labeledIcon} aria-hidden="true">
            {copied ? <CheckIcon size={14} /> : <CopyIcon size={14} />}
          </span>
          <span>{label}</span>
        </button>
        {liveRegion}
      </>
    );
  }

  const iconBtnClasses = [styles.iconButton, copied ? styles.copiedIcon : "", className ?? ""]
    .filter(Boolean)
    .join(" ");

  return (
    <>
      <ModernIconButton
        ref={ref}
        id={id}
        label={tooltipText ?? messages.copy}
        size={size}
        tone="neutral"
        disabled={disabled}
        className={iconBtnClasses}
        style={style}
        onClick={(e) => void handleCopy(e)}
      >
        {copied ? <CheckIcon size={20} /> : <CopyIcon size={20} />}
      </ModernIconButton>
      {liveRegion}
    </>
  );
}
