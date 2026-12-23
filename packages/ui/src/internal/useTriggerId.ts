"use client";

import { useId, type ReactElement } from "react";

/**
 * Returns the trigger element's own `id` when non-empty, otherwise a stable generated id.
 * An app's own id on the button would otherwise break the layer's `aria-labelledby`.
 */
export function useTriggerId(trigger: ReactElement): string {
  const generatedId = useId();
  const props = trigger.props as { id?: unknown } | null | undefined;
  if (typeof props?.id === "string" && props.id.length > 0) {
    return props.id;
  }
  return generatedId;
}
