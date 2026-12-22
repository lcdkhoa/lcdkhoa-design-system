import type { Ref, RefCallback } from "react";

/**
 * Merges multiple refs (callback or object) into a single React 19 ref callback,
 * invoking any cleanup functions returned by callback refs on detach.
 */
export function mergeRefs<T>(...refs: Array<Ref<T> | undefined>): RefCallback<T> {
  return (node: T | null) => {
    const cleanups: Array<() => void> = [];
    for (const ref of refs) {
      if (typeof ref === "function") {
        const result = ref(node);
        if (typeof result === "function") {
          cleanups.push(result);
        }
      } else if (ref && "current" in ref) {
        (ref as { current: T | null }).current = node;
      }
    }
    if (cleanups.length > 0) {
      return () => {
        for (const cleanup of cleanups) {
          cleanup();
        }
      };
    }
  };
}
