import type { Meta, StoryObj } from "@storybook/react-vite";
import { ModernSkeleton } from "./index";

const meta: Meta<typeof ModernSkeleton> = {
  title: "Feedback/ModernSkeleton",
  component: ModernSkeleton,
  args: {
    variant: "rounded",
    width: "100%",
    height: 20,
  },
};

export default meta;
type Story = StoryObj<typeof ModernSkeleton>;

export const Default: Story = {};

export const Variants: Story = {
  tags: ["visual"],
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 16, maxWidth: 360 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <ModernSkeleton variant="circular" width={40} height={40} />
        <div style={{ display: "flex", flexDirection: "column", gap: 8, flex: 1 }}>
          <ModernSkeleton width="60%" height={16} />
          <ModernSkeleton width="90%" height={14} />
        </div>
      </div>
      <ModernSkeleton height={120} />
    </div>
  ),
};
