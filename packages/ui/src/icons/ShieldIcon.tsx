import IconBase from "./IconBase";
import type { IconProps } from "./types";

export default function ShieldIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M12 3L19.5 5.5V12C19.5 16.4 16.4 19.4 12 21C7.6 19.4 4.5 16.4 4.5 12V5.5Z" />
    </IconBase>
  );
}
