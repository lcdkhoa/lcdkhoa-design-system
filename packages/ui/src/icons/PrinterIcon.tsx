import IconBase from "./IconBase";
import type { IconProps } from "./types";

export default function PrinterIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M7 9V4h10v5" />
      <path d="M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2" />
      <rect x="7" y="14" width="10" height="6" rx="1" />
    </IconBase>
  );
}
