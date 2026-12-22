import type { Ref, RefCallback } from "react";

/**
 * Merges multiple refs (callback or object) into a single React 19 ref callback.
 * Always returns one cleanup function when attached so callback cleanups,
 * non-cleanup callback refs (called with null), and object refs (set to null)
 * all detach cleanly.
 */
export function mergeRefs<T>(...refs: Array<Ref<T> | undefined>): RefCallback<T> {
  return (node: T | null) => {
    const cleanups: Array<() => void> = [];
    for (const ref of refs) {
      if (typeof ref === "function") {
        const result = ref(node);
        if (typeof result === "function") {
          cleanups.push(result);
        } else if (node !== null) {
          cleanups.push(() => {
            ref(null);
          });
        }
      } else if (ref && "current" in ref) {
        (ref as { current: T | null }).current = node;
        if (node !== null) {
          cleanups.push(() => {
            (ref as { current: T | null }).current = null;
          });
        }
      }
    }
    if (node !== null && cleanups.length > 0) {
      return () => {
        for (const cleanup of cleanups) {
          cleanup();
        }
      };
    }
  };
}
