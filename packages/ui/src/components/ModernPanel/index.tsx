import { useId, type HTMLAttributes, type ReactNode, type Ref } from "react";
import styles from "./ModernPanel.module.css";

export interface ModernPanelProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  title?: ReactNode;
  count?: ReactNode;
  action?: ReactNode;
  description?: ReactNode;
  toolbar?: ReactNode;
  bodyPadding?: boolean;
  as?: "section" | "div" | "article" | "li";
  children: ReactNode;
  ref?: Ref<HTMLElement>;
}

export function ModernPanel({
  title,
  count,
  action,
  description,
  toolbar,
  bodyPadding = true,
  as = "section",
  children,
  className,
  ref,
  ...rest
}: ModernPanelProps) {
  const titleId = useId();
  const hasHeader = title != null || action != null;
  const shouldLabelByTitle =
    as === "section" &&
    title != null &&
    rest["aria-label"] === undefined &&
    rest["aria-labelledby"] === undefined;

  const Tag = as;
  const classes = [styles.root, className ?? ""].filter(Boolean).join(" ");

  return (
    <Tag
      {...rest}
      aria-labelledby={shouldLabelByTitle ? titleId : rest["aria-labelledby"]}
      ref={ref as Ref<never>}
      className={classes}
    >
      {hasHeader ? (
        <div className={styles.header}>
          <div className={styles.headerRow}>
            <div className={styles.titleGroup}>
              {title != null ? (
                <h2 id={titleId} className={styles.title}>
                  {title}
                </h2>
              ) : null}
              {count != null ? <span className={styles.count}>{count}</span> : null}
            </div>
            {action != null ? <div className={styles.action}>{action}</div> : null}
          </div>
          {description != null ? <p className={styles.description}>{description}</p> : null}
        </div>
      ) : null}

      {toolbar != null ? <div className={styles.toolbar}>{toolbar}</div> : null}

      <div className={bodyPadding ? styles.body : undefined}>{children}</div>
    </Tag>
  );
}
