import type { HTMLAttributes, ReactNode, Ref } from "react";
import { hasSlot } from "../../internal/hasSlot";
import styles from "./ModernMarginRow.module.css";

export interface ModernMarginRowProps extends HTMLAttributes<HTMLElement> {
  margin: ReactNode;
  children: ReactNode;
  action?: ReactNode;
  as?: "div" | "li";
  tone?: "default" | "warning";
  ref?: Ref<HTMLElement>;
}

export function ModernMarginRow({
  margin,
  children,
  action,
  as = "div",
  tone = "default",
  className,
  ref,
  ...rest
}: ModernMarginRowProps) {
  const hasAction = hasSlot(action);
  const Tag = as;
  const classes = [styles.root, hasAction ? styles.withAction : "", className ?? ""]
    .filter(Boolean)
    .join(" ");

  return (
    <Tag {...rest} ref={ref as Ref<never>} className={classes}>
      <div className={`${styles.margin} ${tone === "warning" ? styles.warning : ""}`}>{margin}</div>
      <div className={styles.content}>{children}</div>
      {hasAction ? <div className={styles.action}>{action}</div> : null}
    </Tag>
  );
}
