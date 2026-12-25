import IconBase from "./IconBase";
import type { IconProps } from "./types";

export default function RewindIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M4 12L10.5 6V18Z" />
      <path d="M10.5 12L17 6V18Z" />
    </IconBase>
  );
}
