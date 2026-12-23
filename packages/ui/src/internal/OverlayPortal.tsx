"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useModernUI } from "../provider/ModernUIProvider";

const subscribeNoop = () => () => {};

/**
 * Renders children into `portalContainer ?? document.body` only on the client
 * after hydration so SSR never touches `document`.
 */
export function OverlayPortal({ children }: { children: ReactNode }) {
  const { portalContainer } = useModernUI();
  const mounted = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );
  if (!mounted) return null;
  return createPortal(children, portalContainer ?? document.body);
}
