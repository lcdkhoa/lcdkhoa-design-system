import IconBase from "./IconBase";
import type { IconProps } from "./types";

export default function MoonIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M20.25 14.5A8.5 8.5 0 0 1 9.5 3.75a8.5 8.5 0 1 0 10.75 10.75Z" />
    </IconBase>
  );
}
