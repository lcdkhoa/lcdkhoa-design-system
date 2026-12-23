"use client";

import { useId, useMemo, type CSSProperties, type ReactNode } from "react";
import ChevronIcon from "../../icons/ChevronIcon";
import { useModernUI } from "../../provider/ModernUIProvider";
import { ModernSelect } from "../ModernSelect";
import { resolvePaginationMessages, type ModernPaginationMessages } from "./messages";
import styles from "./ModernPagination.module.css";
import { pageItems } from "./pageItems";

export type { ModernPaginationMessages };

export interface ModernPaginationProps {
  page: number;
  pageSize: number;
  total: number;
  basePath?: string;
  params?: Record<string, string>;
  pageParam?: string;
  pageSizeOptions?: readonly number[];
  defaultPageSize?: number;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  className?: string;
  style?: CSSProperties;
}

const PAGE_SIZE_PARAM = "pageSize";

function renderShowing(template: string, rangeText: string, totalText: string): ReactNode[] {
  return template.split(/(\{range\}|\{total\})/g).map((part, idx) => {
    if (part === "{range}") {
      return (
        <b key={`range-${idx}`} className={styles.bold}>
          {rangeText}
        </b>
      );
    }
    if (part === "{total}") {
      return (
        <b key={`total-${idx}`} className={styles.bold}>
          {totalText}
        </b>
      );
    }
    return part;
  });
}

