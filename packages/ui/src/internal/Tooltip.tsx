"use client";

import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
} from "react";
import { useModernUI } from "../provider/ModernUIProvider";
import styles from "./Tooltip.module.css";

export type TooltipPlacement = "top" | "right" | "bottom" | "left";

export interface TooltipProps {
  content: ReactNode;
  placement?: TooltipPlacement;
  delayDuration?: number;
  /** Open and pin the tooltip on click/tap; dismiss on outside tap or Escape. */
  openOnClick?: boolean;
  /** Do not close when the trigger is clicked (used for Copy/Share feedback). */
  keepOpenOnClick?: boolean;
  /**
   * When false, removes Radix's auto-wired `aria-describedby` from the trigger
   * so tooltips repeating the button's accessible name are not announced twice.
   */
  describeByTooltip?: boolean;
  children: ReactElement;
}

/**
 * Internal tooltip wrapper over Radix Tooltip. Adds touch/click-to-open and
 * click-persistence behavior that Radix does not provide by default.
 */
export function Tooltip({
  content,
  placement = "top",
  delayDuration = 100,
  openOnClick = false,
  keepOpenOnClick = false,
  describeByTooltip = true,
  children,
}: TooltipProps) {
  const { portalContainer } = useModernUI();
  const [open, setOpen] = useState(false);
  const pinnedRef = useRef(false);
  const keepOnClickRef = useRef(false);
  const triggerRef = useRef<HTMLElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);

  const closeTooltip = useCallback(() => {
    pinnedRef.current = false;
    keepOnClickRef.current = false;
    setOpen(false);
  }, []);

  const handleOpenChange = useCallback(
    (next: boolean) => {
      if (next) {
        setOpen(true);
        return;
      }
      if (pinnedRef.current || keepOnClickRef.current) {
        if (!openOnClick) {
          keepOnClickRef.current = false;
        }
        return;
      }
      setOpen(false);
    },
    [openOnClick],
  );

  // Close pinned tooltip when tapping/clicking outside trigger and content.
  useEffect(() => {
    if (!open || !pinnedRef.current) return;
    const handleOutsidePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (triggerRef.current?.contains(target)) return;
      if (contentRef.current?.contains(target)) return;
      closeTooltip();
    };
    document.addEventListener("pointerdown", handleOutsidePointerDown, true);
    return () => {
      document.removeEventListener("pointerdown", handleOutsidePointerDown, true);
    };
  }, [open, closeTooltip]);

  const stripDescribedBy = useCallback(
    (contentEl: HTMLDivElement | null) => {
      if (describeByTooltip) return;
      const trigger = triggerRef.current;
      if (!trigger) return;
      const tooltipId =
        contentEl?.querySelector<HTMLElement>('[role="tooltip"]')?.id ?? contentEl?.id;
      const current = trigger.getAttribute("aria-describedby");
      if (!current || !tooltipId) return;
      const tokens = current.split(/\s+/).filter((t) => t && t !== tooltipId);
      if (tokens.length > 0) {
        trigger.setAttribute("aria-describedby", tokens.join(" "));
      } else {
        trigger.removeAttribute("aria-describedby");
      }
    },
    [describeByTooltip],
  );

  // Strip Radix's auto-added aria-describedby when tooltip mirrors the trigger name.
  useLayoutEffect(() => {
    if (!describeByTooltip && open) {
      stripDescribedBy(contentRef.current);
    }
  }, [describeByTooltip, open, stripDescribedBy]);

  const setTriggerRef = useCallback((node: HTMLElement | null) => {
    triggerRef.current = node;
  }, []);

  const setContentRef = useCallback(
    (node: HTMLDivElement | null) => {
      contentRef.current = node;
      if (node) {
        stripDescribedBy(node);
      }
    },
    [stripDescribedBy],
  );

  return (
    <TooltipPrimitive.Provider delayDuration={delayDuration} skipDelayDuration={200}>
      <TooltipPrimitive.Root
        open={open}
        onOpenChange={handleOpenChange}
        delayDuration={delayDuration}
      >
        <TooltipPrimitive.Trigger
          asChild
          ref={setTriggerRef}
          onPointerDown={() => {
            if (keepOpenOnClick || openOnClick) {
              keepOnClickRef.current = true;
            }
          }}
          onClick={() => {
            if (openOnClick) {
              pinnedRef.current = true;
              setOpen(true);
            } else if (keepOpenOnClick) {
              keepOnClickRef.current = true;
              setOpen(true);
            }
          }}
          onPointerLeave={() => {
            if (!pinnedRef.current) {
              keepOnClickRef.current = false;
            }
          }}
          onBlur={(event) => {
            const nextFocus = event.relatedTarget as Node | null;
            if (
              nextFocus &&
              (contentRef.current?.contains(nextFocus) || triggerRef.current?.contains(nextFocus))
            ) {
              return;
            }
            if (!nextFocus && pinnedRef.current) {
              return;
            }
            closeTooltip();
          }}
        >
          {children}
        </TooltipPrimitive.Trigger>
        <TooltipPrimitive.Portal container={portalContainer ?? undefined}>
          <TooltipPrimitive.Content
            ref={setContentRef}
            side={placement}
            sideOffset={6}
            collisionPadding={8}
            className={styles.content}
            onEscapeKeyDown={closeTooltip}
            onBlur={(event) => {
              const nextFocus = event.relatedTarget as Node | null;
              if (
                nextFocus &&
                (contentRef.current?.contains(nextFocus) || triggerRef.current?.contains(nextFocus))
              ) {
                return;
              }
              if (!nextFocus && pinnedRef.current) {
                return;
              }
              closeTooltip();
            }}
            onPointerDownOutside={(event) => {
              if (pinnedRef.current) {
                const target = event.target as Node | null;
                if (target && triggerRef.current?.contains(target)) {
                  event.preventDefault();
                } else {
                  closeTooltip();
                }
              }
            }}
          >
            {content}
            <TooltipPrimitive.Arrow className={styles.arrow} width={12} height={7} />
          </TooltipPrimitive.Content>
        </TooltipPrimitive.Portal>
      </TooltipPrimitive.Root>
    </TooltipPrimitive.Provider>
  );
}
