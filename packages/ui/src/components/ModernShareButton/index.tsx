"use client";

import { useEffect, useRef, useState, type CSSProperties, type Ref } from "react";
import SendIcon from "../../icons/SendIcon";
import { writeClipboardText } from "../../internal/clipboard";
import srOnlyStyles from "../../internal/srOnly.module.css";
import { Tooltip } from "../../internal/Tooltip";
import { useTemporaryFlag } from "../../internal/useTemporaryFlag";
import { useModernUI } from "../../provider/ModernUIProvider";
import { ModernIconButton } from "../ModernIconButton";

export interface ModernShareButtonProps {
  title?: string;
  url?: string;
  size?: "small" | "medium";
  onShared?: (method: "share" | "copy") => void;
  onShareError?: (error: unknown) => void;
  className?: string;
  style?: CSSProperties;
  id?: string;
  disabled?: boolean;
  ref?: Ref<HTMLButtonElement>;
}

function isAbortError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "name" in error &&
    (error as { name?: unknown }).name === "AbortError"
  );
}

export function ModernShareButton({
  title,
  url,
  size = "small",
  onShared,
  onShareError,
  className,
  style,
  id,
  disabled = false,
  ref,
}: ModernShareButtonProps) {
  const { messages } = useModernUI();
  const [linkCopied, markLinkCopied] = useTemporaryFlag(2000);
  const [closeSignal, setCloseSignal] = useState(0);
  const wasCopiedRef = useRef(false);
  const sharingRef = useRef(false);

  useEffect(() => {
    if (wasCopiedRef.current && !linkCopied) {
      setCloseSignal((s) => s + 1);
    }
    wasCopiedRef.current = linkCopied;
  }, [linkCopied]);

  const handleShare = async () => {
    if (disabled || sharingRef.current) return;
    const shareUrl = url ?? (typeof window !== "undefined" ? window.location.href : "");

    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      sharingRef.current = true;
      let shared = false;
      try {
        await navigator.share({ title, url: shareUrl });
        shared = true;
      } catch (error) {
        if (!isAbortError(error)) {
          onShareError?.(error);
        }
      } finally {
        sharingRef.current = false;
        setCloseSignal((s) => s + 1);
      }
      if (shared) {
        onShared?.("share");
      }
      return;
    }

    try {
      await writeClipboardText(shareUrl);
    } catch (error) {
      onShareError?.(error);
      return;
    }

    markLinkCopied();
    onShared?.("copy");
  };

  return (
    <>
      <Tooltip
        content={linkCopied ? messages.linkCopied : messages.share}
        keepOpenOnClick
        closeSignal={closeSignal}
        describeByTooltip={false}
      >
        <ModernIconButton
          ref={ref}
          id={id}
          label={messages.share}
          size={size}
          tone="neutral"
          disabled={disabled}
          className={className}
          style={style}
          onClick={() => void handleShare()}
        >
          <SendIcon size={size === "small" ? 18 : 22} />
        </ModernIconButton>
      </Tooltip>
      <span role="status" className={srOnlyStyles.srOnly}>
        {linkCopied ? messages.linkCopied : ""}
      </span>
    </>
  );
}
