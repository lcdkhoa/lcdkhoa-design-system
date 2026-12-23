"use client";

import type { CSSProperties, ReactNode } from "react";
import ChevronIcon from "../../icons/ChevronIcon";
import LockIcon from "../../icons/LockIcon";
import UploadIcon from "../../icons/UploadIcon";
import srOnlyStyles from "../../internal/srOnly.module.css";
import { useModernUI } from "../../provider/ModernUIProvider";
import { ModernButton, type ModernButtonVariant } from "../ModernButton";
import { ModernMenu } from "../ModernMenu";

export interface ModernImportOption {
  id: string;
  label: ReactNode;
  onClick: () => void;
  icon?: ReactNode;
  locked?: boolean;
  disabled?: boolean;
}

export interface ModernImportButtonProps {
  label: ReactNode;
  options: ModernImportOption[];
  disabled?: boolean;
  buttonVariant?: ModernButtonVariant;
  startIcon?: ReactNode;
  "aria-label"?: string;
  className?: string;
  style?: CSSProperties;
}

export function ModernImportButton({
  label,
  options,
  disabled = false,
  buttonVariant = "secondary",
  startIcon,
  "aria-label": ariaLabel,
  className,
  style,
}: ModernImportButtonProps) {
  const { messages } = useModernUI();

  return (
    <ModernMenu
      minWidth={220}
      trigger={
        <ModernButton
          buttonVariant={buttonVariant}
          startIcon={startIcon ?? <UploadIcon size={18} />}
          endIcon={<ChevronIcon size={18} />}
          disabled={disabled || options.length === 0}
          aria-label={ariaLabel}
          className={className}
          style={style}
        >
          {label}
        </ModernButton>
      }
      items={options.map((opt) => ({
        key: opt.id,
        icon: opt.locked ? <LockIcon size={18} /> : opt.icon,
        label: opt.locked ? (
          <>
            {opt.label}
            <span className={srOnlyStyles.srOnly}>, {messages.locked}</span>
          </>
        ) : (
          opt.label
        ),
        disabled: opt.disabled,
        onSelect: opt.onClick,
      }))}
    />
  );
}
