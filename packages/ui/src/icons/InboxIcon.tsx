import IconBase from "./IconBase";
import type { IconProps } from "./types";

export default function InboxIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <rect x="3.5" y="4.5" width="17" height="15" rx="3" />
      <path d="M3.5 13.5H7.7L9.3 15.9H14.7L16.3 13.5H20.5" />
    </IconBase>
  );
}
