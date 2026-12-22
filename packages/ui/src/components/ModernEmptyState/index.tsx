import type { HTMLAttributes, ReactNode, Ref } from "react";
import styles from "./ModernEmptyState.module.css";

export interface ModernEmptyStateProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  icon: ReactNode;
  title?: ReactNode;
  description: ReactNode;
  action?: ReactNode;
  ref?: Ref<HTMLDivElement>;
}

export function ModernEmptyState({
  icon,
  title,
  description,
  action,
  className,
  ref,
  ...rest
}: ModernEmptyStateProps) {
  const classes = [styles.root, className ?? ""].filter(Boolean).join(" ");

  return (
    <div {...rest} ref={ref} className={classes}>
      <div className={styles.inner}>
        <div className={styles.iconBox} aria-hidden="true">
          {icon}
        </div>
        {title ? <p className={styles.title}>{title}</p> : null}
        <p className={styles.description}>{description}</p>
        {action ? <div className={styles.action}>{action}</div> : null}
      </div>
    </div>
  );
}
