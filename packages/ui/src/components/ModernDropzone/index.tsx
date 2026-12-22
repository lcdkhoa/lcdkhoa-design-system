"use client";

import {
  useRef,
  useState,
  type CSSProperties,
  type DragEvent,
  type ReactNode,
  type Ref,
} from "react";
import UploadIcon from "../../icons/UploadIcon";
import { hasContent } from "../../internal/hasContent";
import { useModernUI } from "../../provider/ModernUIProvider";
import styles from "./ModernDropzone.module.css";

export interface ModernDropzoneProps {
  onFiles: (files: File[]) => void;
  onReject?: (files: File[]) => void;
  accept?: string;
  multiple?: boolean;
  label?: ReactNode;
  hint?: ReactNode;
  busy?: boolean;
  disabled?: boolean;
  id?: string;
  className?: string;
  style?: CSSProperties;
  "aria-describedby"?: string;
  "aria-label"?: string;
  ref?: Ref<HTMLButtonElement>;
}

const EXTENSION_MIME: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".avif": "image/avif",
  ".heic": "image/heic",
  ".pdf": "application/pdf",
  ".txt": "text/plain",
  ".md": "text/markdown",
  ".csv": "text/csv",
  ".json": "application/json",
  ".doc": "application/msword",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".xls": "application/vnd.ms-excel",
  ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ".ppt": "application/vnd.ms-powerpoint",
  ".pptx": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  ".zip": "application/zip",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".mov": "video/quicktime",
  ".mp3": "audio/mpeg",
  ".m4a": "audio/mp4",
  ".wav": "audio/wav",
  ".ogg": "audio/ogg",
};

function getCandidateMimes(file: File): string[] {
  const mimes: string[] = [];
  const reported = file.type.trim().toLowerCase();
  if (reported) mimes.push(reported);
  const name = file.name.toLowerCase();
  const dotIdx = name.lastIndexOf(".");
  if (dotIdx >= 0) {
    const derived = EXTENSION_MIME[name.slice(dotIdx)];
    if (derived && !mimes.includes(derived)) {
      mimes.push(derived);
    }
  }
  return mimes;
}

function matchesAccept(file: File, accept: string | undefined): boolean {
  if (!accept || !accept.trim()) return true;
  const tokens = accept
    .split(",")
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean);
  if (tokens.length === 0) return true;

  const name = file.name.toLowerCase();
  const mimes = getCandidateMimes(file);

  for (const token of tokens) {
    if (token.startsWith(".")) {
      if (name.endsWith(token)) return true;
    } else if (token.endsWith("/*")) {
      const prefix = token.slice(0, -1);
      if (mimes.some((m) => m.startsWith(prefix))) return true;
    } else {
      if (mimes.includes(token)) return true;
    }
  }
  return false;
}

function isFileDrag(event: DragEvent<HTMLDivElement>): boolean {
  const types = event.dataTransfer?.types;
  if (!types) return false;
  return Array.from(types).includes("Files");
}

export function ModernDropzone({
  onFiles,
  onReject,
  accept,
  multiple = true,
  label,
  hint,
  busy = false,
  disabled = false,
  id,
  className,
  style,
  "aria-describedby": ariaDescribedBy,
  "aria-label": ariaLabel,
  ref,
}: ModernDropzoneProps) {
  const { messages } = useModernUI();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const dragDepthRef = useRef(0);
  const [dragging, setDragging] = useState(false);
  const inert = disabled || busy;

  const processFiles = (raw: FileList | null) => {
    if (!raw || raw.length === 0) return;
    const files = Array.from(raw);
    const accepted: File[] = [];
    const rejected: File[] = [];

    for (const file of files) {
      if (!matchesAccept(file, accept)) {
        rejected.push(file);
        continue;
      }
      if (!multiple && accepted.length >= 1) {
        rejected.push(file);
        continue;
      }
      accepted.push(file);
    }

    if (accepted.length > 0) {
      onFiles(accepted);
    }
    if (rejected.length > 0) {
      onReject?.(rejected);
    }
  };

  const handleDragEnter = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (!isFileDrag(event)) return;
    dragDepthRef.current += 1;
    if (!inert) {
      setDragging(true);
    }
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (!isFileDrag(event)) return;
    if (!inert && !dragging) {
      setDragging(true);
    }
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      dragDepthRef.current = 0;
      setDragging(false);
    } else if (dragDepthRef.current > 0) {
      dragDepthRef.current -= 1;
      if (dragDepthRef.current === 0) {
        setDragging(false);
      }
    }
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    dragDepthRef.current = 0;
    setDragging(false);
    if (inert) return;
    processFiles(event.dataTransfer?.files ?? null);
  };

  const rootClasses = [styles.root, className ?? ""].filter(Boolean).join(" ");
  const btnClasses = [styles.button, dragging && !inert ? styles.dragging : ""]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      className={rootClasses}
      style={style}
      onDragEnter={handleDragEnter}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <button
        ref={ref}
        id={id}
        type="button"
        disabled={inert}
        aria-busy={busy || undefined}
        aria-label={ariaLabel}
        aria-describedby={ariaDescribedBy}
        className={btnClasses}
        onClick={() => {
          if (!inert) inputRef.current?.click();
        }}
      >
        {busy ? (
          <span className={styles.spinner} role="img" aria-label={messages.loading} />
        ) : (
          <UploadIcon size={22} className={styles.icon} />
        )}
        {hasContent(label) ? <span className={styles.label}>{label}</span> : null}
        {hasContent(hint) ? <span className={styles.hint}>{hint}</span> : null}
      </button>
      <input
        ref={inputRef}
        type="file"
        multiple={multiple}
        accept={accept}
        disabled={inert}
        tabIndex={-1}
        aria-hidden="true"
        className={styles.hiddenInput}
        onChange={(event) => {
          processFiles(event.target.files);
          event.currentTarget.value = "";
        }}
      />
    </div>
  );
}
