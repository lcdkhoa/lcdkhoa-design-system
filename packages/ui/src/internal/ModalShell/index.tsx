"use client";

import * as Dialog from "@radix-ui/react-dialog";
import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from "react";
import { useModernUI } from "../../provider/ModernUIProvider";
import { ModalPopoverContext } from "../modalPopoverContext";
import { overlayEventBlockers } from "../overlayEvents";
import {
  appendReturnChain,
  captureReturnChain,
  getReturnChain,
  MODAL_LAYER_SELECTOR,
  registerReturnChain,
  restoreFocus,
} from "../returnFocus";
import srOnlyStyles from "../srOnly.module.css";
import { useScrollableTabStop } from "../useScrollableTabStop";
import styles from "./ModalShell.module.css";

const NestedModalContext = createContext(false);

const TAB_STOP_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "summary",
  '[contenteditable]:not([contenteditable="false"])',
  "iframe",
  "audio[controls]",
  "video[controls]",
  '[tabindex]:not([tabindex="-1"])',
].join(", ");

const TEXT_INPUT_TYPES = new Set(["text", "search", "url", "tel", "password", "email", "number"]);

function isFirstSummaryOfDetails(el: HTMLElement): boolean {
  if (el.tagName !== "SUMMARY") return false;
  const parent = el.parentElement;
  if (!parent || parent.tagName !== "DETAILS") return false;
  for (const child of parent.children) {
    if (child.tagName === "SUMMARY") return child === el;
  }
  return false;
}

function isInsideClosedDetails(el: HTMLElement): boolean {
  let details = el.parentElement?.closest("details") ?? null;
  while (details) {
    if (!details.hasAttribute("open")) {
      // The first <summary> child of the closed <details> remains reachable itself.
      if (isFirstSummaryOfDetails(el) && el.parentElement === details) {
        details = details.parentElement?.closest("details") ?? null;
        continue;
      }
      return true;
    }
    details = details.parentElement?.closest("details") ?? null;
  }
  return false;
}

function isHiddenByStyle(el: HTMLElement): boolean {
  let current: HTMLElement | null = el;
  while (current) {
    const computed = window.getComputedStyle(current);
    if (computed.display === "none" || computed.visibility === "hidden") {
      return true;
    }
    current = current.parentElement;
  }
  return false;
}

function getTabStops(container: HTMLElement): HTMLElement[] {
  const candidates = Array.from(container.querySelectorAll<HTMLElement>(TAB_STOP_SELECTOR));
  const checkedRadiosByForm = new Map<HTMLFormElement | null, Map<string, HTMLInputElement>>();

  for (const el of candidates) {
    if (el instanceof HTMLInputElement && el.type === "radio" && el.name && el.checked) {
      let byName = checkedRadiosByForm.get(el.form);
      if (!byName) {
        byName = new Map();
        checkedRadiosByForm.set(el.form, byName);
      }
      byName.set(el.name, el);
    }
  }

  return candidates.filter((el) => {
    if (el.hasAttribute("data-lcd-focus-sentinel")) return false;
    const tabindexAttr = el.getAttribute("tabindex");
    if (tabindexAttr !== null && Number.parseInt(tabindexAttr, 10) < 0) return false;
    if (el.matches(":disabled")) return false;
    if (el.closest("[hidden], [inert]") !== null) return false;
    if (el instanceof HTMLInputElement && el.type === "hidden") return false;
    if (el.tagName === "SUMMARY" && !isFirstSummaryOfDetails(el)) return false;
    if (isInsideClosedDetails(el)) return false;
    if (isHiddenByStyle(el)) return false;

    if (el instanceof HTMLInputElement && el.type === "radio" && el.name) {
      const checked = checkedRadiosByForm.get(el.form)?.get(el.name);
      if (checked && checked !== el) return false;
    }

    return true;
  });
}

function isTextLikeInput(el: HTMLElement): el is HTMLInputElement {
  return el instanceof HTMLInputElement && TEXT_INPUT_TYPES.has((el.type || "text").toLowerCase());
}

