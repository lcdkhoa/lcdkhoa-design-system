import { useId, type HTMLAttributes, type ReactNode, type Ref } from "react";
import { hasSlot } from "../../internal/hasSlot";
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
  const hasTitle = hasSlot(title);
  const hasCount = hasSlot(count);
  const hasAction = hasSlot(action);
  const hasDescription = hasSlot(description);
  const hasToolbar = hasSlot(toolbar);
  const hasHeader = hasTitle || hasAction;
  const shouldLabelByTitle =
    as === "section" &&
    hasTitle &&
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
            {hasTitle || hasCount ? (
              <div className={styles.titleGroup}>
                {hasTitle ? (
                  <h2 id={titleId} className={styles.title}>
                    {title}
                  </h2>
                ) : null}
                {hasCount ? <span className={styles.count}>{count}</span> : null}
              </div>
            ) : null}
            {hasAction ? <div className={styles.action}>{action}</div> : null}
          </div>
          {hasDescription ? <div className={styles.description}>{description}</div> : null}
        </div>
      ) : null}

      {hasToolbar ? <div className={styles.toolbar}>{toolbar}</div> : null}

      <div className={bodyPadding ? `${styles.content} ${styles.body}` : styles.content}>
        {children}
      </div>
    </Tag>
  );
}
