"use client";

import type { DOMAttributes } from "react";

function stop(event: { isPropagationStopped(): boolean }) {
  event.isPropagationStopped = () => true;
}

/**
 * React events bubble through portals to the component that opened the layer,
 * so a click in a menu would also click the table row around its button.
 * Override `isPropagationStopped` instead of calling `stopPropagation()` because
 * `stopPropagation()` also stops the native event at the React root, so
 * `document`-level listeners such as Radix Popover never see the click.
 * Do NOT stop pointerdown or touch events: Radix listens for them on `document`.
 */
export const overlayEventBlockers = {
  onClick: stop,
  onDoubleClick: stop,
  onContextMenu: stop,
  onMouseDown: stop,
  onMouseUp: stop,
  onKeyDown: stop,
  onKeyUp: stop,
  onSubmit: stop,
  onReset: stop,
  onChange: stop,
  onInput: stop,
} satisfies DOMAttributes<HTMLElement>;
