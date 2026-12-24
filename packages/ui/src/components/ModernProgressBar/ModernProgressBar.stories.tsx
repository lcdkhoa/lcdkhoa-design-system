import type { Meta, StoryObj } from "@storybook/react-vite";
import { ModernProgressBar } from "./index";

const meta: Meta<typeof ModernProgressBar> = {
  title: "Feedback/ModernProgressBar",
  component: ModernProgressBar,
  parameters: {
    layout: "padded",
  },
};

export default meta;
type Story = StoryObj<typeof ModernProgressBar>;

export const Default: Story = {
  tags: ["visual"],
  render: () => (
    <div style={{ display: "grid", gap: 16, maxWidth: 420 }}>
      <ModernProgressBar value={35} tone="primary" />
      <ModernProgressBar value={70} tone="success" />
      <ModernProgressBar value={55} tone="warning" />
      <ModernProgressBar value={85} tone="error" />
      <ModernProgressBar value={60} height={10} />
      <ModernProgressBar />
    </div>
  ),
};
