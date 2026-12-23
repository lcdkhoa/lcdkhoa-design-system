import type { Meta, StoryObj } from "@storybook/react-vite";
import { ModernSaveStatus } from "./index";

const meta: Meta<typeof ModernSaveStatus> = {
  title: "Feedback/ModernSaveStatus",
  component: ModernSaveStatus,
  args: {
    dirty: false,
    savedAt: null,
  },
};

export default meta;

type Story = StoryObj<typeof ModernSaveStatus>;

export const Default: Story = {};

export const AllStates: Story = {
  tags: ["visual"],
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 12, alignItems: "flex-start" }}>
      <ModernSaveStatus dirty />
      <ModernSaveStatus dirty={false} savedAt="14:32" />
      <ModernSaveStatus dirty={false} />
    </div>
  ),
};
