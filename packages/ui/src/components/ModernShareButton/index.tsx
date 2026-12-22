"use client";

import { useEffect, useRef, useState, type CSSProperties, type Ref } from "react";
import SendIcon from "../../icons/SendIcon";
import { useModernUI } from "../../provider/ModernUIProvider";
import { ModernIconButton } from "../ModernIconButton";
import styles from "./ModernShareButton.module.css";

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
  const [linkCopied, setLinkCopied] = useState(false);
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

  const handleShare = async () => {
    if (disabled) return;
    const shareUrl = url ?? (typeof window !== "undefined" ? window.location.href : "");

    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({ title, url: shareUrl });
        if (mountedRef.current) {
          onShared?.("share");
        }
      } catch (error) {
        if (isAbortError(error)) return;
        if (mountedRef.current) {
          onShareError?.(error);
        }
      }
      return;
    }

    const clipboard = typeof navigator !== "undefined" ? navigator.clipboard : undefined;
    if (!clipboard || typeof clipboard.writeText !== "function") {
      onShareError?.(new Error("Clipboard API unavailable"));
      return;
    }

    try {
      await clipboard.writeText(shareUrl);
      if (!mountedRef.current) return;
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
      }
      setLinkCopied(true);
      onShared?.("copy");
      timerRef.current = setTimeout(() => {
        timerRef.current = null;
        if (mountedRef.current) {
          setLinkCopied(false);
        }
      }, 2000);
    } catch (error) {
      if (mountedRef.current) {
        onShareError?.(error);
      }
    }
  };

  return (
    <>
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
      <span role="status" className={styles.srOnly}>
        {linkCopied ? messages.linkCopied : ""}
      </span>
    </>
  );
}
