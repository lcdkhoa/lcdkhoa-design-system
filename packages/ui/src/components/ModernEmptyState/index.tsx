import type { HTMLAttributes, ReactNode, Ref } from "react";
import styles from "./ModernEmptyState.module.css";

export interface ModernEmptyStateProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  icon: ReactNode;
  title?: ReactNode;
  description: ReactNode;
  action?: ReactNode;
  /**
   * Renders the title as a heading of this level; without it the title is a paragraph.
   */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  ref?: Ref<HTMLDivElement>;
}

export function ModernEmptyState({
  icon,
  title,
  description,
  action,
  headingLevel,
  className,
  ref,
  ...rest
}: ModernEmptyStateProps) {
  const classes = [styles.root, className ?? ""].filter(Boolean).join(" ");

  const Heading = `h${headingLevel}` as "h2" | "h3" | "h4" | "h5" | "h6";

  return (
    <div {...rest} ref={ref} className={classes}>
      <div className={styles.inner}>
        <div className={styles.iconBox} aria-hidden="true">
          {icon}
        </div>
        {title ? (
          headingLevel ? (
            <Heading className={styles.title}>{title}</Heading>
          ) : (
            <p className={styles.title}>{title}</p>
          )
        ) : null}
        <p className={styles.description}>{description}</p>
        {action ? <div className={styles.action}>{action}</div> : null}
      </div>
    </div>
  );
}
