"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useModernUI } from "../../provider/ModernUIProvider";
import { overlayEventBlockers } from "../overlayEvents";
import { useScrollableTabStop } from "../useScrollableTabStop";
import styles from "./ModalShell.module.css";

export interface ModalShellProps {
  open: boolean;
  onClose: () => void;
  layer: "dialog" | "drawer";
  className?: string;
  style?: CSSProperties;
  dataAttrs?: Record<string, string | undefined>;
  children: ReactNode;
}

export interface ModalShellTitleProps {
  className?: string;
  children: ReactNode;
}

export function ModalShellTitle({ className, children }: ModalShellTitleProps) {
  return (
    <Dialog.Title asChild>
      <h2 className={className}>{children}</h2>
    </Dialog.Title>
  );
}

export interface ModalShellBodyProps {
  className?: string;
  children: ReactNode;
}

export function ModalShellBody({ className, children }: ModalShellBodyProps) {
  const bodyRef = useRef<HTMLDivElement | null>(null);
  useScrollableTabStop(bodyRef);
  const bodyClassName = [styles.scrollRegion, className ?? ""].filter(Boolean).join(" ");
  return (
    <div ref={bodyRef} className={bodyClassName}>
      {children}
    </div>
  );
}

function findFallbackOpener(opener: HTMLElement | null): HTMLElement | null {
  if (!opener || typeof document === "undefined") return null;
  const host = opener.closest('[role="dialog"], [role="menu"]');
  const hostId = host?.getAttribute("id");
  if (!hostId) return null;
  const candidates = document.querySelectorAll<HTMLElement>("[aria-controls]");
  for (const el of candidates) {
    if (el.getAttribute("aria-controls") === hostId) {
      return el;
    }
  }
  return null;
}

type ModalLayerProps = Omit<ModalShellProps, "open">;

function ModalLayer({ onClose, layer, className, style, dataAttrs, children }: ModalLayerProps) {
  const { portalContainer } = useModernUI();
  const contentRef = useRef<HTMLDivElement | null>(null);
  const pendingEscapeRef = useRef<KeyboardEvent | null>(null);

  // Capture opener during initial render so an autoFocus child cannot overwrite it before effects run.
  const [returnTargets] = useState<{ opener: HTMLElement | null; fallback: HTMLElement | null }>(
    () => {
      if (typeof document === "undefined") {
        return { opener: null, fallback: null };
      }
      const active = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      return {
        opener: active,
        fallback: findFallbackOpener(active),
      };
    },
  );

  const layerClass = layer === "drawer" ? styles.drawer : styles.dialog;
  const overlayClassName = [styles.overlay, layerClass].join(" ");
  const contentClassName = [styles.content, layerClass, className ?? ""].filter(Boolean).join(" ");

  return (
    <Dialog.Root
      open
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
    >
      <Dialog.Portal container={portalContainer ?? undefined}>
        <Dialog.Overlay className={overlayClassName} {...overlayEventBlockers} />
        <Dialog.Content
          ref={contentRef}
          tabIndex={-1}
          aria-describedby={undefined}
          aria-modal={undefined}
          className={contentClassName}
          style={style}
          {...dataAttrs}
          {...overlayEventBlockers}
          onKeyDown={(event) => {
            overlayEventBlockers.onKeyDown(event);
            if (event.nativeEvent === pendingEscapeRef.current) {
              pendingEscapeRef.current = null;
              onClose();
            }
          }}
          onEscapeKeyDown={(event) => {
            const content = contentRef.current;
            const target = event.target;
            // Radix listens for Escape on document in capture phase, before children can call
            // stopPropagation(). Defer dismissal to React's bubbling onKeyDown so a child such
            // as ModernSearchBar can keep the dialog open.
            if (content && target instanceof Node && content.contains(target)) {
              event.preventDefault();
              pendingEscapeRef.current = event;
            }
          }}
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            contentRef.current?.focus({ preventScroll: true });
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            // React StrictMode runs unmount/cleanup while the dialog stays mounted and connected.
            if (event.target instanceof Node && event.target.isConnected) return;
            const active = document.activeElement;
            if (active && active !== document.body) return;
            const { opener, fallback } = returnTargets;
            if (opener?.isConnected && opener !== document.body) {
              opener.focus({ preventScroll: true });
            } else if (fallback?.isConnected && fallback !== document.body) {
              fallback.focus({ preventScroll: true });
            }
          }}
        >
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function ModalShell({ open, ...rest }: ModalShellProps) {
  return open ? <ModalLayer {...rest} /> : null;
}
