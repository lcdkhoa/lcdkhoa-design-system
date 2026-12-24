"use client";

import { Slot } from "@radix-ui/react-slot";
import type { ReactElement, ReactNode } from "react";
import { hasContent } from "../../internal/hasContent";
import { Tooltip, type TooltipPlacement } from "../../internal/Tooltip";

export type ModernTooltipPlacement = TooltipPlacement;

export interface ModernTooltipProps {
  title: ReactNode;
  placement?: ModernTooltipPlacement;
  children: ReactElement;
}

/**
 * General tooltip wrapping an interactive element (or a `<span>` around a disabled button).
 * Forwards extra props and `ref` from an outer menu or popover trigger onto the child.
 */
export function ModernTooltip(props: ModernTooltipProps) {
  const { title, placement = "top", children, ...forwarded } = props;
  const empty = !hasContent(title);

  return (
    <Tooltip
      content={title}
      placement={placement}
      disabled={empty}
      openOnFocus="keyboard"
      describeByTooltip="auto"
    >
      <Slot {...forwarded}>{children}</Slot>
    </Tooltip>
  );
}
