import type { CSSProperties, HTMLAttributes, ReactNode, Ref } from "react";
import styles from "./ModernStubCard.module.css";

export interface ModernStubCardProps extends HTMLAttributes<HTMLElement> {
  children: ReactNode;
  stub: ReactNode;
  tone: "foil" | "plain";
  foilTone?: "primary" | "warning";
  stubWidth?: number;
  ref?: Ref<HTMLElement>;
}

export function ModernStubCard({
  children,
  stub,
  tone,
  foilTone = "primary",
  stubWidth = 280,
  className,
  style,
  ref,
  ...rest
}: ModernStubCardProps) {
  const classes = [styles.root, className ?? ""].filter(Boolean).join(" ");
  const stubClasses = [
    styles.stub,
    tone === "plain"
      ? styles.plain
      : foilTone === "warning"
        ? styles.foilWarning
        : styles.foilPrimary,
  ].join(" ");
  const mergedStyle = {
    "--lcd-stub-w": `${stubWidth}px`,
    ...style,
  } as CSSProperties;

  return (
    <section {...rest} ref={ref} className={classes} style={mergedStyle}>
      <div className={styles.body}>{children}</div>
      <div className={stubClasses} data-tone={tone}>
        {stub}
      </div>
    </section>
  );
}
