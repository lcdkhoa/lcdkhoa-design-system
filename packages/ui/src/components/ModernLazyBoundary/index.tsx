"use client";

import { Component, type ReactNode } from "react";
import RotateRightIcon from "../../icons/RotateRightIcon";
import { useModernUI } from "../../provider/ModernUIProvider";
import { ModernAlert } from "../ModernAlert";
import { ModernButton } from "../ModernButton";
import styles from "./ModernLazyBoundary.module.css";

const CHUNK_ERROR_PATTERN =
  /Failed to (load chunk|fetch dynamically imported module)|Loading chunk .* failed|Importing a module script failed/i;

function isChunkLoadError(error: unknown): boolean {
  if (typeof error !== "object" || error === null) return false;
  const { name, message } = error as { name?: unknown; message?: unknown };
  if (name === "ChunkLoadError") return true;
  return typeof message === "string" && CHUNK_ERROR_PATTERN.test(message);
}

function LazyFallback({ onReload }: { onReload?: () => void }) {
  const { messages } = useModernUI();
  const handleReload = onReload ?? (() => window.location.reload());

  return (
    <ModernAlert severity="error">
      <div className={styles.row}>
        <div className={styles.message}>{messages.loadFailed}</div>
        <ModernButton startIcon={<RotateRightIcon size={18} />} onClick={handleReload}>
          {messages.reloadPage}
        </ModernButton>
      </div>
    </ModernAlert>
  );
}

export interface ModernLazyBoundaryProps {
  children: ReactNode;
  onReload?: () => void;
}

interface ModernLazyBoundaryState {
  error: unknown;
  hasError: boolean;
}

export class ModernLazyBoundary extends Component<
  ModernLazyBoundaryProps,
  ModernLazyBoundaryState
> {
  state: ModernLazyBoundaryState = { error: null, hasError: false };

  static getDerivedStateFromError(error: unknown): ModernLazyBoundaryState {
    return { error, hasError: true };
  }

  render() {
    const { error, hasError } = this.state;
    if (hasError) {
      if (!isChunkLoadError(error)) {
        throw error;
      }
      return <LazyFallback onReload={this.props.onReload} />;
    }
    return this.props.children;
  }
}
