"use client";

import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import {
  useId,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type PointerEvent,
  type ReactElement,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";
import CheckIcon from "../../icons/CheckIcon";
import panelStyles from "../../internal/FloatingPanel.module.css";
import { hasContent } from "../../internal/hasContent";
import { overlayEventBlockers } from "../../internal/overlayEvents";
import { useLayerOpen } from "../../internal/useLayerOpen";
import { useTapDismiss } from "../../internal/useTapDismiss";
import { useTriggerId } from "../../internal/useTriggerId";
import { withFallbackId } from "../../internal/withFallbackId";
import { useModernUI } from "../../provider/ModernUIProvider";
import styles from "./ModernMenu.module.css";

export type ModernMenuItem =
  | {
      type?: "item";
      key?: string;
      label: ReactNode;
      icon?: ReactNode;
      onSelect?: () => void;
      href?: string;
      target?: string;
      rel?: string;
      tone?: "default" | "error";
      selected?: boolean;
      disabled?: boolean;
      textValue?: string;
    }
  | { type: "label"; key?: string; label: ReactNode }
  | { type: "separator"; key?: string };

export interface ModernMenuProps {
  trigger: ReactElement;
  items: ReadonlyArray<ModernMenuItem | null | undefined | false>;
  header?: ReactNode;
  align?: "start" | "end";
  minWidth?: number;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  "aria-label"?: string;
  className?: string;
  style?: CSSProperties;
}

type ActionMenuItem = Extract<ModernMenuItem, { type?: "item" }>;

type MenuBlock =
  | { type: "item"; key: string; item: ActionMenuItem }
  | { type: "separator"; key: string }
  | {
      type: "group";
      key: string;
      label: ReactNode;
      items: Array<{ key: string; item: ActionMenuItem }>;
    };

function buildMenuBlocks(
  items: ReadonlyArray<ModernMenuItem | null | undefined | false>,
): MenuBlock[] {
  const compact: Array<{ key: string; item: ModernMenuItem }> = [];
  items.forEach((raw, index) => {
    if (!raw) return;
    compact.push({ key: raw.key ?? `i-${index}`, item: raw });
  });

  // Drop leading, trailing, and consecutive separators.
  const cleaned: Array<{ key: string; item: ModernMenuItem }> = [];
  for (const entry of compact) {
    if (entry.item.type === "separator") {
      if (cleaned.length === 0) continue;
      if (cleaned[cleaned.length - 1]!.item.type === "separator") continue;
    }
    cleaned.push(entry);
  }
  while (cleaned.length > 0 && cleaned[cleaned.length - 1]!.item.type === "separator") {
    cleaned.pop();
  }

  const blocks: MenuBlock[] = [];
  let currentGroup: {
    type: "group";
    key: string;
    label: ReactNode;
    items: Array<{ key: string; item: ActionMenuItem }>;
  } | null = null;

  for (const entry of cleaned) {
    if (entry.item.type === "label") {
      if (currentGroup) {
        blocks.push(currentGroup);
      }
      currentGroup = {
        type: "group",
        key: entry.key,
        label: entry.item.label,
        items: [],
      };
    } else if (entry.item.type === "separator") {
      if (currentGroup) {
        blocks.push(currentGroup);
        currentGroup = null;
      }
      blocks.push({ type: "separator", key: entry.key });
    } else {
      if (currentGroup) {
        currentGroup.items.push({ key: entry.key, item: entry.item });
      } else {
        blocks.push({ type: "item", key: entry.key, item: entry.item });
      }
    }
  }
  if (currentGroup) {
    blocks.push(currentGroup);
  }
  return blocks;
}

export function ModernMenu({
  trigger,
  items,
  header,
  align = "start",
  minWidth,
  open: openProp,
  onOpenChange,
  "aria-label": ariaLabel,
  className,
  style,
}: ModernMenuProps) {
  const { LinkComponent, portalContainer } = useModernUI();
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const { triggerId, labelId } = useTriggerId(trigger, triggerRef);
  const headerId = useId();
  const baseLabelId = useId();

  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const isOpen = openProp !== undefined ? openProp : uncontrolledOpen;
  const renderedOpen = useLayerOpen(isOpen);
  const openRef = useRef(isOpen);
  const latestOpenRef = useRef(isOpen);
  openRef.current = isOpen;
  latestOpenRef.current = isOpen;

  const contentRef = useRef<HTMLDivElement | null>(null);
  const lastPointerTypeRef = useRef<string | null>(null);

  const setOpen = (next: boolean) => {
    if (openRef.current === next) return;
    openRef.current = next;
    // Sync back after the current tick so controlled callers that reject the
    // change still receive subsequent requests while same-tick duplicates dedupe.
    queueMicrotask(() => {
      openRef.current = latestOpenRef.current;
    });
    if (openProp === undefined) {
      setUncontrolledOpen(next);
    }
    onOpenChange?.(next);
  };

  const handleTriggerPointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.defaultPrevented) return;
    lastPointerTypeRef.current = event.pointerType;
    // Prevent touch/pen from opening on pointerdown so scrolling over the button does not trigger the menu.
    if (event.pointerType !== "mouse") {
      event.preventDefault();
    }
  };

  const handleTriggerClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (event.defaultPrevented) return;
    const pointerType = lastPointerTypeRef.current;
    lastPointerTypeRef.current = null;
    if (pointerType === "mouse" && event.detail !== 0) return;
    setOpen(!openRef.current);
  };

  const blocks = buildMenuBlocks(items);
  const showHeader = hasContent(header);
  const handlePointerDownOutside = useTapDismiss(() => setOpen(false));

  const renderActionItem = (key: string, item: ActionMenuItem) => {
    const isLink = Boolean(item.href) && !item.disabled;
    const isSelectable = item.selected !== undefined;
    const rel = item.rel ?? (item.target === "_blank" ? "noopener noreferrer" : undefined);

    const handleSelect = () => {
      if (isLink) {
        item.onSelect?.();
        return;
      }
      // Close synchronously so a dialog opened inside onSelect can take focus and body loses pointer-events: none.
      flushSync(() => {
        setOpen(false);
      });
      triggerRef.current?.focus({ preventScroll: true });
      item.onSelect?.();
    };

    const innerContent = (
      <>
        {hasContent(item.icon) ? <span className={styles.icon}>{item.icon}</span> : null}
        <span className={styles.label}>{item.label}</span>
        {item.selected ? (
          <span className={styles.check}>
            <CheckIcon size={18} />
          </span>
        ) : null}
      </>
    );

    const itemProps = {
      className: styles.item,
      disabled: item.disabled,
      textValue: item.textValue,
      ...(isSelectable ? { role: "menuitemradio", "aria-checked": item.selected } : {}),
      "data-selected": item.selected ? "true" : undefined,
      "data-tone": item.tone === "error" ? "error" : undefined,
      onSelect: handleSelect,
    };

    if (isLink && item.href) {
      if (LinkComponent !== "a") {
        return (
          <DropdownMenu.Item key={key} {...itemProps} asChild>
            <LinkComponent href={item.href} target={item.target} rel={rel} className={styles.item}>
              {innerContent}
            </LinkComponent>
          </DropdownMenu.Item>
        );
      }
      return (
        <DropdownMenu.Item key={key} {...itemProps} asChild>
          <a href={item.href} target={item.target} rel={rel} className={styles.item}>
            {innerContent}
          </a>
        </DropdownMenu.Item>
      );
    }

    return (
      <DropdownMenu.Item key={key} {...itemProps}>
        {innerContent}
      </DropdownMenu.Item>
    );
  };

  const contentClassName = [panelStyles.panel, styles.menu, className ?? ""]
    .filter(Boolean)
    .join(" ");

  return (
    <DropdownMenu.Root modal open={renderedOpen} onOpenChange={setOpen}>
      <DropdownMenu.Trigger
        asChild
        id={triggerId}
        ref={triggerRef}
        onPointerDown={handleTriggerPointerDown}
        onClick={handleTriggerClick}
      >
        {withFallbackId(trigger, triggerId)}
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal container={portalContainer ?? undefined}>
        <DropdownMenu.Content
          ref={contentRef}
          sideOffset={4}
          collisionPadding={8}
          align={align}
          loop
          aria-label={ariaLabel}
          aria-labelledby={ariaLabel !== undefined ? undefined : labelId}
          aria-describedby={showHeader ? headerId : undefined}
          className={contentClassName}
          style={{ minWidth, ...style }}
          onPointerDownOutside={handlePointerDownOutside}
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
          {showHeader ? (
            <div id={headerId} className={styles.header}>
              {header}
            </div>
          ) : null}
          {blocks.map((block, blockIndex) => {
            if (block.type === "separator") {
              return <DropdownMenu.Separator key={block.key} className={styles.separator} />;
            }
            if (block.type === "group") {
              const labelId = `${baseLabelId}-${blockIndex}`;
              return (
                <DropdownMenu.Group key={block.key} aria-labelledby={labelId}>
                  <DropdownMenu.Label id={labelId} className={styles.groupLabel}>
                    {block.label}
                  </DropdownMenu.Label>
                  {block.items.map((entry) => renderActionItem(entry.key, entry.item))}
                </DropdownMenu.Group>
              );
            }
            return renderActionItem(block.key, block.item);
          })}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
