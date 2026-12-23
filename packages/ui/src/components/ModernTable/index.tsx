"use client";

import {
  useRef,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from "react";
import { useScrollableTabStop } from "../../internal/useScrollableTabStop";
import { useModernUI } from "../../provider/ModernUIProvider";
import { ModernPagination } from "../ModernPagination";
import { ModernSkeleton } from "../ModernSkeleton";
import styles from "./ModernTable.module.css";

const DEFAULT_PAGE_SIZE = 10;
const DEFAULT_PAGE_SIZE_OPTIONS = [10, 20, 50, 100] as const;
const SKELETON_ROW_COUNT = 5;

const INTERACTIVE_SELECTOR =
  'a, button, input, select, textarea, label, summary, [role="button"], [role="menuitem"], [contenteditable], [tabindex]';

export interface ModernTableColumn<T> {
  key: string;
  title: string;
  width?: string;
  align?: "left" | "center" | "right";
  renderFn?: (row: T) => ReactNode;
}

export interface ModernTableProps<T> {
  columns: ModernTableColumn<T>[];
  data: T[];
  rowKey: keyof T | ((row: T) => string);
  paginated?: boolean;
  page?: number;
  total?: number;
  pageSize?: number;
  basePath?: string;
  params?: Record<string, string>;
  pageSizeOptions?: readonly number[];
  loading?: boolean;
  emptyMessage?: ReactNode;
  onRowClick?: (row: T) => void;
  stickyHeader?: boolean;
  maxHeight?: number | string;
  flush?: boolean;
  "aria-label"?: string;
  className?: string;
  style?: CSSProperties;
}

function getRowKey<T>(row: T, rowKey: ModernTableProps<T>["rowKey"]): string {
  if (typeof rowKey === "function") return rowKey(row);
  return String(row[rowKey]);
}

function renderCellValue<T>(row: T, column: ModernTableColumn<T>): ReactNode {
  if (column.renderFn) return column.renderFn(row);
  const value = (row as Record<string, unknown>)[column.key];
  if (value === null || value === undefined) return "—";
  return String(value);
}

function selectionTouchesRow(row: HTMLTableRowElement): boolean {
  const selection = typeof window !== "undefined" ? window.getSelection() : null;
  if (!selection || selection.isCollapsed || selection.rangeCount === 0) return false;
  const range = selection.getRangeAt(0);
  if (typeof range.intersectsNode === "function") {
    return range.intersectsNode(row);
  }
  return row.contains(selection.anchorNode) || row.contains(selection.focusNode);
}

function isRowActivationEvent(
  event: MouseEvent<HTMLTableRowElement> | KeyboardEvent<HTMLTableRowElement>,
  kind: "click" | "key",
): boolean {
  const row = event.currentTarget;
  const target = event.target;
  if (!(target instanceof Node) || !row.contains(target)) {
    return false;
  }

  if (kind === "key") {
    const keyEvent = event as KeyboardEvent<HTMLTableRowElement>;
    if (keyEvent.repeat) return false;
    return target === row && (keyEvent.key === "Enter" || keyEvent.key === " ");
  }

  let current: Node | null = target;
  while (current && current !== row) {
    if (current instanceof Element && current.matches(INTERACTIVE_SELECTOR)) {
      return false;
    }
    current = current.parentNode;
  }

  if (selectionTouchesRow(row)) return false;
  return true;
}

export function ModernTable<T>({
  columns,
  data,
  rowKey,
  paginated = true,
  page,
  total,
  pageSize = DEFAULT_PAGE_SIZE,
  basePath,
  params,
  pageSizeOptions = DEFAULT_PAGE_SIZE_OPTIONS,
  loading = false,
  emptyMessage,
  onRowClick,
  stickyHeader = false,
  maxHeight,
  flush = false,
  "aria-label": ariaLabel,
  className,
  style,
}: ModernTableProps<T>) {
  const { messages } = useModernUI();
  const frameRef = useRef<HTMLDivElement | null>(null);
  const canStick = stickyHeader && maxHeight !== undefined;

  useScrollableTabStop(frameRef, { axis: maxHeight !== undefined ? "both" : "x" });

  const rows = data ?? [];
  const resolvedTotal = total ?? rows.length;
  const showPager = paginated && basePath != null && resolvedTotal > 0;
  const colSpan = Math.max(1, columns.length);

  const frameClassName = [
    styles.frame,
    flush ? styles.flush : styles.framed,
    canStick ? styles.stickyFrame : "",
  ]
    .filter(Boolean)
    .join(" ");

  const frameStyle: CSSProperties | undefined =
    maxHeight !== undefined
      ? { maxHeight: typeof maxHeight === "number" ? `${maxHeight}px` : maxHeight }
      : undefined;

  const rootClassName = [styles.root, className ?? ""].filter(Boolean).join(" ");

  return (
    <div className={rootClassName} style={style}>
      <div ref={frameRef} className={frameClassName} style={frameStyle}>
        <table
          className={[styles.table, canStick ? styles.sticky : ""].filter(Boolean).join(" ")}
          aria-label={ariaLabel}
          aria-busy={loading || undefined}
        >
          <thead>
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  scope="col"
                  className={styles.th}
                  style={{
                    width: col.width,
                    textAlign: col.align ?? "left",
                  }}
                >
                  {col.title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: SKELETON_ROW_COUNT }).map((_, rowIdx) => {
                const isLast = rowIdx === SKELETON_ROW_COUNT - 1;
                return (
                  <tr key={`skeleton-${rowIdx}`} className={styles.row}>
                    {columns.map((col) => (
                      <td
                        key={col.key}
                        className={[styles.td, isLast ? styles.lastTd : ""]
                          .filter(Boolean)
                          .join(" ")}
                        style={{ textAlign: col.align ?? "left" }}
                      >
                        <ModernSkeleton variant="rounded" width="80%" height={20} />
                      </td>
                    ))}
                  </tr>
                );
              })
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={colSpan} className={`${styles.td} ${styles.lastTd}`}>
                  <div className={styles.empty}>{emptyMessage ?? messages.noData}</div>
                </td>
              </tr>
            ) : (
              rows.map((row, rowIdx) => {
                const isLast = rowIdx === rows.length - 1;
                return (
                  <tr
                    key={getRowKey(row, rowKey)}
                    className={[styles.row, styles.bodyRow, onRowClick ? styles.clickable : ""]
                      .filter(Boolean)
                      .join(" ")}
                    tabIndex={onRowClick ? 0 : undefined}
                    onClick={
                      onRowClick
                        ? (event) => {
                            if (isRowActivationEvent(event, "click")) {
                              onRowClick(row);
                            }
                          }
                        : undefined
                    }
                    onKeyDown={
                      onRowClick
                        ? (event) => {
                            if (isRowActivationEvent(event, "key")) {
                              event.preventDefault();
                              onRowClick(row);
                            }
                          }
                        : undefined
                    }
                  >
                    {columns.map((col) => (
                      <td
                        key={col.key}
                        className={[styles.td, isLast ? styles.lastTd : ""]
                          .filter(Boolean)
                          .join(" ")}
                        style={{ textAlign: col.align ?? "left" }}
                      >
                        {renderCellValue(row, col)}
                      </td>
                    ))}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {showPager && (
        <div className={flush ? styles.pagerFlush : styles.pager}>
          <ModernPagination
            page={page ?? 1}
            pageSize={pageSize}
            total={resolvedTotal}
            basePath={basePath}
            params={params}
            pageSizeOptions={pageSizeOptions}
            defaultPageSize={DEFAULT_PAGE_SIZE}
          />
        </div>
      )}
    </div>
  );
}
