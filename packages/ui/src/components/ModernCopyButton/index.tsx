"use client";

import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type Ref } from "react";
import CheckIcon from "../../icons/CheckIcon";
import CopyIcon from "../../icons/CopyIcon";
import { writeClipboardText } from "../../internal/clipboard";
import srOnlyStyles from "../../internal/srOnly.module.css";
import { Tooltip } from "../../internal/Tooltip";
import { useTemporaryFlag } from "../../internal/useTemporaryFlag";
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
  const [copied, markCopied] = useTemporaryFlag(2000);
  const [closeSignal, setCloseSignal] = useState(0);
  const wasCopiedRef = useRef(false);

  useEffect(() => {
    if (wasCopiedRef.current && !copied) {
      setCloseSignal((s) => s + 1);
    }
    wasCopiedRef.current = copied;
  }, [copied]);

  const handleCopy = async (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    if (disabled) return;

    try {
      await writeClipboardText(value);
    } catch (error) {
      onCopyError?.(error);
      return;
    }

    markCopied();
    onCopied?.(value);
  };

  const liveRegion = (
    <span role="status" className={srOnlyStyles.srOnly}>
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

  const baseLabel = tooltipText ?? messages.copy;

  return (
    <>
      <Tooltip
        content={copied ? messages.copied : baseLabel}
        keepOpenOnClick
        closeSignal={closeSignal}
        describeByTooltip={false}
      >
        <ModernIconButton
          ref={ref}
          id={id}
          label={baseLabel}
          size={size}
          tone="neutral"
          disabled={disabled}
          className={iconBtnClasses}
          style={style}
          onClick={(e) => void handleCopy(e)}
        >
          {copied ? <CheckIcon size={20} /> : <CopyIcon size={20} />}
        </ModernIconButton>
      </Tooltip>
      {liveRegion}
    </>
  );
}
