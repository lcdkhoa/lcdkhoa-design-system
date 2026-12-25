import type { ComponentType } from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import * as Icons from "../src/icons";
import type { IconName, IconProps } from "../src/icons";

const NEW_ICONS: ReadonlyArray<{ exportName: string; iconName: IconName }> = [
  { exportName: "SunIcon", iconName: "sun" },
  { exportName: "MoonIcon", iconName: "moon" },
  { exportName: "PhoneIcon", iconName: "phone" },
  { exportName: "MapPinIcon", iconName: "map-pin" },
  { exportName: "PrinterIcon", iconName: "printer" },
  { exportName: "SaveIcon", iconName: "save" },
  { exportName: "VolumeIcon", iconName: "volume" },
  { exportName: "VolumeOffIcon", iconName: "volume-off" },
  { exportName: "MailIcon", iconName: "mail" },
  { exportName: "ShareIcon", iconName: "share" },
  { exportName: "LinkIcon", iconName: "link" },
  { exportName: "UnlockIcon", iconName: "unlock" },
  { exportName: "ShieldIcon", iconName: "shield" },
  { exportName: "RewindIcon", iconName: "rewind" },
  { exportName: "FastForwardIcon", iconName: "fast-forward" },
  { exportName: "InboxIcon", iconName: "inbox" },
];

describe("Step 6b icons", () => {
  for (const { exportName } of NEW_ICONS) {
    it(`${exportName} is decorative by default and accessible with title`, () => {
      const Icon = (Icons as Record<string, unknown>)[exportName] as ComponentType<IconProps>;
      expect(Icon).toBeDefined();

      const { container, unmount } = render(<Icon />);
      const svg = container.querySelector("svg");
      expect(svg).not.toBeNull();
      expect(svg?.getAttribute("aria-hidden")).toBe("true");
      expect(svg?.getAttribute("role")).toBeNull();
      unmount();

      const imgResult = render(<Icon title="Tên" />);
      const img = screen.getByRole("img", { name: "Tên" });
      expect(img.tagName.toLowerCase()).toBe("svg");
      expect(img.getAttribute("aria-hidden")).toBeNull();
      imgResult.unmount();
    });
  }
});
