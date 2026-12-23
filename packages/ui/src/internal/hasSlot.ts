import type { ReactNode } from "react";

/** True when a ReactNode slot has renderable content (treats undefined, null, false, and "" as absent; keeps 0). */
export function hasSlot(value: ReactNode): boolean {
  return value !== undefined && value !== null && value !== false && value !== "";
}
