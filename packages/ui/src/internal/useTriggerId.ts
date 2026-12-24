"use client";

import { useId, useLayoutEffect, useState, type ReactElement, type RefObject } from "react";

/**
 * Returns the trigger element's own `id` when non-empty, otherwise a stable generated id.
 * After mount, reads the real DOM `id` from `triggerRef` so a button wrapped inside
 * `ModernTooltip` still labels the opened layer.
 */
export function useTriggerId(
  trigger: ReactElement,
  triggerRef: RefObject<HTMLElement | null>,
): string {
  const generatedId = useId();
  const props = trigger.props as { id?: unknown } | null | undefined;
  const propId = typeof props?.id === "string" && props.id.length > 0 ? props.id : generatedId;
  const [domId, setDomId] = useState<string | null>(null);

  useLayoutEffect(() => {
    const elId = triggerRef.current?.id;
    const next = typeof elId === "string" && elId.length > 0 ? elId : null;
    setDomId((prev) => (prev === next ? prev : next));
  }, [triggerRef, propId]);

  return domId ?? propId;
}
