import type { CSSProperties, FocusEventHandler, ReactNode, Ref } from "react";
import type { ModernDateRange } from "./calendar";
import type { ModernDateTimePickerMessages } from "./messages";
import type { ModernDatePreset, ModernDateRangePreset } from "./PresetsRail";

export type {
  ModernDatePreset,
  ModernDateRange,
  ModernDateRangePreset,
  ModernDateTimePickerMessages,
};

interface PickerBaseProps {
  label?: ReactNode;
  labelPlacement?: "floating" | "above";
  size?: "small" | "medium";
  fullWidth?: boolean;
  error?: boolean;
  helperText?: ReactNode;
  placeholder?: string;
  name?: string;
  required?: boolean;
  disabled?: boolean;
  minDateTime?: Date;
  maxDateTime?: Date;
  onBlur?: FocusEventHandler<HTMLButtonElement>;
  id?: string;
  className?: string;
  style?: CSSProperties;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  ref?: Ref<HTMLButtonElement>;
  [key: `data-${string}`]: string | number | boolean | undefined;
}

export type ModernDateTimePickerProps =
  | (PickerBaseProps & {
      mode?: "datetime" | "date" | "time";
      value?: Date | null;
      defaultValue?: Date | null;
      onChange?: (value: Date | null) => void;
      presets?: ModernDatePreset[] | false;
      rangePresets?: ModernDateRangePreset[];
      onRangePreset?: (range: [Date, Date | null]) => void;
    })
  | (PickerBaseProps & {
      mode: "range";
      value?: ModernDateRange;
      defaultValue?: ModernDateRange;
      onChange?: (value: ModernDateRange) => void;
      presets?: never;
      rangePresets?: never;
      onRangePreset?: never;
    });
