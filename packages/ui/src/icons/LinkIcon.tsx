import IconBase from "./IconBase";
import type { IconProps } from "./types";

export default function LinkIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <g transform="rotate(-45 12 12)">
        <path d="M10 8.5H7A3.5 3.5 0 0 0 7 15.5H10" />
        <path d="M14 8.5H17A3.5 3.5 0 0 1 17 15.5H14" />
        <path d="M8.5 12H15.5" />
      </g>
    </IconBase>
  );
}
