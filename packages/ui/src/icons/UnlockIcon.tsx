import IconBase from "./IconBase";
import type { IconProps } from "./types";

export default function UnlockIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <rect x="3" y="10.5" width="13" height="10" rx="3" />
      <path d="M12.5 10.5V7a4 4 0 0 1 8 0v1.5" />
      <circle data-dot cx="9.5" cy="15.5" r="1.35" fill="currentColor" stroke="none" />
    </IconBase>
  );
}
