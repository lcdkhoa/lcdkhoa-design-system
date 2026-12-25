import IconBase from "./IconBase";
import type { IconProps } from "./types";

export default function FastForwardIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M20 12L13.5 6V18Z" />
      <path d="M13.5 12L7 6V18Z" />
    </IconBase>
  );
}
