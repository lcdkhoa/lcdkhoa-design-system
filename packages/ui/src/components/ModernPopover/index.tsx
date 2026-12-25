"use client";

import type { CSSProperties, ReactElement, ReactNode, RefObject } from "react";
import { PopoverShell } from "../../internal/PopoverShell";

export interface ModernPopoverProps {
  trigger: ReactElement;
  children: ReactNode;
  "aria-label"?: string;
  align?: "start" | "center" | "end";
  /**
   * Place the panel against this element instead of `trigger`.
   * The trigger still names the panel and gets focus back; pressing the anchor closes the panel.
   */
  anchor?: RefObject<HTMLElement | null>;
  /**
   * Width of the panel: a number in px, or `"anchor"` for the width of the element
   * the panel is placed against.
   */
  width?: number | "anchor";
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
  style?: CSSProperties;
}

export function ModernPopover(props: ModernPopoverProps) {
  return <PopoverShell {...props} />;
}
