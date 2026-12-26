"use client";

import { Slot } from "@radix-ui/react-slot";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type FocusEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
} from "react";
import { hasContent } from "../../internal/hasContent";
import { Tooltip, type TooltipPlacement } from "../../internal/Tooltip";
import { withFallbackId } from "../../internal/withFallbackId";

export type ModernTooltipPlacement = TooltipPlacement;

export interface ModernTooltipProps {
  title: ReactNode;
  placement?: ModernTooltipPlacement;
  children: ReactElement;
}

interface ForwardedTriggerProps {
  "aria-expanded"?: boolean | "true" | "false";
  "aria-controls"?: string;
  onBlur?: (event: FocusEvent<HTMLElement>) => void;
  ref?: Ref<HTMLElement>;
  [key: string]: unknown;
}

function assignRef(target: Ref<HTMLElement> | undefined, node: HTMLElement | null) {
  if (!target) return;
  if (typeof target === "function") {
    target(node);
  } else {
    (target as { current: HTMLElement | null }).current = node;
  }
}

/**
 * General tooltip wrapping an interactive element (or a `<span>` around a disabled button).
 * Forwards extra props and `ref` from an outer menu or popover trigger onto the child.
 */
export function ModernTooltip(props: ModernTooltipProps) {
  const { title, placement = "top", children, ...rest } = props;
  const forwarded = rest as ForwardedTriggerProps;
  const {
    "aria-expanded": ariaExpanded,
    "aria-controls": ariaControls,
    onBlur: forwardedOnBlur,
    ref: forwardedRef,
    ...slotProps
  } = forwarded;

  const empty = !hasContent(title);
  const isExpanded = ariaExpanded === true || ariaExpanded === "true";

  const triggerNodeRef = useRef<HTMLElement | null>(null);
  const controlledIdRef = useRef<string | null>(null);
  if (isExpanded && typeof ariaControls === "string" && ariaControls.length > 0) {
    controlledIdRef.current = ariaControls;
  }
  const wasExpandedRef = useRef(isExpanded);
  const isExpandedRef = useRef(isExpanded);
  isExpandedRef.current = isExpanded;
  const [suppressFocus, setSuppressFocus] = useState(isExpanded);

  useLayoutEffect(() => {
    const wasExpanded = wasExpandedRef.current;
    wasExpandedRef.current = isExpanded;
    if (isExpanded) {
      setSuppressFocus(true);
    } else if (wasExpanded) {
      setSuppressFocus(true);
    }
  }, [isExpanded]);

  useEffect(() => {
    if (isExpanded || !suppressFocus) return;
    // Ignore focus that is still inside the closing controlled layer (identified
    // by the aria-controls id remembered while expanded) or on document.body so
    // close auto-focus back onto the trigger stays suppressed. Clear immediately
    // once focus settles on any other live element (e.g. clicking another button
    // to close a popover, or Tabbing away).
    const isOtherTarget = (node: Element | null): boolean => {
      if (!node || !node.isConnected) return false;
      if (node === document.body || node === triggerNodeRef.current) return false;
      const controlledId = controlledIdRef.current;
      const controlledEl = controlledId ? document.getElementById(controlledId) : null;
      if (controlledEl?.contains(node)) return false;
      return true;
    };
    if (isOtherTarget(document.activeElement)) {
      controlledIdRef.current = null;
      setSuppressFocus(false);
      return;
    }
    const handleFocusIn = (event: globalThis.FocusEvent) => {
      if (event.target instanceof Element && isOtherTarget(event.target)) {
        controlledIdRef.current = null;
        setSuppressFocus(false);
      }
    };
    document.addEventListener("focusin", handleFocusIn, true);
    return () => document.removeEventListener("focusin", handleFocusIn, true);
  }, [isExpanded, suppressFocus]);

  const setComposedRef = useCallback(
    (node: HTMLElement | null) => {
      triggerNodeRef.current = node;
      assignRef(forwardedRef, node);
    },
    [forwardedRef],
  );

  const handleBlur = useCallback(
    (event: FocusEvent<HTMLElement>) => {
      if (!isExpandedRef.current) {
        setSuppressFocus(false);
      }
      forwardedOnBlur?.(event);
    },
    [forwardedOnBlur],
  );

  return (
    <Tooltip
      content={title}
      placement={placement}
      disabled={empty || isExpanded}
      openOnFocus="keyboard"
      suppressFocusOpen={isExpanded || suppressFocus}
      describeByTooltip="auto"
    >
      <Slot
        {...slotProps}
        aria-expanded={ariaExpanded}
        aria-controls={ariaControls}
        onBlur={handleBlur}
        ref={setComposedRef}
      >
        {typeof slotProps.id === "string" && slotProps.id.length > 0
          ? withFallbackId(children, slotProps.id)
          : children}
      </Slot>
    </Tooltip>
  );
}
