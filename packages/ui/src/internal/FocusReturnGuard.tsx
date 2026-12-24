"use client";

import { Component, type ReactNode, type RefObject } from "react";

interface FocusReturnGuardProps {
  open: boolean;
  panelRef: RefObject<HTMLElement | null>;
  triggerRef: RefObject<HTMLElement | null>;
  children: ReactNode;
}

/**
 * Captures whether focus sits inside `panelRef` immediately before React
 * mutates the DOM on close. Restores focus to `triggerRef` only if focus
 * fell to `body`, became `null`, or remained inside the closed panel.
 */
export class FocusReturnGuard extends Component<FocusReturnGuardProps> {
  getSnapshotBeforeUpdate(prevProps: FocusReturnGuardProps): boolean {
    if (!prevProps.open || this.props.open) return false;
    const active = document.activeElement;
    return Boolean(active && this.props.panelRef.current?.contains(active));
  }

  componentDidUpdate(
    _prevProps: FocusReturnGuardProps,
    _prevState: object,
    focusWasInside: boolean,
  ) {
    if (!focusWasInside) return;
    const active = document.activeElement;
    if (
      active === null ||
      active === document.body ||
      this.props.panelRef.current?.contains(active)
    ) {
      this.props.triggerRef.current?.focus();
    }
  }

  render() {
    return this.props.children;
  }
}
