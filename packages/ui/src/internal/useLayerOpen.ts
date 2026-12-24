"use client";

import { useLayoutEffect, useState } from "react";

/**
 * Delays opening a layer that starts open by one layout commit so its parent
 * portal (e.g. a dialog or drawer) is appended to body first and painted below it.
 */
export function useLayerOpen(open: boolean): boolean {
  const [ready, setReady] = useState(!open);

  useLayoutEffect(() => {
    if (!ready) {
      setReady(true);
    }
  }, [ready]);

  return open && ready;
}
