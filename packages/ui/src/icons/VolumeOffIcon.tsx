import IconBase from "./IconBase";
import type { IconProps } from "./types";

export default function VolumeOffIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M11 5.5 6.5 9.5H3.5v5h3l4.5 4Z" />
      <path d="m15.5 9.5 5 5" />
      <path d="m20.5 9.5-5 5" />
    </IconBase>
  );
}
