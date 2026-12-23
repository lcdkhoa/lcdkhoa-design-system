"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";
import { blockBackground } from "../../internal/blockBackground";
import { OverlayPortal } from "../../internal/OverlayPortal";
import { overlayEventBlockers } from "../../internal/overlayEvents";
import {
  appendReturnChain,
  captureReturnChain,
  getReturnChain,
  MODAL_LAYER_SELECTOR,
  registerReturnChain,
  restoreFocus,
} from "../../internal/returnFocus";
import { useModernUI } from "../../provider/ModernUIProvider";
import styles from "./ModernLoadingOverlay.module.css";

export interface ModernLoadingOverlayProps {
  open: boolean;
  label?: string;
}

let openLayers = 0;
let sharedChain: HTMLElement[] = [];

function LoadingOverlayLayer({ label }: { label: string }) {
  const labelId = useId();
  const layerRef = useRef<HTMLDivElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [capturedChain] = useState<HTMLElement[]>(captureReturnChain);

  useLayoutEffect(() => {
    const layer = layerRef.current;
    if (!layer) return;

    if (openLayers === 0) {
      sharedChain = capturedChain;
    } else if (capturedChain.length > 0) {
      const seen = new Set(sharedChain);
      for (const el of capturedChain) {
        if (!seen.has(el)) {
          seen.add(el);
          sharedChain.push(el);
        }
      }
    }
    registerReturnChain(layer, sharedChain);
    openLayers += 1;

    // Radix dialogs listen for pointerdown on document; a native listener on the
    // layer stops it before it bubbles out to document.
    const stopNativePointerDown = (event: Event) => {
      event.stopPropagation();
    };
    layer.addEventListener("pointerdown", stopNativePointerDown);

    const unblock = blockBackground(layer);
    cardRef.current?.focus({ preventScroll: true });

    return () => {
      layer.removeEventListener("pointerdown", stopNativePointerDown);
      unblock();
      openLayers = Math.max(0, openLayers - 1);

      // Defer focus return until after the commit so an opener button that was
      // disabled while loading is re-enabled before we focus it.
      queueMicrotask(() => {
        if (openLayers !== 0) return;
        const layerChain = getReturnChain(layer);
        const chain = Array.from(new Set([...sharedChain, ...layerChain]));
        sharedChain = [];
        const active = document.activeElement;
        if (active === null || active === document.body || layer.contains(active)) {
          restoreFocus(chain);
          return;
        }
        const otherLayer = active.closest(MODAL_LAYER_SELECTOR);
        if (otherLayer && otherLayer !== layer) {
          appendReturnChain(otherLayer, chain);
        }
      });
    };
  }, [capturedChain]);

  return (
    <div
      ref={layerRef}
      className={styles.layer}
      data-lcd-loading-layer=""
      {...overlayEventBlockers}
    >
      <div
        ref={cardRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelId}
        tabIndex={-1}
        className={styles.card}
      >
        <span role="progressbar" aria-labelledby={labelId} className={styles.spinner} />
        <span id={labelId} className={styles.label}>
          {label}
        </span>
      </div>
    </div>
  );
}

export function ModernLoadingOverlay({ open, label }: ModernLoadingOverlayProps) {
  const { messages } = useModernUI();
  if (!open) return null;
  // Mount the ref/effect owner inside OverlayPortal so it runs after hydration
  // when `open` is already true on the initial server render.
  return (
    <OverlayPortal>
      <LoadingOverlayLayer label={label ?? messages.loading} />
    </OverlayPortal>
  );
}
