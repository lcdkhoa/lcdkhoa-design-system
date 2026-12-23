import type { HTMLAttributes, ReactNode, Ref } from "react";
import { hasSlot } from "../../internal/hasSlot";
import styles from "./ModernGroupCard.module.css";

export interface ModernGroupCardProps extends HTMLAttributes<HTMLDivElement> {
  label: string;
  hint?: ReactNode;
  children: ReactNode;
  ref?: Ref<HTMLDivElement>;
}

export function ModernGroupCard({
  label,
  hint,
  children,
  className,
  ref,
  ...rest
}: ModernGroupCardProps) {
  const classes = [styles.root, className ?? ""].filter(Boolean).join(" ");

  return (
    <div {...rest} ref={ref} className={classes}>
      <div className={styles.header}>
        <span className={styles.label}>{label}</span>
        {hasSlot(hint) ? hint : null}
      </div>
      {children}
    </div>
  );
}
