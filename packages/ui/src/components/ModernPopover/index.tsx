"use client";

import type { CSSProperties, ReactElement, ReactNode } from "react";
import { PopoverShell } from "../../internal/PopoverShell";

export interface ModernPopoverProps {
  trigger: ReactElement;
  children: ReactNode;
  "aria-label"?: string;
  align?: "start" | "center" | "end";
  width?: number;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
  style?: CSSProperties;
}

export function ModernPopover(props: ModernPopoverProps) {
  return <PopoverShell {...props} />;
}
