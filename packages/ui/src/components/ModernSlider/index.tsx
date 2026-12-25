"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type CSSProperties,
  type InputHTMLAttributes,
  type PointerEvent,
  type Ref,
} from "react";
import { mergeRefs } from "../../internal/mergeRefs";
import styles from "./ModernSlider.module.css";

export interface ModernSliderProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "size" | "type" | "color"
> {
  size?: "small" | "medium";
  marks?: boolean;
  showValue?: boolean;
  formatValue?: (value: number) => string;
  onCommit?: (value: number) => void;
  ref?: Ref<HTMLInputElement>;
}

function clamp(n: number, min: number, max: number): number {
  if (Number.isNaN(n)) return min;
  return Math.min(Math.max(n, min), max);
}

function parseBounds(minProp: number | string | undefined, maxProp: number | string | undefined) {
  const min = minProp !== undefined && minProp !== "" ? Number(minProp) : 0;
  const max = maxProp !== undefined && maxProp !== "" ? Number(maxProp) : 100;
  const safeMin = Number.isFinite(min) ? min : 0;
  const safeMax = Number.isFinite(max) && max >= safeMin ? max : safeMin;
  return { min: safeMin, max: safeMax };
}

function snapToStep(
  raw: number,
  min: number,
  max: number,
  stepProp: number | string | undefined,
): number {
  if (stepProp === "any") return clamp(raw, min, max);
  const step = stepProp !== undefined && stepProp !== "" ? Number(stepProp) : 1;
  if (!(step > 0) || !Number.isFinite(step)) return clamp(raw, min, max);
  const maxStepIndex = Math.floor((max - min) / step + 1e-9);
  const maxStep = Number((min + maxStepIndex * step).toPrecision(12));
  const upper = maxStep >= min && maxStep <= max ? maxStep : max;
  const snapped = min + Math.round((clamp(raw, min, max) - min) / step) * step;
  return clamp(Number(snapped.toPrecision(12)), min, upper);
}

function computeRatio(value: number, min: number, max: number): number {
  if (max <= min) return 0;
  return clamp((value - min) / (max - min), 0, 1);
}

function computeInitialValue(
  valueProp: ModernSliderProps["value"],
  defaultValueProp: ModernSliderProps["defaultValue"],
  minProp: number | string | undefined,
  min: number,
  max: number,
  stepProp: number | string | undefined,
): number {
  const rawProp = valueProp !== undefined ? valueProp : defaultValueProp;
  const hasValueProp = rawProp !== undefined && rawProp !== "";
  const raw = hasValueProp ? Number(rawProp) : min + (max - min) / 2;
  const clamped = clamp(raw, min, max);
  const hasMin = minProp !== undefined && minProp !== "";
  const shouldSnap = hasMin || !hasValueProp;
  return shouldSnap ? snapToStep(clamped, min, max, stepProp) : clamped;
}

function computeMarks(min: number, max: number, stepProp: number | string | undefined): number[] {
  if (stepProp === "any") return [];
  const step = stepProp !== undefined && stepProp !== "" ? Number(stepProp) : 1;
  if (!(step > 0) || !Number.isFinite(step) || max <= min) return [];
  const count = Math.floor((max - min) / step + 1e-9) + 1;
  if (count < 2 || count > 50) return [];
  const ratios: number[] = [];
  for (let i = 0; i < count; i += 1) {
    const markVal = Math.min(min + i * step, max);
    ratios.push(computeRatio(markVal, min, max));
  }
  return ratios;
}

