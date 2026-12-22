"use client";

import { useId, type HTMLAttributes, type ReactNode } from "react";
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
  "aria-describedby": ariaDescribedBy,
  ...rest
}: ModernFieldProps) {
  const { messages } = useModernUI();
  const generatedId = useId();
  const groupId = id ?? generatedId;
  const hasLabel = label != null && label !== "";
  const hasHelper = helperText != null && helperText !== "";
  const labelId = hasLabel ? `${groupId}-label` : undefined;
  const helperId = hasHelper ? `${groupId}-helper-text` : undefined;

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
          {hint ? (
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
      <div id={groupId} role="group" aria-labelledby={labelId} aria-describedby={describedBy}>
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
