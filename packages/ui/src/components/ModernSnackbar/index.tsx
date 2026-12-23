"use client";

import * as Toast from "@radix-ui/react-toast";
import { useRef, type ReactNode, type RefObject } from "react";
import AlertCircleIcon from "../../icons/AlertCircleIcon";
import AlertIcon from "../../icons/AlertIcon";
import CheckCircleIcon from "../../icons/CheckCircleIcon";
import HelpIcon from "../../icons/HelpIcon";
import XIcon from "../../icons/XIcon";
import { OverlayPortal } from "../../internal/OverlayPortal";
import { overlayEventBlockers } from "../../internal/overlayEvents";
import { useModernUI } from "../../provider/ModernUIProvider";
import { ModernIconButton } from "../ModernIconButton";
import styles from "./ModernSnackbar.module.css";
import { useAutoHide } from "./useAutoHide";

export type ModernSnackbarSeverity = "success" | "error" | "warning" | "info";
export type ModernSnackbarPosition = "bottom-right" | "bottom-center" | "top-right" | "top-center";

export interface ModernSnackbarProps {
  open: boolean;
  message: ReactNode;
  severity?: ModernSnackbarSeverity;
  onClose: () => void;
  autoHideDuration?: number | null;
  position?: ModernSnackbarPosition;
  showClose?: boolean;
}

const SEVERITY_ICONS = {
  success: CheckCircleIcon,
  error: AlertCircleIcon,
  warning: AlertIcon,
  info: HelpIcon,
} as const;

interface ActiveToastProps {
  message: ReactNode;
  severity: ModernSnackbarSeverity;
  onClose: () => void;
  autoHideDuration: number | null;
  position: ModernSnackbarPosition;
  showClose: boolean;
  closeLabel: string;
  pausedRef: RefObject<boolean>;
  viewportRef: RefObject<HTMLOListElement | null>;
}

function ActiveToast({
  message,
  severity,
  onClose,
  autoHideDuration,
  position,
  showClose,
  closeLabel,
  pausedRef,
  viewportRef,
}: ActiveToastProps) {
  const { pause, resume } = useAutoHide(autoHideDuration, onClose, pausedRef, viewportRef);
  const Icon = SEVERITY_ICONS[severity];

  return (
    <Toast.Root
      open
      type={severity === "error" ? "foreground" : "background"}
      className={styles.toast}
      style={{ pointerEvents: "auto" }}
      data-severity={severity}
      data-position={position}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
      onPause={pause}
      onResume={resume}
      {...overlayEventBlockers}
    >
      <span className={styles.icon}>
        <Icon size={18} />
      </span>
      <Toast.Description className={styles.message}>{message}</Toast.Description>
      {showClose ? (
        <span className={styles.closeWrap} data-radix-toast-announce-exclude="">
          <ModernIconButton label={closeLabel} tone="inherit" size="small" onClick={onClose}>
            <XIcon size={18} />
          </ModernIconButton>
        </span>
      ) : null}
    </Toast.Root>
  );
}

interface OpenSnackbarProps {
  message: ReactNode;
  severity: ModernSnackbarSeverity;
  onClose: () => void;
  autoHideDuration: number | null;
  position: ModernSnackbarPosition;
  showClose: boolean;
}

function OpenSnackbar({
  message,
  severity,
  onClose,
  autoHideDuration,
  position,
  showClose,
}: OpenSnackbarProps) {
  const { messages, portalContainer } = useModernUI();
  const pausedRef = useRef(false);
  const viewportRef = useRef<HTMLOListElement | null>(null);
  const swipeDirection =
    position === "bottom-center" ? "down" : position === "top-center" ? "up" : "right";
  const toastKey = typeof message === "string" ? `${severity}:${message}` : severity;

  return (
    <OverlayPortal>
      <Toast.Provider
        label={messages.notifications}
        duration={Infinity}
        swipeDirection={swipeDirection}
        announcerContainer={portalContainer ?? undefined}
      >
        <ActiveToast
          key={toastKey}
          message={message}
          severity={severity}
          onClose={onClose}
          autoHideDuration={autoHideDuration}
          position={position}
          showClose={showClose}
          closeLabel={messages.close}
          pausedRef={pausedRef}
          viewportRef={viewportRef}
        />
        <Toast.Viewport
          ref={viewportRef}
          className={styles.viewport}
          data-position={position}
          label={`${messages.notifications} ({hotkey})`}
        />
      </Toast.Provider>
    </OverlayPortal>
  );
}

export function ModernSnackbar({
  open,
  message,
  severity = "info",
  onClose,
  autoHideDuration = 3000,
  position = "bottom-right",
  showClose = false,
}: ModernSnackbarProps) {
  if (!open) return null;
  return (
    <OpenSnackbar
      message={message}
      severity={severity}
      onClose={onClose}
      autoHideDuration={autoHideDuration}
      position={position}
      showClose={showClose}
    />
  );
}
