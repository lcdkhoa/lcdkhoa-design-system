"use client";

import * as Popover from "@radix-ui/react-popover";
import { useRef, type CSSProperties, type ReactElement, type ReactNode } from "react";
import { LOADING_LAYER_SELECTOR } from "../../internal/blockBackground";
import panelStyles from "../../internal/FloatingPanel.module.css";
import { overlayEventBlockers } from "../../internal/overlayEvents";
import { useTriggerId } from "../../internal/useTriggerId";
import { useModernUI } from "../../provider/ModernUIProvider";
import styles from "./ModernPopover.module.css";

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

export function ModernPopover({
  trigger,
  children,
  "aria-label": ariaLabel,
  align = "start",
  width,
  open,
  onOpenChange,
  className,
  style,
}: ModernPopoverProps) {
  const { portalContainer } = useModernUI();
  const triggerId = useTriggerId(trigger);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);

  const contentClassName = [panelStyles.panel, styles.popover, className ?? ""]
    .filter(Boolean)
    .join(" ");

  return (
    <Popover.Root open={open} onOpenChange={onOpenChange}>
      <Popover.Trigger asChild id={triggerId} ref={triggerRef}>
        {trigger}
      </Popover.Trigger>
      <Popover.Portal container={portalContainer ?? undefined}>
        <Popover.Content
          ref={contentRef}
          align={align}
          sideOffset={4}
          collisionPadding={16}
          className={contentClassName}
          style={{ width, ...style }}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabel !== undefined ? undefined : triggerId}
          onFocusOutside={(event) => {
            if (event.target instanceof Element && event.target.closest(LOADING_LAYER_SELECTOR)) {
              event.preventDefault();
            }
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            const active = document.activeElement;
            if (
              active === null ||
              active === document.body ||
              contentRef.current?.contains(active)
            ) {
              triggerRef.current?.focus({ preventScroll: true });
            }
          }}
          {...overlayEventBlockers}
        >
          {children}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
