"use client";

import { useId, type HTMLAttributes, type ReactNode } from "react";
import { hasContent } from "../../internal/hasContent";
import { useModernUI } from "../../provider/ModernUIProvider";
import { ModernHelpTooltip } from "../ModernHelpTooltip";
import styles from "./ModernField.module.css";

export interface ModernFieldProps extends Omit<HTMLAttributes<HTMLDivElement>, "id"> {
  id?: string;
  label?: ReactNode;
  hint?: ReactNode;
  required?: boolean;
  error?: boolean;
  helperText?: ReactNode;
  children: ReactNode;
}

export function ModernField({
  id,
  label,
  hint,
  required = false,
  error = false,
  helperText,
  children,
  className,
  style,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  "aria-describedby": ariaDescribedBy,
  ...rest
}: ModernFieldProps) {
  const { messages } = useModernUI();
  const generatedId = useId();
  const groupId = id ?? generatedId;
  const hasLabel = hasContent(label);
  const hasHint = hasContent(hint);
  const hasHelper = hasContent(helperText);
  const labelId = hasLabel ? `${groupId}-label` : undefined;
  const helperId = hasHelper ? `${groupId}-helper-text` : undefined;

  const groupLabelledBy = ariaLabelledBy ?? labelId;
  const describedBy = [ariaDescribedBy, helperId].filter(Boolean).join(" ") || undefined;

  const rootClasses = [styles.root, className ?? ""].filter(Boolean).join(" ");
  const labelClasses = [styles.label, error ? styles.labelError : ""].filter(Boolean).join(" ");
  const helperClasses = [styles.helperText, error ? styles.helperError : ""]
    .filter(Boolean)
    .join(" ");

  return (
    <div {...rest} className={rootClasses} style={style}>
      {hasLabel ? (
        <div className={styles.labelRow}>
          <span id={labelId} className={labelClasses}>
            {label}
            {required ? (
              <span aria-hidden="true" className={styles.asterisk}>
                *
              </span>
            ) : null}
          </span>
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
      ) : null}
      <div
        id={groupId}
        role="group"
        aria-label={ariaLabel}
        aria-labelledby={groupLabelledBy}
        aria-describedby={describedBy}
      >
        {children}
      </div>
      {hasHelper ? (
        <p id={helperId} className={helperClasses}>
          {helperText}
        </p>
      ) : null}
    </div>
  );
}
