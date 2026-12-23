"use client";

import * as Dialog from "@radix-ui/react-dialog";
import {
  createContext,
  useContext,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { useModernUI } from "../../provider/ModernUIProvider";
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

const TAB_STOP_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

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
  const checkedRadios = new Map<string, HTMLInputElement>();

  for (const el of candidates) {
    if (el instanceof HTMLInputElement && el.type === "radio" && el.name && el.checked) {
      checkedRadios.set(el.name, el);
    }
  }

  return candidates.filter((el) => {
    if (el.hasAttribute("data-lcd-focus-sentinel")) return false;
    if (el.matches(":disabled")) return false;
    if (el.closest("[hidden], [inert]") !== null) return false;
    if (el instanceof HTMLInputElement && el.type === "hidden") return false;
    if (isHiddenByStyle(el)) return false;

    if (el instanceof HTMLInputElement && el.type === "radio" && el.name) {
      const checked = checkedRadios.get(el.name);
      if (checked && checked !== el) return false;
    }

    return true;
  });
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

  useLayoutEffect(() => {
    if (!ready) return;
    const content = contentRef.current;
    if (!content) return;

    registerReturnChain(content, returnChain);

    if (typeof MutationObserver === "undefined") return;
    const observer = new MutationObserver(() => {
      const last = lastFocusedRef.current;
      if (!last || !content.contains(last)) return;
      const unreachable = last.matches(":disabled") || last.closest("[hidden], [inert]") !== null;
      if (!unreachable) return;
      const active = document.activeElement;
      if (active === last || active === document.body || active === null) {
        content.focus({ preventScroll: true });
      }
    });
    observer.observe(content, {
      subtree: true,
      attributes: true,
      attributeFilter: ["disabled", "hidden", "inert"],
    });
    return () => {
      observer.disconnect();
    };
  }, [ready, returnChain]);

  if (!ready) return null;

  const focusFirstTabStop = () => {
    const content = contentRef.current;
    if (!content) return;
    const stops = getTabStops(content);
    (stops[0] ?? content).focus({ preventScroll: true });
  };

  const focusLastTabStop = () => {
    const content = contentRef.current;
    if (!content) return;
    const stops = getTabStops(content);
    (stops[stops.length - 1] ?? content).focus({ preventScroll: true });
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
        <Dialog.Overlay className={overlayClassName} {...overlayEventBlockers} />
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
            if (event.detail.originalEvent.button !== 0) {
              event.preventDefault();
            }
          }}
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            contentRef.current?.focus({ preventScroll: true });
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
          <span
            tabIndex={0}
            data-lcd-focus-sentinel=""
            className={srOnlyStyles.srOnly}
            onFocus={(event) => {
              if (event.relatedTarget === contentRef.current) {
                focusFirstTabStop();
              } else {
                focusLastTabStop();
              }
            }}
          />
          <NestedModalContext.Provider value={true}>{children}</NestedModalContext.Provider>
          <span
            tabIndex={0}
            data-lcd-focus-sentinel=""
            className={srOnlyStyles.srOnly}
            onFocus={focusFirstTabStop}
          />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function ModalShell({ open, ...rest }: ModalShellProps) {
  return open ? <ModalLayer {...rest} /> : null;
}
