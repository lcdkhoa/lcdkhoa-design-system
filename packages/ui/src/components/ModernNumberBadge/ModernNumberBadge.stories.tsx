import type { Meta, StoryObj } from "@storybook/react-vite";
import { ModernNumberBadge } from "./index";

const meta: Meta<typeof ModernNumberBadge> = {
  title: "Display/ModernNumberBadge",
  component: ModernNumberBadge,
  args: {
    n: 1,
    size: 26,
  },
};

export default meta;

type Story = StoryObj<typeof ModernNumberBadge>;

export const Default: Story = {};

export const Sizes: Story = {
  tags: ["visual"],
  render: () => (
    <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
      <ModernNumberBadge n={1} size={20} />
      <ModernNumberBadge n={2} size={26} />
      <ModernNumberBadge n={3} size={34} />
      <ModernNumberBadge n={12} size={40} />
    </div>
  ),
};