export function ModernSlider({
  size = "medium",
  marks = false,
  showValue = false,
  formatValue,
  onCommit,
  min,
  max,
  step,
  value,
  defaultValue,
  disabled,
  className,
  style,
  ref,
  onChange,
  onPointerDown,
  "aria-valuetext": ariaValueText,
  ...rest
}: ModernSliderProps) {
  const rootRef = useRef<HTMLSpanElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const mergedRef = useMemo(() => mergeRefs(inputRef, ref), [ref]);

  const isControlled = value !== undefined;
  const bounds = parseBounds(min, max);
  const propNumericValue = computeInitialValue(
    value,
    defaultValue,
    min,
    bounds.min,
    bounds.max,
    step,
  );
  const propRatio = computeRatio(propNumericValue, bounds.min, bounds.max);

  const [displayValue, setDisplayValue] = useState<number>(propNumericValue);
  const [dragging, setDragging] = useState(false);

  const pointerDownRef = useRef(false);
  const dirtyDuringDragRef = useRef(false);
  const lastInputValueRef = useRef<number>(propNumericValue);
  const onCommitRef = useRef(onCommit);
  onCommitRef.current = onCommit;

  const currentNumericValue = displayValue;
  const currentRatio = computeRatio(currentNumericValue, bounds.min, bounds.max);

  const syncFromDom = useCallback(() => {
    const input = inputRef.current;
    const root = rootRef.current;
    if (!input || !root) return;
    const domBounds = parseBounds(input.min, input.max);
    const domVal = Number(input.value);
    const nextVal = Number.isFinite(domVal) ? domVal : domBounds.min;
    const nextRatio = computeRatio(nextVal, domBounds.min, domBounds.max);
    root.style.setProperty("--lcd-slider-ratio", String(nextRatio));
    setDisplayValue((prev) => (prev === nextVal ? prev : nextVal));
  }, []);

  useLayoutEffect(() => {
    syncFromDom();
  });

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const handleReset = (event: Event) => {
      const form = inputRef.current?.form;
      if (!form || event.target !== form) return;
      timer = setTimeout(syncFromDom, 0);
    };
    document.addEventListener("reset", handleReset, true);
    return () => {
      document.removeEventListener("reset", handleReset, true);
      if (timer !== undefined) clearTimeout(timer);
    };
  }, [syncFromDom]);

  useEffect(() => {
    const handlePointerEnd = () => {
      if (!pointerDownRef.current) return;
      pointerDownRef.current = false;
      setDragging(false);
      if (dirtyDuringDragRef.current) {
        dirtyDuringDragRef.current = false;
        onCommitRef.current?.(lastInputValueRef.current);
      }
    };
    document.addEventListener("pointerup", handlePointerEnd, true);
    document.addEventListener("pointercancel", handlePointerEnd, true);
    return () => {
      document.removeEventListener("pointerup", handlePointerEnd, true);
      document.removeEventListener("pointercancel", handlePointerEnd, true);
    };
  }, []);

  const handlePointerDown = (event: PointerEvent<HTMLInputElement>) => {
    pointerDownRef.current = true;
    dirtyDuringDragRef.current = false;
    setDragging(true);
    onPointerDown?.(event);
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const nextVal = Number(event.currentTarget.value);
    lastInputValueRef.current = nextVal;
    if (!isControlled) {
      const domBounds = parseBounds(event.currentTarget.min, event.currentTarget.max);
      const nextRatio = computeRatio(nextVal, domBounds.min, domBounds.max);
      rootRef.current?.style.setProperty("--lcd-slider-ratio", String(nextRatio));
      setDisplayValue(nextVal);
    } else if (rootRef.current) {
      rootRef.current.style.setProperty("--lcd-slider-ratio", String(propRatio));
    }

    onChange?.(event);

    if (pointerDownRef.current) {
      dirtyDuringDragRef.current = true;
    } else {
      onCommitRef.current?.(nextVal);
    }
  };

  const markRatios = useMemo(
    () => (marks ? computeMarks(bounds.min, bounds.max, step) : []),
    [marks, bounds.min, bounds.max, step],
  );

  const formattedValue = formatValue
    ? formatValue(currentNumericValue)
    : String(currentNumericValue);
  const resolvedAriaValueText =
    ariaValueText !== undefined ? ariaValueText : formatValue ? formattedValue : undefined;

  const rootClasses = [
    styles.root,
    size === "small" ? styles.small : "",
    disabled ? styles.disabled : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  const rootStyle = {
    ...style,
    "--lcd-slider-ratio": String(currentRatio),
  } as CSSProperties;

  return (
    <span
      ref={rootRef}
      className={rootClasses}
      style={rootStyle}
      data-dragging={dragging ? "true" : undefined}
    >
      <span className={styles.track} aria-hidden="true">
        <span className={styles.fill} />
      </span>
      {markRatios.length > 0 ? (
        <span className={styles.marks} aria-hidden="true">
          {markRatios.map((markRatio, idx) => (
            <span
              key={idx}
              data-slider-mark=""
              className={[styles.mark, markRatio <= currentRatio ? styles.markActive : ""]
                .filter(Boolean)
                .join(" ")}
              style={{ "--lcd-mark-ratio": String(markRatio) } as CSSProperties}
            />
          ))}
        </span>
      ) : null}
      <input
        {...rest}
        ref={mergedRef}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        defaultValue={defaultValue}
        disabled={disabled}
        aria-valuetext={resolvedAriaValueText}
        className={styles.input}
        onPointerDown={handlePointerDown}
        onChange={handleChange}
      />
      {showValue ? (
        <span className={styles.value} aria-hidden="true">
          {formattedValue}
        </span>
      ) : null}
    </span>
  );
}
