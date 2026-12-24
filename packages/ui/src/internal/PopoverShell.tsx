"use client";

import * as Popover from "@radix-ui/react-popover";
import {
  useCallback,
  useContext,
  useRef,
  useState,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
} from "react";
import { useModernUI } from "../provider/ModernUIProvider";
import { LOADING_LAYER_SELECTOR } from "./blockBackground";
import panelStyles from "./FloatingPanel.module.css";
import { ModalPopoverContext } from "./modalPopoverContext";
import { overlayEventBlockers } from "./overlayEvents";
import styles from "./PopoverShell.module.css";
import { useLayerOpen } from "./useLayerOpen";
import { useOutsidePress } from "./useOutsidePress";
import { useTriggerId } from "./useTriggerId";

export interface PopoverShellProps {
  trigger: ReactElement;
  children: ReactNode;
  "aria-label"?: string;
  align?: "start" | "center" | "end";
  width?: number;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  modal?: boolean;
  focusPanel?: boolean;
  className?: string;
  style?: CSSProperties;
}

export function PopoverShell({
  trigger,
  children,
  "aria-label": ariaLabel,
  align = "start",
  width,
  open,
  onOpenChange,
  modal = false,
  focusPanel = false,
  className,
  style,
}: PopoverShellProps) {
  const { portalContainer } = useModernUI();
  const registerPopover = useContext(ModalPopoverContext);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const triggerId = useTriggerId(trigger, triggerRef);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const unregisterRef = useRef<(() => void) | null>(null);

  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const isOpen = open !== undefined ? open : uncontrolledOpen;
  const renderedOpen = useLayerOpen(isOpen);

  const setOpen = (next: boolean) => {
    if (open === undefined) {
      setUncontrolledOpen(next);
    }
    onOpenChange?.(next);
  };

  const handlePointerDownCapture = useOutsidePress({
    open: renderedOpen,
    contentRef,
    triggerRef,
    onOutsidePress: () => setOpen(false),
  });

  const setContentRef = useCallback(
    (node: HTMLDivElement | null) => {
      contentRef.current = node;
      unregisterRef.current?.();
      unregisterRef.current = node ? (registerPopover?.(node) ?? null) : null;
    },
    [registerPopover],
  );

  const contentClassName = [panelStyles.panel, styles.popover, className ?? ""]
    .filter(Boolean)
    .join(" ");

  return (
    <Popover.Root open={renderedOpen} onOpenChange={setOpen} modal={modal}>
      <Popover.Trigger asChild id={triggerId} ref={triggerRef}>
        {trigger}
      </Popover.Trigger>
      <Popover.Portal container={portalContainer ?? undefined}>
        <Popover.Content
          ref={setContentRef}
          align={align}
          sideOffset={4}
          collisionPadding={16}
          className={contentClassName}
          style={{ width, ...style }}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabel !== undefined ? undefined : triggerId}
          onOpenAutoFocus={
            focusPanel
              ? (event) => {
                  event.preventDefault();
                  contentRef.current?.focus({ preventScroll: true });
                }
              : undefined
          }
          onPointerDownCapture={handlePointerDownCapture}
          // Outside presses are handled by useOutsidePress instead of Radix's listener,
          // whose internal "inside" flag can get stuck after a nested menu/select closes.
          onPointerDownOutside={(event) => {
            event.preventDefault();
          }}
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
