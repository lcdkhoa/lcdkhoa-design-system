import type { HTMLAttributes, ReactNode, Ref } from "react";
import styles from "./ModernPageContainer.module.css";

export type ModernPageTier = "reading" | "content" | "wide";

export interface ModernPageContainerProps extends HTMLAttributes<HTMLElement> {
  tier?: ModernPageTier;
  children: ReactNode;
  ref?: Ref<HTMLElement>;
}

export function ModernPageContainer({
  tier = "content",
  children,
  className,
  ref,
  ...rest
}: ModernPageContainerProps) {
  const classes = [styles.root, styles[tier], className ?? ""].filter(Boolean).join(" ");
  return (
    <main {...rest} ref={ref} className={classes}>
      {children}
    </main>
  );
}
