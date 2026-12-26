"use client";

import * as Popover from "@radix-ui/react-popover";
import {
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
  type RefObject,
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
import { withFallbackId } from "./withFallbackId";

export interface PopoverShellProps {
  trigger: ReactElement;
  children: ReactNode;
  "aria-label"?: string;
  align?: "start" | "center" | "end";
  /** Element the panel is placed against instead of the trigger. */
  anchor?: RefObject<HTMLElement | null>;
  /** Fixed width in px, or "anchor" to match the element the panel is placed against. */
  width?: number | "anchor";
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
  anchor,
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
  const restoreTriggerFocusRef = useRef(false);
  const hasAnchor = anchor !== undefined;

  // Radix mounts a new trigger node when a custom anchor registers, which drops focus to <body>.
  // Move focus to the new node, unless something else has taken it.
  // Clear the flag on a microtask so a trigger remounted in a later commit does not steal focus.
  const setTriggerRef = useCallback(
    (node: HTMLButtonElement | null) => {
      if (node === null) {
        if (
          hasAnchor &&
          triggerRef.current !== null &&
          triggerRef.current === document.activeElement
        ) {
          restoreTriggerFocusRef.current = true;
          queueMicrotask(() => {
            restoreTriggerFocusRef.current = false;
          });
        }
        triggerRef.current = null;
        return;
      }
      triggerRef.current = node;
      if (!restoreTriggerFocusRef.current) return;
      restoreTriggerFocusRef.current = false;
      if (document.activeElement === null || document.activeElement === document.body) {
        node.focus({ preventScroll: true });
      }
    },
    [hasAnchor],
  );
  const anchorRef = useMemo(
    () =>
      ({
        // Fall back to the trigger so Radix always has an element to measure when the anchor is unmounted.
        get current() {
          return anchor?.current ?? triggerRef.current;
        },
      }) as RefObject<HTMLElement>,
    [anchor],
  );
  const { triggerId, labelId } = useTriggerId(trigger, triggerRef);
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
      {anchor && <Popover.Anchor virtualRef={anchorRef} />}
      <Popover.Trigger asChild id={triggerId} ref={setTriggerRef}>
        {withFallbackId(trigger, triggerId)}
      </Popover.Trigger>
      <Popover.Portal container={portalContainer ?? undefined}>
        <Popover.Content
          ref={setContentRef}
          align={align}
          sideOffset={4}
          collisionPadding={16}
          className={contentClassName}
          style={{
            width: width === "anchor" ? "var(--radix-popover-trigger-width)" : width,
            ...style,
          }}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabel !== undefined ? undefined : labelId}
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
