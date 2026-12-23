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
import styles from "./ModernDateTimePicker.module.css";

const VISIBLE = 5;
const COPIES = 5;

export interface TimeWheelHandle {
  flush: () => void;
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
  ref?: Ref<TimeWheelHandle>;
}

/**
 * Accessible time wheel: ONE tab stop per wheel (`role="spinbutton"`),
 * with ArrowUp/Down, PageUp/Down, Home/End, and digit typeahead.
 * Pointer rows and arrow buttons stay out of tab order.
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

  useEffect(() => {
    indexRef.current = index;
    onIndexRef.current = onIndex;
  }, [index, onIndex]);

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
    const items = el.querySelectorAll<HTMLElement>("[data-wheel-item]");
    items.forEach((it, i) => {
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

  const flush = useCallback(() => {
    if (commitTimerRef.current !== null) {
      clearTimeout(commitTimerRef.current);
      commitTimerRef.current = null;
    }
    const el = scrollRef.current;
    if (!el || pendingIndexRef.current === null) return;
    const logical = pendingIndexRef.current;
    pendingIndexRef.current = null;
    const target = topFor(logical);
    if (cyclic && Math.abs(el.scrollTop - target) > 0.5) {
      setScrollProgrammatically(el, target);
    }
    if (logical !== indexRef.current) {
      onIndexRef.current(logical);
    }
  }, [cyclic, topFor, setScrollProgrammatically]);

  useImperativeHandle(
    ref,
    () => ({
      flush,
      focus: () => spinRef.current?.focus(),
    }),
    [flush],
  );

  // Align scroll position on external index changes without triggering onIndex.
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

  // Clear timers on unmount.
  useEffect(() => {
    return () => {
      if (commitTimerRef.current !== null) {
        clearTimeout(commitTimerRef.current);
        commitTimerRef.current = null;
      }
      if (typeTimerRef.current !== null) {
        clearTimeout(typeTimerRef.current);
        typeTimerRef.current = null;
      }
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
      const next = pendingIndexRef.current;
      pendingIndexRef.current = null;
      if (next === null) return;
      if (cyclic) {
        const target = topFor(next);
        if (Math.abs(el.scrollTop - target) > 0.5) {
          setScrollProgrammatically(el, target);
        }
      }
      if (next !== indexRef.current) {
        onIndexRef.current(next);
      }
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
        step(-1);
        return;
      case "ArrowDown":
        event.preventDefault();
        step(1);
        return;
      case "PageUp":
        event.preventDefault();
        step(-pageStep);
        return;
      case "PageDown":
        event.preventDefault();
        step(pageStep);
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
      if (matched >= 0) {
        onIndex(matched);
      }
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
