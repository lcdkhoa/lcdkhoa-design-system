"use client";

import { useEffect, useRef, useState, type HTMLAttributes, type ReactNode, type Ref } from "react";
import UserCircleIcon from "../../icons/UserCircleIcon";
import { hasContent } from "../../internal/hasContent";
import styles from "./ModernAvatar.module.css";

export interface ModernAvatarProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
  name: string;
  src?: string | null;
  size?: number;
  shape?: "circle" | "rounded";
  alt?: string;
  children?: ReactNode;
  ref?: Ref<HTMLSpanElement>;
}

function getInitial(name: string): string {
  const first = Array.from(name.trim().normalize("NFC"))[0];
  return first ? first.toLocaleUpperCase("vi") : "";
}

/**
 * Circular or rounded avatar displaying an image, custom fallback children,
 * uppercase Vietnamese initial, or UserCircleIcon when `name` is empty.
 */
export function ModernAvatar({
  name,
  src,
  size = 40,
  shape = "circle",
  alt = "",
  children,
  className,
  style,
  ref,
  ...rest
}: ModernAvatarProps) {
  const imgRef = useRef<HTMLImageElement>(null);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  const normalizedSrc = src && src.length > 0 ? src : null;
  const showImage = normalizedSrc !== null && failedSrc !== normalizedSrc;

  useEffect(() => {
    const img = imgRef.current;
    if (showImage && img && img.complete && img.naturalWidth === 0) {
      setFailedSrc(normalizedSrc);
    }
  }, [normalizedSrc, showImage]);

  const initial = getInitial(name);
  const hasAlt = alt.length > 0;
  const rootClass = [styles.root, shape === "rounded" ? styles.rounded : "", className ?? ""]
    .filter(Boolean)
    .join(" ");

  return (
    <span
      {...rest}
      ref={ref}
      className={rootClass}
      style={{
        width: size,
        height: size,
        fontSize: size * 0.45,
        ...style,
      }}
      role={!showImage && hasAlt ? "img" : undefined}
      aria-label={!showImage && hasAlt ? alt : undefined}
      data-has-image={showImage ? "true" : undefined}
    >
      {showImage ? (
        <img
          ref={imgRef}
          className={styles.image}
          src={normalizedSrc}
          alt={alt}
          onError={() => setFailedSrc(normalizedSrc)}
        />
      ) : (
        <span className={styles.fallback} aria-hidden="true">
          {hasContent(children)
            ? children
            : initial || <UserCircleIcon size={Math.round(size * 0.6)} />}
        </span>
      )}
    </span>
  );
}
