import type { ReactNode } from "react";
import styles from "./IconBase.module.css";
import type { IconProps } from "./types";

/**
 * IconBase — shared primitive behind every line icon. 24×24, stroke 2,
 * round caps/joins, `stroke="currentColor"`. Zero hooks so icons work in
 * Server Components. Animations run purely via CSS inside
 * `@media (prefers-reduced-motion: no-preference)`.
 */
export default function IconBase({
  size = 24,
  title,
  animate,
  className,
  children,
  ...rest
}: IconProps & { children: ReactNode }) {
  const rootClass = className ? `${styles.root} ${className}` : styles.root;

  return (
    <svg
      {...rest}
      className={rootClass}
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      focusable="false"
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      data-animate={animate}
    >
      {title ? <title>{title}</title> : null}
      {children}
    </svg>
  );
}
