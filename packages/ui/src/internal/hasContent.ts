import type { ReactNode } from "react";

/**
 * Returns true when a ReactNode carries renderable content.
 * Excludes null, undefined, booleans (`false`/`true`), and empty string `""`.
 */
export function hasContent(node: ReactNode): boolean {
  return node !== null && node !== undefined && typeof node !== "boolean" && node !== "";
}
