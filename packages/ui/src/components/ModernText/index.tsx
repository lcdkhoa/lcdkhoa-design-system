import type { HTMLAttributes, Ref } from "react";
import styles from "./ModernText.module.css";

export type ModernTextVariant =
  | "h1"
  | "h2"
  | "h3"
  | "h4"
  | "h5"
  | "h6"
  | "subtitle1"
  | "subtitle2"
  | "body1"
  | "body2"
  | "body3"
  | "button"
  | "overline"
  | "caption"
  | "caption1"
  | "caption2"
  | "caption3";

export type ModernTextElement =
  "p" | "span" | "div" | "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "label" | "li";

export interface ModernTextProps extends HTMLAttributes<HTMLElement> {
  variant?: ModernTextVariant;
  as?: ModernTextElement;
  tone?: "inherit" | "primary" | "secondary" | "disabled";
  noWrap?: boolean;
  htmlFor?: string;
  ref?: Ref<HTMLElement>;
}

function defaultTag(variant: ModernTextVariant): ModernTextElement {
  if (
    variant === "h1" ||
    variant === "h2" ||
    variant === "h3" ||
    variant === "h4" ||
    variant === "h5" ||
    variant === "h6"
  ) {
    return variant;
  }
  if (variant.startsWith("caption") || variant === "overline" || variant === "button") {
    return "span";
  }
  return "p";
}

export function ModernText({
  variant = "body1",
  as,
  tone = "inherit",
  noWrap = false,
  className,
  ref,
  ...rest
}: ModernTextProps) {
  const Tag = as ?? defaultTag(variant);
  const classes = [
    styles.root,
    styles[variant],
    tone !== "inherit" ? styles[tone] : "",
    noWrap ? styles.noWrap : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  return <Tag {...rest} ref={ref as Ref<never>} className={classes} />;
}
