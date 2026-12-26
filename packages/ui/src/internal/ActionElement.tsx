"use client";

import { Slot, Slottable } from "@radix-ui/react-slot";
import {
  cloneElement,
  isValidElement,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
} from "react";
import { useModernUI } from "../provider/ModernUIProvider";
import styles from "./ActionElement.module.css";
import { withFallbackId } from "./withFallbackId";

export interface ActionElementProps {
  asChild: boolean;
  href?: string;
  target?: string;
  rel?: string;
  type: ButtonHTMLAttributes<HTMLButtonElement>["type"];
  isInert: boolean;
  loading: boolean;
  className: string;
  ariaLabel?: string;
  dataVariant?: string;
  tabIndex?: number;
  role?: string;
  onClick?: (event: MouseEvent<HTMLElement>) => void;
  ref?: Ref<HTMLButtonElement | HTMLAnchorElement>;
  rest: Record<string, unknown>;
  content: ReactNode;
  slottedChild?: ReactNode;
  slotStart?: ReactNode;
  slotEnd?: ReactNode;
  transformSlottedChildren?: (inner: ReactNode) => ReactNode;
}

export function ActionElement({
  asChild,
  href,
  target,
  rel,
  type,
  isInert,
  loading,
  className,
  ariaLabel,
  dataVariant,
  tabIndex,
  role,
  onClick,
  ref,
  rest,
  content,
  slottedChild,
  slotStart,
  slotEnd,
  transformSlottedChildren,
}: ActionElementProps) {
  const { LinkComponent } = useModernUI();
  const resolvedRel = target === "_blank" && !rel ? "noopener noreferrer" : rel;

  const handleClick = (event: MouseEvent<HTMLElement>) => {
    if (isInert) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    onClick?.(event);
  };

  if (asChild) {
    let child = slottedChild;
    let resolvedRole = role;
    let stripHref = false;
    let inertClass = "";

    if (isValidElement(child)) {
      const childEl = child as ReactElement<Record<string, unknown>>;
      const childProps = childEl.props;
      const overrides: Record<string, unknown> = {};

      if (isInert) {
        overrides.onClick = undefined;
        if (typeof childEl.type === "string") {
          stripHref = true;
          overrides.href = undefined;
          if (childEl.type === "a") {
            resolvedRole = role ?? (childProps.role as string | undefined) ?? "link";
            overrides.role = resolvedRole;
          }
        } else {
          inertClass = styles.inert ?? "";
        }
      }

      if (transformSlottedChildren) {
        child = cloneElement(
          childEl,
          overrides,
          transformSlottedChildren(childProps.children as ReactNode),
        );
      } else if (Object.keys(overrides).length > 0) {
        child = cloneElement(childEl, overrides);
      }
      child = withFallbackId(child, rest.id);
    }

    const slotProps: Record<string, unknown> = {
      ...rest,
      ref,
      className: inertClass ? `${className} ${inertClass}` : className,
      "aria-label": ariaLabel ?? rest["aria-label"],
      "data-variant": dataVariant,
      "aria-busy": (loading ? true : undefined) ?? rest["aria-busy"],
      "aria-disabled": (isInert ? true : undefined) ?? rest["aria-disabled"],
      role: resolvedRole,
      tabIndex: isInert ? -1 : tabIndex,
      ...(stripHref ? { href: undefined } : href !== undefined ? { href } : {}),
      target,
      rel: resolvedRel,
      onClick: handleClick,
    };

    return (
      <Slot {...slotProps}>
        {slotStart}
        <Slottable>{child}</Slottable>
        {slotEnd}
      </Slot>
    );
  }

  if (href !== undefined) {
    const anchorProps: AnchorHTMLAttributes<HTMLAnchorElement> & {
      ref?: Ref<HTMLAnchorElement>;
      "data-variant"?: string;
    } = {
      ...(rest as AnchorHTMLAttributes<HTMLAnchorElement>),
      ref: ref as Ref<HTMLAnchorElement>,
      className,
      "aria-label": ariaLabel ?? (rest["aria-label"] as string | undefined),
      "data-variant": dataVariant,
      "aria-busy":
        (loading ? true : undefined) ??
        (rest["aria-busy"] as AnchorHTMLAttributes<HTMLAnchorElement>["aria-busy"]),
      "aria-disabled":
        (isInert ? true : undefined) ??
        (rest["aria-disabled"] as AnchorHTMLAttributes<HTMLAnchorElement>["aria-disabled"]),
      role: isInert ? (role ?? "link") : role,
      tabIndex: isInert ? -1 : tabIndex,
      href: isInert ? undefined : href,
      target,
      rel: resolvedRel,
      onClick: handleClick as unknown as AnchorHTMLAttributes<HTMLAnchorElement>["onClick"],
    };

    if (LinkComponent !== "a" && !isInert) {
      return (
        <LinkComponent {...anchorProps} href={href}>
          {content}
        </LinkComponent>
      );
    }

    return <a {...anchorProps}>{content}</a>;
  }

  return (
    <button
      {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)}
      ref={ref as Ref<HTMLButtonElement>}
      type={type}
      disabled={isInert}
      aria-label={ariaLabel ?? (rest["aria-label"] as string | undefined)}
      aria-busy={
        (loading ? true : undefined) ??
        (rest["aria-busy"] as ButtonHTMLAttributes<HTMLButtonElement>["aria-busy"])
      }
      aria-disabled={
        (isInert ? true : undefined) ??
        (rest["aria-disabled"] as ButtonHTMLAttributes<HTMLButtonElement>["aria-disabled"])
      }
      data-variant={dataVariant}
      role={role}
      tabIndex={tabIndex}
      className={className}
      onClick={handleClick as unknown as ButtonHTMLAttributes<HTMLButtonElement>["onClick"]}
    >
      {content}
    </button>
  );
}
