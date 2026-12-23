"use client";

import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  type KeyboardEvent,
  type Ref,
} from "react";
import ChevronIcon from "../../icons/ChevronIcon";
import styles from "./TimeWheel.module.css";

const VISIBLE = 5;
const COPIES = 5;

export interface TimeWheelHandle {
  /** Consume and cancel any pending debounced scroll index so the parent commits once. */
  takePending: () => number | null;
  focus: () => void;
}

export interface TimeWheelProps {
  labels: string[];
  index: number;
  onIndex: (index: number) => void;
  rowH: number;
  colWidth: number;
  label: string;
  ariaIncrease: string;
  ariaDecrease: string;
  pageStep?: number;
  cyclic?: boolean;
  onScrollCommit?: () => void;
  ref?: Ref<TimeWheelHandle>;
}

/**
 * Accessible time wheel: ONE tab stop per wheel (`role="spinbutton"`).
 * WAI-ARIA: ArrowUp/PageUp increase, ArrowDown/PageDown decrease, Home/End, digits.
 * Pointer arrow buttons keep their visual direction (upper = previous row / decrease,
 * lower = next row / increase) and stay out of tab order.
 */
export function TimeWheel({
  labels,
  index,
  onIndex,
  rowH,
  colWidth,
  label,
  ariaIncrease,
  ariaDecrease,
  pageStep = 1,
  cyclic = false,
  onScrollCommit,
  ref,
}: TimeWheelProps) {
  const N = labels.length;
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const spinRef = useRef<HTMLDivElement | null>(null);
  const commitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingIndexRef = useRef<number | null>(null);
  const suppressScrollRef = useRef(false);
  const typeBufferRef = useRef("");
  const typeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const indexRef = useRef(index);
  const onIndexRef = useRef(onIndex);
  const onScrollCommitRef = useRef(onScrollCommit);

  useEffect(() => {
    indexRef.current = index;
    onIndexRef.current = onIndex;
    onScrollCommitRef.current = onScrollCommit;
  }, [index, onIndex, onScrollCommit]);

  const clamp = useCallback((i: number) => Math.max(0, Math.min(N - 1, i)), [N]);
  const wrap = useCallback((i: number) => ((i % N) + N) % N, [N]);

  const pad = cyclic ? 2 : 0;
  const midStart = Math.floor(COPIES / 2) * N;
  const topFor = useCallback(
    (i: number) => (cyclic ? midStart + i - 2 : i) * rowH,
    [cyclic, midStart, rowH],
  );

  const paint = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const center = el.scrollTop / rowH + pad;
    el.querySelectorAll<HTMLElement>("[data-wheel-item]").forEach((it, i) => {
      const dist = Math.abs(i - center);
      it.style.opacity = String(Math.max(0.28, 1 - dist * 0.34));
      it.style.fontWeight = dist < 0.5 ? "800" : "700";
    });
  }, [pad, rowH]);

  const setScrollProgrammatically = useCallback(
    (el: HTMLDivElement, target: number) => {
      suppressScrollRef.current = true;
      el.scrollTop = target;
      paint();
      queueMicrotask(() => {
        suppressScrollRef.current = false;
      });
    },
    [paint],
  );

  const takePending = useCallback(() => {
    if (commitTimerRef.current !== null) {
      clearTimeout(commitTimerRef.current);
      commitTimerRef.current = null;
    }
    const logical = pendingIndexRef.current;
    pendingIndexRef.current = null;
    if (logical === null) return null;
    const el = scrollRef.current;
    if (el && cyclic) {
      const target = topFor(logical);
      if (Math.abs(el.scrollTop - target) > 0.5) {
        setScrollProgrammatically(el, target);
      }
    }
    return logical !== indexRef.current ? logical : null;
  }, [cyclic, topFor, setScrollProgrammatically]);

  useImperativeHandle(
    ref,
    () => ({
      takePending,
      focus: () => spinRef.current?.focus(),
    }),
    [takePending],
  );

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const target = topFor(index);
    if (Math.abs(el.scrollTop - target) > 0.5) {
      setScrollProgrammatically(el, target);
    } else {
      paint();
    }
  }, [index, topFor, setScrollProgrammatically, paint]);

  useEffect(() => {
    return () => {
      if (commitTimerRef.current !== null) clearTimeout(commitTimerRef.current);
      if (typeTimerRef.current !== null) clearTimeout(typeTimerRef.current);
    };
  }, []);

  const handleScroll = () => {
    if (suppressScrollRef.current) return;
    paint();
    const el = scrollRef.current;
    if (!el) return;
    const logical = cyclic
      ? wrap(Math.round(el.scrollTop / rowH) + pad)
      : clamp(Math.round(el.scrollTop / rowH));
    pendingIndexRef.current = logical;
    if (commitTimerRef.current !== null) clearTimeout(commitTimerRef.current);
    commitTimerRef.current = setTimeout(() => {
      commitTimerRef.current = null;
      if (onScrollCommitRef.current) {
        onScrollCommitRef.current();
      } else {
        const next = takePending();
        if (next !== null) onIndexRef.current(next);
      }
      // Always re-align scrollTop to the authoritative index (handles clamped/rejected values).
      queueMicrotask(() => {
        const currentEl = scrollRef.current;
        if (!currentEl) return;
        const target = topFor(indexRef.current);
        if (Math.abs(currentEl.scrollTop - target) > 0.5) {
          setScrollProgrammatically(currentEl, target);
        }
      });
    }, 110);
  };

  const step = (delta: number) => {
    const next = cyclic ? wrap(index + delta) : clamp(index + delta);
    if (next !== index) onIndex(next);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    switch (event.key) {
      case "ArrowUp":
        event.preventDefault();
        step(1);
        return;
      case "ArrowDown":
        event.preventDefault();
        step(-1);
        return;
      case "PageUp":
        event.preventDefault();
        step(pageStep);
        return;
      case "PageDown":
        event.preventDefault();
        step(-pageStep);
        return;
      case "Home":
        event.preventDefault();
        onIndex(0);
        return;
      case "End":
        event.preventDefault();
        onIndex(N - 1);
        return;
      default:
        break;
    }

    if (/^\d$/.test(event.key)) {
      event.preventDefault();
      typeBufferRef.current = (typeBufferRef.current + event.key).slice(-2);
      if (typeTimerRef.current !== null) clearTimeout(typeTimerRef.current);
      typeTimerRef.current = setTimeout(() => {
        typeBufferRef.current = "";
        typeTimerRef.current = null;
      }, 700);
      const buf = typeBufferRef.current;
      const matched = labels.findIndex((l) => l === buf || l === buf.padStart(2, "0"));
      if (matched >= 0) onIndex(matched);
    }
  };

  const items = cyclic
    ? Array.from({ length: COPIES * N }, (_, k) => ({ key: k, label: labels[k % N]!, i: k % N }))
    : labels.map((text, i) => ({ key: i, label: text, i }));

  const numericValue = Number.parseInt(labels[index] ?? "", 10);
  const valueNow = Number.isNaN(numericValue) ? index : numericValue;
  const minNum = Number.parseInt(labels[0] ?? "", 10);
  const maxNum = Number.parseInt(labels[N - 1] ?? "", 10);

  return (
    <div className={styles.wheelCol} style={{ width: colWidth }}>
      <button
        type="button"
        tabIndex={-1}
        aria-label={ariaDecrease}
        className={styles.wheelArrow}
        onClick={() => step(-1)}
      >
        <ChevronIcon size={18} className={styles.chevronUp} aria-hidden="true" />
      </button>
      <div
        ref={(el) => {
          scrollRef.current = el;
          spinRef.current = el;
        }}
        role="spinbutton"
        tabIndex={0}
        aria-label={label}
        aria-valuenow={valueNow}
        aria-valuetext={labels[index] ?? ""}
        aria-valuemin={Number.isNaN(minNum) ? 0 : minNum}
        aria-valuemax={Number.isNaN(maxNum) ? N - 1 : maxNum}
        className={styles.wheelScroller}
        style={{ height: rowH * VISIBLE, width: colWidth }}
        onScroll={handleScroll}
        onKeyDown={handleKeyDown}
      >
        {!cyclic ? <div style={{ height: rowH * 2 }} aria-hidden="true" /> : null}
        {items.map(({ key, label: text, i }) => (
          <div
            key={key}
            data-wheel-item=""
            aria-hidden="true"
            className={styles.wheelItem}
            style={{ height: rowH }}
            onClick={() => onIndex(i)}
          >
            {text}
          </div>
        ))}
        {!cyclic ? <div style={{ height: rowH * 2 }} aria-hidden="true" /> : null}
      </div>
      <button
        type="button"
        tabIndex={-1}
        aria-label={ariaIncrease}
        className={styles.wheelArrow}
        onClick={() => step(1)}
      >
        <ChevronIcon size={18} aria-hidden="true" />
      </button>
    </div>
  );
}
