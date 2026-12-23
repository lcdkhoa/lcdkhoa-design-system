import type { Meta, StoryObj } from "@storybook/react-vite";
import { ModernCopyButton } from "./index";

const meta: Meta<typeof ModernCopyButton> = {
  title: "Actions/ModernCopyButton",
  component: ModernCopyButton,
  args: {
    value: "https://example.com/course/intro",
    size: "small",
    disabled: false,
  },
  argTypes: {
    size: { control: "select", options: ["small", "medium", "large"] },
  },
};

export default meta;

type Story = StoryObj<typeof ModernCopyButton>;

export const Default: Story = {};

export const Variants: Story = {
  tags: ["visual"],
  render: () => (
    <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
      <ModernCopyButton value="https://example.com/a" tooltipText="Copy link" />
      <ModernCopyButton value="https://example.com/b" size="medium" />
      <ModernCopyButton value="https://example.com/c" label="Copy invite link" />
      <ModernCopyButton value="https://example.com/d" label="Disabled" disabled />
    </div>
  ),
};
