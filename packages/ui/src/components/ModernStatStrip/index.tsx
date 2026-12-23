import type { HTMLAttributes, ReactNode, Ref } from "react";
import styles from "./ModernStatStrip.module.css";

export type ModernStatTone = "primary" | "accent" | "success" | "error" | "warning" | "info";

export interface ModernStatStripProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  ref?: Ref<HTMLDivElement>;
}

export function ModernStatStrip({ children, className, ref, ...rest }: ModernStatStripProps) {
  const classes = [styles.strip, className ?? ""].filter(Boolean).join(" ");
  return (
    <div {...rest} ref={ref} className={classes}>
      {children}
    </div>
  );
}

export interface ModernStatProps {
  icon: ReactNode;
  value: ReactNode;
  label: ReactNode;
  tone?: ModernStatTone;
}

export function ModernStat({ icon, value, label, tone = "primary" }: ModernStatProps) {
  return (
    <div className={styles.stat}>
      <div className={`${styles.iconBox} ${styles[tone]}`} aria-hidden="true">
        {icon}
      </div>
      <div className={styles.text}>
        <div className={styles.value}>{value}</div>
        <div className={styles.label}>
          <span className={styles.labelText}>{label}</span>
        </div>
      </div>
    </div>
  );
}
