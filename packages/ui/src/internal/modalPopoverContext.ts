"use client";

import { createContext } from "react";

export type RegisterModalPopover = (element: HTMLElement) => () => void;

export const ModalPopoverContext = createContext<RegisterModalPopover | null>(null);
