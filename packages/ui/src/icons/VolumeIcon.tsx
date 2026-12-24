import IconBase from "./IconBase";
import type { IconProps } from "./types";

export default function VolumeIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M11 5.5 6.5 9.5H3.5v5h3l4.5 4Z" />
      <path d="M15.2 9.2a4.2 4.2 0 0 1 0 5.6" />
      <path d="M18.2 6.5a8 8 0 0 1 0 11" />
    </IconBase>
  );
}