function focusTabStop(container: HTMLElement, edge: "first" | "last") {
  const stops = getTabStops(container);
  const start = edge === "first" ? 0 : stops.length - 1;
  const end = edge === "first" ? stops.length : -1;
  const step = edge === "first" ? 1 : -1;

  for (let i = start; i !== end; i += step) {
    const candidate = stops[i]!;
    candidate.focus({ preventScroll: true });
    if (document.activeElement === candidate) {
      if (isTextLikeInput(candidate)) {
        candidate.select();
      }
      return;
    }
  }

  container.focus({ preventScroll: true });
}

interface ModalContentStartProps {
  contentRef: RefObject<HTMLDivElement | null>;
  returnChain: HTMLElement[];
  lastFocusedRef: RefObject<HTMLElement | null>;
  autoFocusedRef: RefObject<HTMLElement | null>;
  removeFocusInRef: RefObject<(() => void) | null>;
  onFocusFirst: () => void;
  onFocusLast: () => void;
}

/**
 * First child inside Dialog.Content so its layout effect mounts together with
 * the portal (including when `open` is true at hydration) and runs before
 * sibling layout effects.
 */
function ModalContentStart({
  contentRef,
  returnChain,
  lastFocusedRef,
  autoFocusedRef,
  removeFocusInRef,
  onFocusFirst,
  onFocusLast,
}: ModalContentStartProps) {
  const sentinelRef = useRef<HTMLSpanElement | null>(null);

  const attachSentinel = useCallback(
    (node: HTMLSpanElement | null) => {
      sentinelRef.current = node;
      removeFocusInRef.current?.();
      if (!node) return;
      const content = node.parentElement;
      if (!content) return;

      // Attach in the ref callback (mutation phase) so we catch React autoFocus even if
      // it fires before useLayoutEffect runs and an outer Radix FocusScope pulls focus back.
      const recordIfInside = (target: EventTarget | null) => {
        if (
          target instanceof HTMLElement &&
          target !== content &&
          content.contains(target) &&
          !target.hasAttribute("data-lcd-focus-sentinel")
        ) {
          autoFocusedRef.current = target;
        }
      };
      const onFocusIn = (event: FocusEvent) => recordIfInside(event.target);
      // An outer FocusScope may reclaim focus during focusout before focusin fires (e.g. jsdom).
      const onFocusOut = (event: FocusEvent) => recordIfInside(event.relatedTarget);
      document.addEventListener("focusin", onFocusIn, true);
      document.addEventListener("focusout", onFocusOut, true);
      const removeFocusIn = () => {
        document.removeEventListener("focusin", onFocusIn, true);
        document.removeEventListener("focusout", onFocusOut, true);
        if (removeFocusInRef.current === removeFocusIn) {
          removeFocusInRef.current = null;
        }
      };
      removeFocusInRef.current = removeFocusIn;
    },
    [autoFocusedRef, removeFocusInRef],
  );

  useLayoutEffect(() => {
    const content = sentinelRef.current?.parentElement;
    if (!content) return;

    registerReturnChain(content, returnChain);

    const active = document.activeElement;
    if (
      active instanceof HTMLElement &&
      active !== content &&
      content.contains(active) &&
      !active.hasAttribute("data-lcd-focus-sentinel")
    ) {
      autoFocusedRef.current = active;
    }

    const observer =
      typeof MutationObserver === "undefined"
        ? null
        : new MutationObserver(() => {
            const last = lastFocusedRef.current;
            if (!last || !content.contains(last)) return;
            const unreachable =
              last.matches(":disabled") || last.closest("[hidden], [inert]") !== null;
            if (!unreachable) return;
            const current = document.activeElement;
            if (current === last || current === document.body || current === null) {
              content.focus({ preventScroll: true });
            }
          });
    observer?.observe(content, {
      subtree: true,
      attributes: true,
      attributeFilter: ["disabled", "hidden", "inert"],
    });

    return () => {
      removeFocusInRef.current?.();
      observer?.disconnect();
    };
  }, [autoFocusedRef, lastFocusedRef, removeFocusInRef, returnChain]);

  return (
    <span
      ref={attachSentinel}
      tabIndex={0}
      data-lcd-focus-sentinel=""
      className={srOnlyStyles.srOnly}
      onFocus={(event) => {
        // Prevent Radix's document focusin listener from recording this sentinel as last focused.
        event.nativeEvent.stopPropagation();
        if (event.relatedTarget === contentRef.current) {
          onFocusFirst();
        } else {
          onFocusLast();
        }
      }}
    />
  );
}

