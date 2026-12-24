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
  /** Optional signal that closes the tooltip when incremented (e.g. when copied state ends). */
  closeSignal?: number;
  /**
   * When false, removes Radix's auto-wired `aria-describedby` from the trigger.
   * When "auto", removes it only when the tooltip text matches the trigger's accessible name.
   */
  describeByTooltip?: boolean | "auto";
  /** When true, tooltip stays closed and cannot open; element tree stays intact. */
  disabled?: boolean;
  /** "keyboard": focus opens the tooltip only when the trigger matches :focus-visible. */
  openOnFocus?: "always" | "keyboard";
  /** When true, focus does not open the tooltip (mouse hover still does). */
  suppressFocusOpen?: boolean;
  children: ReactElement;
}

function normalizeText(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

function getAccessibleName(el: HTMLElement): string {
  const labelledBy = el.getAttribute("aria-labelledby");
  if (labelledBy) {
    const parts = labelledBy
      .split(/\s+/)
      .map((id) => document.getElementById(id)?.textContent ?? "")
      .join(" ");
    const norm = normalizeText(parts);
    if (norm) return norm;
  }
  const ariaLabel = el.getAttribute("aria-label");
  if (ariaLabel) {
    const norm = normalizeText(ariaLabel);
    if (norm) return norm;
  }
  return normalizeText(el.textContent ?? "");
}

function matchesFocusVisible(el: HTMLElement | null): boolean {
  if (!el) return false;
  try {
    return el.matches(":focus-visible");
  } catch {
    return true;
  }
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function getHiddenTooltipClone(contentEl: HTMLDivElement | null): HTMLElement | null {
  if (!contentEl || contentEl.getAttribute("role") === "tooltip") return null;
  return contentEl.querySelector<HTMLElement>('[role="tooltip"]');
}

function getVisibleFocusables(contentEl: HTMLDivElement | null): HTMLElement[] {
  if (!contentEl) return [];
  const hiddenClone = getHiddenTooltipClone(contentEl);
  const all = contentEl.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR);
  const out: HTMLElement[] = [];
  for (const el of all) {
    if (hiddenClone?.contains(el)) continue;
    const cs = window.getComputedStyle(el);
    if (cs.display === "none") continue;
    out.push(el);
  }
  return out;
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
  closeSignal,
  describeByTooltip = true,
  disabled = false,
  openOnFocus = "always",
  suppressFocusOpen = false,
  children,
}: TooltipProps) {
  const { portalContainer } = useModernUI();
  const [open, setOpen] = useState(false);
  const pinnedRef = useRef(false);
  const keepOnClickRef = useRef(false);
  const suppressFocusOpenRef = useRef(false);
  const pointerHoverRef = useRef(false);
  const closePointerPosRef = useRef<{ x: number; y: number } | null>(null);
  const lastPointerPosRef = useRef<{ x: number; y: number } | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const lastCloseSignalRef = useRef(closeSignal);

  const closeTooltip = useCallback(() => {
    pinnedRef.current = false;
    keepOnClickRef.current = false;
    setOpen(false);
  }, []);

  useEffect(() => {
    if (disabled) {
      pointerHoverRef.current = false;
      closePointerPosRef.current = lastPointerPosRef.current;
      closeTooltip();
    }
  }, [disabled, closeTooltip]);

  useEffect(() => {
    if (closeSignal !== undefined && closeSignal !== lastCloseSignalRef.current) {
      lastCloseSignalRef.current = closeSignal;
      closeTooltip();
    }
  }, [closeSignal, closeTooltip]);

  // Remove tab stops and duplicate ids from Radix's hidden role="tooltip" clone.
  useLayoutEffect(() => {
    if (!open || !contentRef.current) return;
    const hiddenClone = getHiddenTooltipClone(contentRef.current);
    if (!hiddenClone) return;
    for (const el of hiddenClone.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)) {
      el.setAttribute("tabindex", "-1");
    }
    for (const el of hiddenClone.querySelectorAll<HTMLElement>("[id]")) {
      el.removeAttribute("id");
    }
  }, [open, content]);

  const handleOpenChange = useCallback(
    (next: boolean) => {
      if (next) {
        if (disabled || suppressFocusOpenRef.current) return;
        if (!pointerHoverRef.current) {
          if (suppressFocusOpen) return;
          if (openOnFocus === "keyboard" && !matchesFocusVisible(triggerRef.current)) return;
        }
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
    [disabled, openOnClick, openOnFocus, suppressFocusOpen],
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

  const syncDescribedBy = useCallback(
    (contentEl: HTMLDivElement | null) => {
      if (describeByTooltip === true) return;
      const trigger = triggerRef.current;
      if (!trigger) return;
      const tooltipEl = contentEl?.querySelector<HTMLElement>('[role="tooltip"]') ?? contentEl;
      const tooltipId = tooltipEl?.id;
      if (!tooltipId) return;
      const current = trigger.getAttribute("aria-describedby") ?? "";
      const tokens = current.split(/\s+/).filter(Boolean);

      let shouldStrip = describeByTooltip === false;
      if (describeByTooltip === "auto") {
        const triggerName = getAccessibleName(trigger);
        const rawTip =
          typeof content === "string" || typeof content === "number"
            ? String(content)
            : (tooltipEl?.textContent ?? "");
        const tipText = normalizeText(rawTip);
        shouldStrip = Boolean(triggerName && tipText && triggerName === tipText);
      }

      if (shouldStrip) {
        const nextTokens = tokens.filter((t) => t !== tooltipId);
        if (nextTokens.length > 0) {
          trigger.setAttribute("aria-describedby", nextTokens.join(" "));
        } else {
          trigger.removeAttribute("aria-describedby");
        }
      } else if (!tokens.includes(tooltipId)) {
        trigger.setAttribute("aria-describedby", [...tokens, tooltipId].join(" "));
      }
    },
    [describeByTooltip, content],
  );

  // Sync Radix's auto-added aria-describedby when tooltip mirrors or stops mirroring the trigger name.
  useLayoutEffect(() => {
    if (describeByTooltip !== true && open && !disabled) {
      syncDescribedBy(contentRef.current);
    }
  }, [describeByTooltip, open, disabled, syncDescribedBy]);

  const setTriggerRef = useCallback((node: HTMLElement | null) => {
    triggerRef.current = node;
  }, []);

  const setContentRef = useCallback(
    (node: HTMLDivElement | null) => {
      contentRef.current = node;
      if (node) {
        syncDescribedBy(node);
      }
    },
    [syncDescribedBy],
  );

  return (
    <TooltipPrimitive.Provider delayDuration={delayDuration} skipDelayDuration={200}>
      <TooltipPrimitive.Root
        open={disabled ? false : open}
        onOpenChange={handleOpenChange}
        delayDuration={delayDuration}
      >
        <TooltipPrimitive.Trigger
          asChild
          ref={setTriggerRef}
          onPointerEnter={(event) => {
            if (event.pointerType === "touch") return;
            const prev = closePointerPosRef.current;
            if (prev && prev.x === event.clientX && prev.y === event.clientY) return;
            closePointerPosRef.current = null;
            pointerHoverRef.current = true;
          }}
          onPointerMove={(event) => {
            if (event.pointerType === "touch") return;
            lastPointerPosRef.current = { x: event.clientX, y: event.clientY };
            const prev = closePointerPosRef.current;
            if (prev && prev.x === event.clientX && prev.y === event.clientY) return;
            closePointerPosRef.current = null;
            pointerHoverRef.current = true;
          }}
          onPointerDown={(event) => {
            if (event.pointerType !== "touch") {
              lastPointerPosRef.current = { x: event.clientX, y: event.clientY };
            }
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
            pointerHoverRef.current = false;
            if (!pinnedRef.current) {
              keepOnClickRef.current = false;
            }
          }}
          onKeyDown={(event) => {
            if (open && event.key === "Tab" && !event.shiftKey) {
              const focusables = getVisibleFocusables(contentRef.current);
              if (focusables.length > 0) {
                event.preventDefault();
                pinnedRef.current = true;
                focusables[0]!.focus();
              }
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
            onEscapeKeyDown={() => {
              const focusInsideContent =
                contentRef.current?.contains(document.activeElement) ?? false;
              closeTooltip();
              if (focusInsideContent) {
                suppressFocusOpenRef.current = true;
                triggerRef.current?.focus();
                suppressFocusOpenRef.current = false;
              }
            }}
            onKeyDown={(event) => {
              if (event.key !== "Tab") return;
              const focusables = getVisibleFocusables(contentRef.current);
              if (focusables.length === 0) return;
              const active = document.activeElement as HTMLElement | null;
              if (event.shiftKey && active === focusables[0]) {
                event.preventDefault();
                triggerRef.current?.focus();
              } else if (!event.shiftKey && active === focusables[focusables.length - 1]) {
                // Close and restore focus to trigger without reopening or calling preventDefault,
                // letting the browser advance Tab naturally from the trigger.
                closeTooltip();
                suppressFocusOpenRef.current = true;
                triggerRef.current?.focus();
                suppressFocusOpenRef.current = false;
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
