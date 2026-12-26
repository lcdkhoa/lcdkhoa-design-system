"use client";

import { useId, useLayoutEffect, useState, type ReactElement, type RefObject } from "react";

/**
 * Returns `{ triggerId, labelId }` for a trigger and its layer.
 * `triggerId` is the trigger's own non-empty `id` when present, otherwise a stable generated id;
 * hand this one to the trigger and `withFallbackId`.
 * `labelId` falls back to the mounted DOM `id` so a button wrapped inside `ModernTooltip` still
 * labels the opened layer.
 *
 * The DOM id must never be handed back as `triggerId`: it may be the fallback written by
 * `withFallbackId`, so a cleared trigger `id` would stick and two triggers could share one id.
 */
export function useTriggerId(
  trigger: ReactElement,
  triggerRef: RefObject<HTMLElement | null>,
): { triggerId: string; labelId: string } {
  const generatedId = useId();
  const props = trigger.props as { id?: unknown } | null | undefined;
  const propId = typeof props?.id === "string" && props.id.length > 0 ? props.id : generatedId;
  const [domId, setDomId] = useState<string | null>(null);

  useLayoutEffect(() => {
    const elId = triggerRef.current?.id;
    const next = typeof elId === "string" && elId.length > 0 && elId !== propId ? elId : null;
    setDomId((prev) => (prev === next ? prev : next));
  });

  return { triggerId: propId, labelId: domId ?? propId };
}
