import type { HTMLAttributes, ReactNode, Ref } from "react";
import { hasSlot } from "../../internal/hasSlot";
import { ModernPageHeader } from "../ModernPageHeader";
import styles from "./ModernAppPage.module.css";

export type ModernAppPageVariant = "list" | "form" | "workbench";

export interface ModernAppPageProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  variant?: ModernAppPageVariant;
  title?: string;
  description?: ReactNode;
  count?: number | string;
  titleAdornment?: ReactNode;
  meta?: ReactNode;
  titleMaxLines?: number;
  actions?: ReactNode;
  toolbar?: ReactNode;
  children: ReactNode;
  ref?: Ref<HTMLElement>;
}

export function ModernAppPage({
  variant = "list",
  title,
  description,
  count,
  titleAdornment,
  meta,
  titleMaxLines,
  actions,
  toolbar,
  children,
  className,
  ref,
  ...rest
}: ModernAppPageProps) {
  if (variant === "workbench") {
    const classes = [styles.workbench, className ?? ""].filter(Boolean).join(" ");
    return (
      <main {...rest} data-app-page="workbench" ref={ref} className={classes}>
        {toolbar}
        {children}
      </main>
    );
  }

  const hasHeader = Boolean(title);
  const hasToolbar = hasSlot(toolbar);
  const hasActions = hasSlot(actions);
  const hasTop = hasHeader || hasToolbar;
  const classes = [styles.root, className ?? ""].filter(Boolean).join(" ");

  return (
    <main {...rest} data-app-page={variant} ref={ref} className={classes}>
      {title ? (
        <ModernPageHeader
          title={title}
          subtitle={description}
          count={count}
          titleAdornment={titleAdornment}
          meta={meta}
          titleMaxLines={titleMaxLines}
          actionAlign="start"
          action={hasActions ? <div className={styles.actions}>{actions}</div> : undefined}
          className={styles.header}
        />
      ) : null}

      {hasToolbar ? (
        <div className={hasHeader ? styles.toolbarWithHeader : styles.toolbar}>{toolbar}</div>
      ) : null}

      <div
        className={`${styles.body} ${hasTop ? styles.bodySpaced : ""} ${
          variant === "form" ? styles.bodyForm : ""
        }`}
      >
        {children}
      </div>
    </main>
  );
}
