import IconBase from "./IconBase";
import type { IconProps } from "./types";

export default function PhoneIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M6.6 3.5h2.9l1.4 4.2-2 1.6a13.5 13.5 0 0 0 5.8 5.8l1.6-2 4.2 1.4v2.9a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2Z" />
    </IconBase>
  );
}
