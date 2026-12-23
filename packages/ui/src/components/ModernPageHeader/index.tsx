import type { CSSProperties, HTMLAttributes, ReactNode, Ref } from "react";
import { hasSlot } from "../../internal/hasSlot";
import { ModernBreadcrumb, type ModernCrumb } from "../ModernBreadcrumb";
import styles from "./ModernPageHeader.module.css";

export interface ModernPageHeaderProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  title: string;
  subtitle?: ReactNode;
  count?: number | string;
  titleAdornment?: ReactNode;
  meta?: ReactNode;
  titleMaxLines?: number;
  eyebrow?: string;
  breadcrumbs?: ModernCrumb[];
  action?: ReactNode;
  actionAlign?: "end" | "start";
  icon?: ReactNode;
  ref?: Ref<HTMLElement>;
}

export function ModernPageHeader({
  title,
  subtitle,
  count,
  titleAdornment,
  meta,
  titleMaxLines,
  eyebrow,
  breadcrumbs,
  action,
  actionAlign = "end",
  icon,
  className,
  ref,
  ...rest
}: ModernPageHeaderProps) {
  const hasCount = hasSlot(count);
  const hasAdornment = hasSlot(titleAdornment);
  const hasSubtitle = hasSlot(subtitle);
  const hasMeta = hasSlot(meta);
  const hasAction = hasSlot(action);
  const hasIcon = hasSlot(icon);
  const clampTitle = titleMaxLines !== undefined && titleMaxLines !== null;
  const flexTitle = clampTitle && hasAdornment;

  const titleText = clampTitle ? (
    <span
      title={title}
      className={`${styles.clampedTitle} ${flexTitle ? styles.clampedFlex : ""}`}
      style={{ "--lcd-line-clamp": titleMaxLines } as CSSProperties}
    >
      {title}
    </span>
  ) : (
    title
  );

  const heading = (
    <h1 className={`${styles.title} ${flexTitle ? styles.titleFlex : ""}`}>
      {titleText}
      {hasCount ? (
        <>
          {" "}
          <span className={styles.count}>{count}</span>
        </>
      ) : null}
      {hasAdornment ? (
        <>
          {" "}
          <span className={`${styles.adornment} ${flexTitle ? styles.adornmentFlex : ""}`}>
            {titleAdornment}
          </span>
        </>
      ) : null}
    </h1>
  );

  const classes = [styles.root, className ?? ""].filter(Boolean).join(" ");

  return (
    <header {...rest} ref={ref} className={classes}>
      {breadcrumbs && breadcrumbs.length > 0 ? (
        <ModernBreadcrumb items={breadcrumbs} className={styles.breadcrumbs} />
      ) : null}

      <div
        className={`${styles.row} ${actionAlign === "start" ? styles.alignStart : styles.alignEnd}`}
      >
        <div className={styles.main}>
          {eyebrow ? <span className={styles.eyebrow}>{eyebrow}</span> : null}
          {hasIcon ? (
            <div className={styles.iconRow}>
              <span className={styles.icon}>{icon}</span>
              {heading}
            </div>
          ) : (
            heading
          )}
        </div>
        {hasAction ? <div className={styles.action}>{action}</div> : null}
      </div>

      {hasSubtitle ? <div className={styles.subtitle}>{subtitle}</div> : null}
      {hasMeta ? <div className={styles.meta}>{meta}</div> : null}
    </header>
  );
}
