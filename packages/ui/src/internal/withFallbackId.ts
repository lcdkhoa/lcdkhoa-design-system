import { cloneElement, isValidElement, type ReactElement } from "react";

/**
 * Radix Slot merges `{ ...slotProps, ...childProps }`, so a child `id` of `undefined` or `""`
 * would override the generated trigger id passed through `asChild`.
 */
export function withFallbackId(element: ReactElement, fallbackId: unknown): ReactElement {
  if (typeof fallbackId !== "string" || fallbackId.length === 0) {
    return element;
  }
  const candidate = element as ReactElement<{ id?: unknown }>;
  if (
    isValidElement(candidate) &&
    Object.prototype.hasOwnProperty.call(candidate.props, "id") &&
    !(typeof candidate.props.id === "string" && candidate.props.id.length > 0)
  ) {
    return cloneElement(candidate, { id: fallbackId });
  }
  return element;
}