export interface ModalShellProps {
  open: boolean;
  onClose: () => void;
  layer: "dialog" | "drawer";
  className?: string;
  style?: CSSProperties;
  dataAttrs?: Record<string, string | undefined>;
  children: ReactNode;
}

export interface ModalShellTitleProps {
  className?: string;
  children: ReactNode;
}

export function ModalShellTitle({ className, children }: ModalShellTitleProps) {
  return (
    <Dialog.Title asChild>
      <h2 className={className}>{children}</h2>
    </Dialog.Title>
  );
}

export interface ModalShellBodyProps {
  className?: string;
  children: ReactNode;
}

export function ModalShellBody({ className, children }: ModalShellBodyProps) {
  const bodyRef = useRef<HTMLDivElement | null>(null);
  useScrollableTabStop(bodyRef);
  const bodyClassName = [styles.scrollRegion, className ?? ""].filter(Boolean).join(" ");
  return (
    <div ref={bodyRef} className={bodyClassName}>
      {children}
    </div>
  );
}

type ModalLayerProps = Omit<ModalShellProps, "open">;

function ModalLayer({ onClose, layer, className, style, dataAttrs, children }: ModalLayerProps) {
  const { portalContainer } = useModernUI();
  const isNested = useContext(NestedModalContext);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const pendingEscapeRef = useRef<KeyboardEvent | null>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);
  const autoFocusedRef = useRef<HTMLElement | null>(null);
  const removeFocusInRef = useRef<(() => void) | null>(null);
  const overlayPressMayCloseRef = useRef(false);
  const popoversRef = useRef<Set<HTMLElement>>(new Set());

  const registerPopover = useCallback((element: HTMLElement) => {
    const popovers = popoversRef.current;
    popovers.add(element);
    return () => {
      popovers.delete(element);
    };
  }, []);

  const hasLayerAbove = () => {
    if (contentRef.current?.style.pointerEvents === "none") {
      return true;
    }
    for (const popover of popoversRef.current) {
      if (popover.getAttribute("data-state") === "open") {
        return true;
      }
    }
    return false;
  };

  // Capture return chain during initial render so an autoFocus child or sibling
  // layer closing in the same commit cannot overwrite it before layout effects run.
  const [returnChain] = useState<HTMLElement[]>(captureReturnChain);

  // Delay nested portal insertion by one layout commit so a nested modal opened
  // simultaneously with its parent is always appended after the outer one in body.
  const [ready, setReady] = useState(!isNested);

  useLayoutEffect(() => {
    if (isNested && !ready) {
      setReady(true);
    }
  }, [isNested, ready]);

  if (!ready) return null;

  const focusFirstTabStop = () => {
    const content = contentRef.current;
    if (!content) return;
    focusTabStop(content, "first");
  };

  const focusLastTabStop = () => {
    const content = contentRef.current;
    if (!content) return;
    focusTabStop(content, "last");
  };

  const layerClass = layer === "drawer" ? styles.drawer : styles.dialog;
  const overlayClassName = [styles.overlay, layerClass].join(" ");
  const contentClassName = [styles.content, layerClass, className ?? ""].filter(Boolean).join(" ");

  return (
    <Dialog.Root
      open
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
    >
      <Dialog.Portal container={portalContainer ?? undefined}>
        {/* Handle outside dismissal on the overlay instead of Radix's document listener:
            non-modal popovers let both layers close on one click, and closing a menu on
            pointerdown re-registers the dialog's listener so Radix swallows the next press. */}
        <Dialog.Overlay
          className={overlayClassName}
          {...overlayEventBlockers}
          onPointerDownCapture={(event) => {
            overlayPressMayCloseRef.current =
              event.button === 0 && !event.ctrlKey && !hasLayerAbove();
          }}
          onClick={(event) => {
            overlayEventBlockers.onClick(event);
            const mayClose = overlayPressMayCloseRef.current;
            overlayPressMayCloseRef.current = false;
            if (mayClose) {
              onClose();
            }
          }}
        />
        <Dialog.Content
          ref={contentRef}
          tabIndex={-1}
          aria-describedby={undefined}
          aria-modal={undefined}
          data-lcd-modal=""
          className={contentClassName}
          style={style}
          {...dataAttrs}
          {...overlayEventBlockers}
          onFocus={(event) => {
            if (
              event.target instanceof HTMLElement &&
              !event.target.hasAttribute("data-lcd-focus-sentinel")
            ) {
              lastFocusedRef.current = event.target;
            }
          }}
          onKeyDown={(event) => {
            overlayEventBlockers.onKeyDown(event);
            if (event.key === "Tab" && event.shiftKey && event.target === contentRef.current) {
              event.preventDefault();
              focusLastTabStop();
              return;
            }
            if (event.nativeEvent === pendingEscapeRef.current) {
              pendingEscapeRef.current = null;
              onClose();
            }
          }}
          onEscapeKeyDown={(event) => {
            const content = contentRef.current;
            const target = event.target;
            // Radix listens for Escape on document in capture phase, before children can call
            // stopPropagation(). Defer dismissal to React's bubbling onKeyDown so a child such
            // as ModernSearchBar can keep the dialog open.
            if (content && target instanceof Node && content.contains(target)) {
              event.preventDefault();
              pendingEscapeRef.current = event;
            }
          }}
          onPointerDownOutside={(event) => {
            event.preventDefault();
          }}
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            removeFocusInRef.current?.();
            const content = contentRef.current;
            if (!content) return;
            const recorded = autoFocusedRef.current;
            if (
              recorded &&
              recorded.isConnected &&
              content.contains(recorded) &&
              !recorded.matches(":disabled")
            ) {
              recorded.focus({ preventScroll: true });
              return;
            }
            content.focus({ preventScroll: true });
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            // React StrictMode runs unmount/cleanup while the dialog stays mounted and connected.
            if (event.target instanceof Node && event.target.isConnected) return;
            const closingLayer =
              event.target instanceof Element ? event.target : contentRef.current;
            const chain = closingLayer ? getReturnChain(closingLayer) : returnChain;
            const active = document.activeElement;
            if (active === null || active === document.body) {
              restoreFocus(chain);
              return;
            }
            const otherLayer = active.closest(MODAL_LAYER_SELECTOR);
            if (otherLayer && otherLayer !== closingLayer) {
              appendReturnChain(otherLayer, chain);
            }
          }}
        >
          <ModalContentStart
            contentRef={contentRef}
            returnChain={returnChain}
            lastFocusedRef={lastFocusedRef}
            autoFocusedRef={autoFocusedRef}
            removeFocusInRef={removeFocusInRef}
            onFocusFirst={focusFirstTabStop}
            onFocusLast={focusLastTabStop}
          />
          <NestedModalContext.Provider value={true}>
            <ModalPopoverContext.Provider value={registerPopover}>
              {children}
            </ModalPopoverContext.Provider>
          </NestedModalContext.Provider>
          <span
            tabIndex={0}
            data-lcd-focus-sentinel=""
            className={srOnlyStyles.srOnly}
            onFocus={(event) => {
              // Prevent Radix's document focusin listener from recording this sentinel as last focused.
              event.nativeEvent.stopPropagation();
              focusFirstTabStop();
            }}
          />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function ModalShell({ open, ...rest }: ModalShellProps) {
  return open ? <ModalLayer {...rest} /> : null;
}
