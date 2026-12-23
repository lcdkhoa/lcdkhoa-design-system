"use client";

import type { HTMLAttributes, Ref } from "react";
import { useModernUI } from "../../provider/ModernUIProvider";
import styles from "./ModernBreadcrumb.module.css";

export interface ModernCrumb {
  label: string;
  href?: string;
  onClick?: () => void;
}

export interface ModernBreadcrumbProps extends HTMLAttributes<HTMLElement> {
  items: ModernCrumb[];
  ref?: Ref<HTMLElement>;
}

export function ModernBreadcrumb({ items, className, ref, ...rest }: ModernBreadcrumbProps) {
  const { LinkComponent, messages } = useModernUI();
  if (items.length === 0) return null;

  const classes = [styles.root, className ?? ""].filter(Boolean).join(" ");

  return (
    <nav
      {...rest}
      aria-label={rest["aria-label"] ?? messages.breadcrumb}
      ref={ref}
      className={classes}
    >
      <ol className={styles.list}>
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={`${item.label}-${index}`} className={styles.item}>
              {!isLast && item.onClick ? (
                <button type="button" onClick={item.onClick} className={styles.link}>
                  {item.label}
                </button>
              ) : !isLast && item.href ? (
                <LinkComponent href={item.href} className={styles.link}>
                  {item.label}
                </LinkComponent>
              ) : (
                <span
                  aria-current={isLast ? "page" : undefined}
                  className={`${styles.text} ${isLast ? styles.current : ""}`}
                >
                  {item.label}
                </span>
              )}
              {!isLast ? (
                <span aria-hidden="true" className={styles.separator}>
                  /
                </span>
              ) : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