export function ModernPagination({
  page,
  pageSize,
  total,
  basePath,
  params = {},
  pageParam = "page",
  pageSizeOptions,
  defaultPageSize,
  onPageChange,
  onPageSizeChange,
  className,
  style,
}: ModernPaginationProps) {
  const { locale, messages, LinkComponent, navigate } = useModernUI();
  const selectId = useId();
  const msg = useMemo(
    () => resolvePaginationMessages(locale, messages.pagination),
    [locale, messages.pagination],
  );

  if (!Number.isFinite(total) || total <= 0) return null;

  const safePageSize = Number.isFinite(pageSize) && pageSize >= 1 ? Math.floor(pageSize) : 1;
  const pageCount = Math.max(1, Math.ceil(total / safePageSize));
  const rawPage = Number.isFinite(page) ? Math.floor(page) : 1;
  const current = Math.min(Math.max(1, rawPage), pageCount);
  const from = (current - 1) * safePageSize + 1;
  const to = Math.min(current * safePageSize, total);
  const isClient = Boolean(onPageChange);
  const rawOptions = pageSizeOptions ?? [];
  const showDropdown = rawOptions.length > 1;

  const sizeOptions = showDropdown
    ? Array.from(new Set([...rawOptions, safePageSize])).sort((a, b) => a - b)
    : [];

  const hrefFor = (p: number, size?: number) => {
    const sp = new URLSearchParams(params);
    if (p > 1) sp.set(pageParam, String(p));
    else sp.delete(pageParam);

    const effectiveSize = size ?? safePageSize;
    if (defaultPageSize !== undefined) {
      if (effectiveSize !== defaultPageSize) {
        sp.set(PAGE_SIZE_PARAM, String(effectiveSize));
      } else {
        sp.delete(PAGE_SIZE_PARAM);
      }
    } else if (showDropdown) {
      sp.set(PAGE_SIZE_PARAM, String(effectiveSize));
    }

    const qs = sp.toString();
    const path = basePath ?? "";
    if (!path && !qs) return "?";
    return qs ? `${path}?${qs}` : path;
  };

  const handlePageSizeChange = (nextValue: string) => {
    const nextSize = Number(nextValue);
    if (!Number.isFinite(nextSize) || nextSize < 1) return;
    if (isClient) {
      onPageSizeChange?.(nextSize);
      return;
    }
    navigate(hrefFor(1, nextSize));
  };

  const prevDisabled = current <= 1;
  const nextDisabled = current >= pageCount;

  const prevContent = (
    <>
      <ChevronIcon size={16} aria-hidden="true" className={styles.chevronPrev} />
      {msg.prev}
    </>
  );

  const nextContent = (
    <>
      {msg.next}
      <ChevronIcon size={16} aria-hidden="true" className={styles.chevronNext} />
    </>
  );

  const Link = LinkComponent;

  const renderPageControl = (p: number) => {
    if (p === current) {
      const currentLabel = msg.current.replace("{page}", String(p));
      if (isClient) {
        return (
          <button
            key={p}
            type="button"
            aria-current="page"
            aria-label={currentLabel}
            className={`${styles.control} ${styles.current}`}
          >
            {p}
          </button>
        );
      }
      return (
        <Link
          key={p}
          href={hrefFor(p)}
          aria-current="page"
          aria-label={currentLabel}
          className={`${styles.control} ${styles.current}`}
        >
          {p}
        </Link>
      );
    }

    const goToLabel = msg.goTo.replace("{page}", String(p));
    if (isClient) {
      return (
        <button
          key={p}
          type="button"
          aria-label={goToLabel}
          onClick={() => onPageChange?.(p)}
          className={styles.control}
        >
          {p}
        </button>
      );
    }

    return (
      <Link key={p} href={hrefFor(p)} aria-label={goToLabel} className={styles.control}>
        {p}
      </Link>
    );
  };

  const rootClassName = [styles.root, className ?? ""].filter(Boolean).join(" ");

  return (
    <div className={rootClassName} style={style}>
      <div className={styles.info}>
        <p className={styles.showing}>
          {renderShowing(msg.showing, `${from}–${to}`, String(total))}
        </p>

        {showDropdown && (
          <ModernSelect
            id={selectId}
            size="small"
            aria-label={msg.rowsPerPage}
            value={String(safePageSize)}
            onChange={handlePageSizeChange}
            className={styles.sizeSelect}
            options={sizeOptions.map((opt) => ({
              value: String(opt),
              label: msg.rows.replace("{n}", String(opt)),
            }))}
          />
        )}
      </div>

      {pageCount > 1 && (
        <nav aria-label={msg.label} className={styles.nav}>
          {isClient ? (
            <button
              key="prev"
              type="button"
              aria-disabled={prevDisabled || undefined}
              onClick={prevDisabled ? undefined : () => onPageChange?.(current - 1)}
              className={`${styles.control} ${styles.edge} ${prevDisabled ? styles.disabled : ""}`}
            >
              {prevContent}
            </button>
          ) : prevDisabled ? (
            <span
              aria-disabled="true"
              className={`${styles.control} ${styles.edge} ${styles.disabled}`}
            >
              {prevContent}
            </span>
          ) : (
            <Link href={hrefFor(current - 1)} className={`${styles.control} ${styles.edge}`}>
              {prevContent}
            </Link>
          )}

          <span className={styles.mobilePageOf}>
            {msg.pageOf
              .replace("{page}", String(current))
              .replace("{pageCount}", String(pageCount))}
          </span>

          <div className={styles.pages}>
            {pageItems(current, pageCount).map((item, index) =>
              item === "gap" ? (
                <span key={`gap-${index}`} aria-hidden="true" className={styles.gap}>
                  …
                </span>
              ) : (
                renderPageControl(item)
              ),
            )}
          </div>

          {isClient ? (
            <button
              key="next"
              type="button"
              aria-disabled={nextDisabled || undefined}
              onClick={nextDisabled ? undefined : () => onPageChange?.(current + 1)}
              className={`${styles.control} ${styles.edge} ${nextDisabled ? styles.disabled : ""}`}
            >
              {nextContent}
            </button>
          ) : nextDisabled ? (
            <span
              aria-disabled="true"
              className={`${styles.control} ${styles.edge} ${styles.disabled}`}
            >
              {nextContent}
            </span>
          ) : (
            <Link href={hrefFor(current + 1)} className={`${styles.control} ${styles.edge}`}>
              {nextContent}
            </Link>
          )}
        </nav>
      )}
    </div>
  );
}
