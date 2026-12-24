import IconBase from "./IconBase";
import type { IconProps } from "./types";

export default function SaveIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M5.5 4H16l4 4v11a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19V5.5A1.5 1.5 0 0 1 5.5 4Z" />
      <path d="M8 4v5h7V4" />
      <path d="M8 20.5V14h8v6.5" />
    </IconBase>
  );
}
