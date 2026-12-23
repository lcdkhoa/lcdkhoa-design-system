"use client";

import * as SelectPrimitive from "@radix-ui/react-select";
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent,
  type FocusEventHandler,
  type ReactNode,
  type Ref,
} from "react";
import CheckIcon from "../../icons/CheckIcon";
import ChevronIcon from "../../icons/ChevronIcon";
import { FieldShell } from "../../internal/FieldShell";
import { hasContent } from "../../internal/hasContent";
import { mergeRefs } from "../../internal/mergeRefs";
import { useTapDismiss } from "../../internal/useTapDismiss";
import { ValidationProxy } from "../../internal/ValidationProxy";
import { useModernUI } from "../../provider/ModernUIProvider";
import { ModernHelpTooltip } from "../ModernHelpTooltip";
import styles from "./ModernSelect.module.css";

export interface ModernSelectOption {
  value: string;
  label: ReactNode;
  textValue?: string;
  disabled?: boolean;
}

export interface ModernSelectGroup {
  label: string;
  options: ModernSelectOption[];
}

export interface ModernSelectProps {
  options: Array<ModernSelectOption | ModernSelectGroup>;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  label?: ReactNode;
  labelPlacement?: "floating" | "above";
  labelVariant?: "field" | "compact";
  hint?: ReactNode;
  size?: "small" | "medium";
  fullWidth?: boolean;
  error?: boolean;
  helperText?: ReactNode;
  name?: string;
  required?: boolean;
  disabled?: boolean;
  onBlur?: FocusEventHandler<HTMLButtonElement>;
  id?: string;
  className?: string;
  style?: CSSProperties;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  ref?: Ref<HTMLButtonElement>;
  [key: `data-${string}`]: string | number | boolean | undefined;
}

const VALUE_PREFIX = "v:";

function isGroup(entry: ModernSelectOption | ModernSelectGroup): entry is ModernSelectGroup {
  return "options" in entry && Array.isArray(entry.options);
}

function encodeValue(value: string): string {
  return `${VALUE_PREFIX}${value}`;
}

