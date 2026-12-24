"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type FocusEvent,
  type HTMLAttributes,
  type ReactNode,
  type Ref,
} from "react";
import ChevronIcon from "../../icons/ChevronIcon";
import styles from "./ModernAccordion.module.css";

export interface ModernAccordionProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  title: ReactNode;
  icon?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  size?: "small" | "medium";
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  keepMounted?: boolean;
  disabled?: boolean;
  ref?: Ref<HTMLDivElement>;
}

const CLOSE_UNMOUNT_DELAY_MS = 180;

/**
 * Single collapsible card panel with accessible heading button and optional
 * trailing actions outside the trigger.
 */
export function ModernAccordion({
  title,
  icon,
  actions,
  children,
  size = "medium",
  headingLevel = 3,
  open,
  defaultOpen = false,
  onOpenChange,
  keepMounted = true,
  disabled = false,
  className,
  style,
  ref,
  ...rest
}: ModernAccordionProps) {
  const isControlled = open !== undefined;
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const isOpen = isControlled ? open : uncontrolledOpen;

  const panelId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const prevOpenRef = useRef(isOpen);
  const focusInsidePanelRef = useRef(false);

  // Track whether children should be rendered (for keepMounted={false}) and
  // whether the open transition has finished (so overflow: visible does not
  // clip focus rings inside the body).
  const [renderedLazy, setRenderedLazy] = useState(isOpen);
  const [settledOpen, setSettledOpen] = useState(isOpen);

  useEffect(() => {
    if (isOpen) {
      setRenderedLazy(true);
      const timer = window.setTimeout(() => {
        setSettledOpen(true);
      }, CLOSE_UNMOUNT_DELAY_MS);
      return () => window.clearTimeout(timer);
    }

    setSettledOpen(false);
    if (keepMounted) return;

    const timer = window.setTimeout(() => {
      setRenderedLazy(false);
    }, CLOSE_UNMOUNT_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [isOpen, keepMounted]);

  useLayoutEffect(() => {
    const wasOpen = prevOpenRef.current;
    prevOpenRef.current = isOpen;
    if (wasOpen && !isOpen) {
      const active = document.activeElement;
      const focusWasInside =
        focusInsidePanelRef.current || Boolean(active && panelRef.current?.contains(active));
      if (focusWasInside) {
        focusInsidePanelRef.current = false;
        triggerRef.current?.focus();
      }
    }
  }, [isOpen]);

  const handleToggle = () => {
    if (disabled) return;
    const next = !isOpen;
    if (!isControlled) {
      setUncontrolledOpen(next);
    }
    onOpenChange?.(next);
  };

  const handlePanelFocus = (event: FocusEvent<HTMLDivElement>) => {
    if (panelRef.current?.contains(event.target as Node)) {
      focusInsidePanelRef.current = true;
    }
  };

  const handlePanelBlur = (event: FocusEvent<HTMLDivElement>) => {
    const nextTarget = event.relatedTarget as Node | null;
    if (!nextTarget || !panelRef.current?.contains(nextTarget)) {
      focusInsidePanelRef.current = false;
    }
  };

  const shouldRenderChildren = keepMounted || isOpen || renderedLazy;
  const Heading = `h${headingLevel}` as "h2" | "h3" | "h4" | "h5" | "h6";
  const rootClass = [styles.root, className ?? ""].filter(Boolean).join(" ");

  return (
    <div
      {...rest}
      ref={ref}
      className={rootClass}
      style={style}
      data-open={isOpen ? "true" : "false"}
      data-size={size}
      data-settled={isOpen && settledOpen ? "true" : undefined}
    >
      <div className={styles.header}>
        <Heading className={styles.heading}>
          <button
            ref={triggerRef}
            type="button"
            className={styles.trigger}
            aria-expanded={isOpen}
            aria-controls={panelId}
            disabled={disabled}
            onClick={handleToggle}
          >
            {icon ? (
              <span className={styles.icon} aria-hidden="true">
                {icon}
              </span>
            ) : null}
            <span className={styles.title}>{title}</span>
            <span className={styles.chevron} aria-hidden="true">
              <ChevronIcon size={size === "small" ? 16 : 18} />
            </span>
          </button>
        </Heading>
        {actions ? <div className={styles.actions}>{actions}</div> : null}
      </div>
      <div
        ref={panelRef}
        id={panelId}
        className={styles.panel}
        inert={!isOpen}
        onFocus={handlePanelFocus}
        onBlur={handlePanelBlur}
      >
        <div className={styles.panelInner}>
          <div className={styles.body}>{shouldRenderChildren ? children : null}</div>
        </div>
      </div>
    </div>
  );
}
