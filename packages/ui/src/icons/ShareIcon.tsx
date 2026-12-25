import IconBase from "./IconBase";
import type { IconProps } from "./types";

export default function ShareIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <circle cx="6" cy="12" r="2.4" />
      <circle cx="18" cy="6" r="2.4" />
      <circle cx="18" cy="18" r="2.4" />
      <line x1="8.15" y1="10.93" x2="15.85" y2="7.07" />
      <line x1="8.15" y1="13.07" x2="15.85" y2="16.93" />
    </IconBase>
  );
}