export function ModernSelect({
  options,
  value,
  defaultValue,
  onChange,
  placeholder,
  label,
  labelPlacement = "floating",
  labelVariant = "field",
  hint,
  size = "medium",
  fullWidth = false,
  error = false,
  helperText,
  name,
  required = false,
  disabled = false,
  onBlur,
  id,
  className,
  style,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  "aria-describedby": ariaDescribedBy,
  ref,
  ...rest
}: ModernSelectProps) {
  const { messages, portalContainer } = useModernUI();
  const generatedId = useId();
  const fieldId = id ?? generatedId;

  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState<string | undefined>(defaultValue);
  const [open, setOpen] = useState(false);

  // Close immediately without calling onChange if disabled becomes true while open.
  useEffect(() => {
    if (disabled && open) {
      openRef.current = false;
      pendingBlurRef.current = null;
      setOpen(false);
    }
  }, [disabled, open]);

  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const openRef = useRef(false);
  const prevOpenRef = useRef(false);
  const dismissedByOutsideRef = useRef(false);
  const pendingBlurRef = useRef<FocusEvent<HTMLButtonElement> | null>(null);
  const mergedRef = useMemo(() => mergeRefs(triggerRef, ref), [ref]);

  // After Radix closes, fire a deferred blur only if the user dismissed outside
  // and focus did not return to the trigger.
  useEffect(() => {
    const wasOpen = prevOpenRef.current;
    prevOpenRef.current = open;
    if (!wasOpen || open) return;
    if (!dismissedByOutsideRef.current) {
      pendingBlurRef.current = null;
      return;
    }
    const savedBlur = pendingBlurRef.current;
    if (!savedBlur || !onBlur) return;
    const timer = setTimeout(() => {
      const pending = pendingBlurRef.current;
      pendingBlurRef.current = null;
      if (!pending) return;
      const active = document.activeElement;
      if (active === triggerRef.current) return;
      if (active && contentRef.current?.contains(active)) return;
      onBlur(pending);
    }, 0);
    return () => {
      clearTimeout(timer);
    };
  }, [open, onBlur]);

  // Index valid options by both caller value and prefixed Radix value.
  const { optionByValue, optionByEncoded } = useMemo(() => {
    const byVal = new Map<string, ModernSelectOption>();
    const byEnc = new Map<string, ModernSelectOption>();
    for (const entry of options) {
      if (isGroup(entry)) {
        for (const opt of entry.options) {
          byVal.set(opt.value, opt);
          byEnc.set(encodeValue(opt.value), opt);
        }
      } else {
        byVal.set(entry.value, entry);
        byEnc.set(encodeValue(entry.value), entry);
      }
    }
    return { optionByValue: byVal, optionByEncoded: byEnc };
  }, [options]);

  const currentValue = isControlled ? value : internalValue;
  const selectedOption = currentValue !== undefined ? optionByValue.get(currentValue) : undefined;
  const radixValue = selectedOption ? encodeValue(selectedOption.value) : "";

  // Restore uncontrolled value on native <form> reset.
  useEffect(() => {
    if (isControlled) return;
    const form = triggerRef.current?.form;
    if (!form) return;
    const handleReset = () => {
      setInternalValue(defaultValue);
    };
    form.addEventListener("reset", handleReset);
    return () => {
      form.removeEventListener("reset", handleReset);
    };
  }, [isControlled, defaultValue]);

  const handleOpenChange = (nextOpen: boolean) => {
    openRef.current = nextOpen;
    setOpen(nextOpen);
    if (nextOpen) {
      dismissedByOutsideRef.current = false;
      pendingBlurRef.current = null;
    }
  };

  const handleTapOutside = useTapDismiss(() => handleOpenChange(false));

  const handleValueChange = (encoded: string) => {
    const option = optionByEncoded.get(encoded);
    if (!option) return;
    if (!isControlled) {
      setInternalValue(option.value);
    }
    onChange?.(option.value);
  };

  const handleTriggerBlur = (event: FocusEvent<HTMLButtonElement>) => {
    const next = event.relatedTarget as Node | null;
    if (openRef.current) {
      pendingBlurRef.current = event;
      return;
    }
    if (next && contentRef.current?.contains(next)) {
      pendingBlurRef.current = event;
      return;
    }
    onBlur?.(event);
  };

  const handleTriggerFocus = () => {
    pendingBlurRef.current = null;
  };

  const hasLabel = hasContent(label);
  const hasHint = hasContent(hint);
  const isAbove = hasLabel && labelPlacement === "above";
  const isFloating = hasLabel && labelPlacement === "floating";
  const hasHelper = hasContent(helperText);
  const helperId = hasHelper ? `${fieldId}-helper-text` : undefined;
  const describedBy = [ariaDescribedBy, helperId].filter(Boolean).join(" ") || undefined;
  const hasValue = selectedOption !== undefined;
  const showPlaceholder = !hasValue && hasContent(placeholder);

  const rootClasses = [styles.root, fullWidth ? styles.fullWidth : "", className ?? ""]
    .filter(Boolean)
    .join(" ");
  const triggerClasses = [
    styles.trigger,
    size === "small" ? styles.triggerSmall : "",
    isFloating ? styles.triggerFloating : "",
    open ? styles.triggerOpen : "",
    hasValue ? styles.triggerHasValue : "",
    disabled ? styles.triggerDisabled : "",
  ]
    .filter(Boolean)
    .join(" ");
  const aboveLabelClasses = [
    styles.aboveLabel,
    labelVariant === "compact" ? styles.aboveLabelCompact : "",
    error ? styles.aboveLabelError : "",
  ]
    .filter(Boolean)
    .join(" ");
  const helperClasses = [styles.helperText, error ? styles.helperError : ""]
    .filter(Boolean)
    .join(" ");

  const renderOption = (option: ModernSelectOption) => {
    const encoded = encodeValue(option.value);
    const textValue = option.textValue ?? (typeof option.label === "string" ? option.label : "");
    return (
      <SelectPrimitive.Item
        key={encoded}
        value={encoded}
        textValue={textValue || undefined}
        disabled={option.disabled}
        className={styles.item}
      >
        <SelectPrimitive.ItemText asChild>
          <span className={styles.itemText}>{option.label}</span>
        </SelectPrimitive.ItemText>
        <SelectPrimitive.ItemIndicator className={styles.itemIndicator}>
          <CheckIcon size={16} aria-hidden="true" />
        </SelectPrimitive.ItemIndicator>
      </SelectPrimitive.Item>
    );
  };

  return (
    <div className={rootClasses} style={style}>
      {isAbove ? (
        <div className={styles.aboveRow}>
          <div className={styles.aboveLabelGroup}>
            <label htmlFor={fieldId} className={aboveLabelClasses}>
              {label}
              {required ? (
                <span aria-hidden="true" className={styles.asterisk}>
                  *
                </span>
              ) : null}
            </label>
            {hasHint ? (
              <ModernHelpTooltip
                title={hint}
                variant="info"
                bare
                ariaLabel={
                  typeof label === "string"
                    ? messages.moreInfoAbout.replace("{field}", label)
                    : undefined
                }
              />
            ) : null}
          </div>
        </div>
      ) : null}

      <div className={styles.fieldWrap}>
        <FieldShell
          id={fieldId}
          label={label}
          labelFloating={isFloating}
          floated={hasValue || open}
          active={open}
          required={required}
          size={size}
          fullWidth={fullWidth}
          error={error}
          disabled={disabled}
        >
          <SelectPrimitive.Root
            value={radixValue}
            onValueChange={handleValueChange}
            open={open}
            onOpenChange={handleOpenChange}
            disabled={disabled}
          >
            <SelectPrimitive.Trigger
              {...rest}
              ref={mergedRef}
              id={fieldId}
              className={triggerClasses}
              aria-label={ariaLabel}
              aria-labelledby={ariaLabelledBy}
              aria-describedby={describedBy}
              aria-invalid={error ? true : undefined}
              aria-required={required ? true : undefined}
              onBlur={handleTriggerBlur}
              onFocus={handleTriggerFocus}
            >
              <span
                className={[styles.value, showPlaceholder ? styles.placeholder : ""]
                  .filter(Boolean)
                  .join(" ")}
              >
                {hasValue ? selectedOption.label : showPlaceholder ? placeholder : "\u00A0"}
              </span>
              <SelectPrimitive.Icon asChild>
                <span className={styles.chevron} aria-hidden="true">
                  <ChevronIcon size={18} />
                </span>
              </SelectPrimitive.Icon>
            </SelectPrimitive.Trigger>

            <SelectPrimitive.Portal container={portalContainer ?? undefined}>
              <SelectPrimitive.Content
                ref={contentRef}
                position="popper"
                sideOffset={4}
                collisionPadding={8}
                className={styles.content}
                onPointerDownOutside={(event) => {
                  dismissedByOutsideRef.current = true;
                  handleTapOutside(event);
                }}
                onEscapeKeyDown={() => {
                  dismissedByOutsideRef.current = false;
                }}
                onCloseAutoFocus={(event) => {
                  if (!event.defaultPrevented && !dismissedByOutsideRef.current) {
                    pendingBlurRef.current = null;
                  }
                }}
              >
                <SelectPrimitive.Viewport className={styles.viewport}>
                  {options.map((entry, idx) =>
                    isGroup(entry) ? (
                      <SelectPrimitive.Group
                        key={`g:${idx}:${entry.label}`}
                        className={styles.group}
                      >
                        <SelectPrimitive.Label className={styles.groupLabel}>
                          {entry.label}
                        </SelectPrimitive.Label>
                        {entry.options.map(renderOption)}
                      </SelectPrimitive.Group>
                    ) : (
                      renderOption(entry)
                    ),
                  )}
                </SelectPrimitive.Viewport>
              </SelectPrimitive.Content>
            </SelectPrimitive.Portal>
          </SelectPrimitive.Root>
        </FieldShell>

        <ValidationProxy
          required={required}
          disabled={disabled}
          filled={hasValue}
          targetRef={triggerRef}
        />
      </div>

      {name !== undefined ? (
        <input
          type="hidden"
          name={name}
          value={selectedOption ? selectedOption.value : ""}
          disabled={disabled}
        />
      ) : null}

      {hasHelper ? (
        <p id={helperId} className={helperClasses}>
          {helperText}
        </p>
      ) : null}
    </div>
  );
}
