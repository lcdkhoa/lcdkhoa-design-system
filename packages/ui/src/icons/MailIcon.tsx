import IconBase from "./IconBase";
import type { IconProps } from "./types";

export default function MailIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <rect x="3" y="5.5" width="18" height="13" rx="3" />
      <path d="M3.8 8L12 13.5L20.2 8" />
    </IconBase>
  );
}
