import type { Meta, StoryObj } from "@storybook/react-vite";
import { ModernShareButton } from "./index";

const meta: Meta<typeof ModernShareButton> = {
  title: "Actions/ModernShareButton",
  component: ModernShareButton,
  args: {
    title: "Introduction to Design Tokens",
    url: "https://example.com/course/tokens",
    size: "small",
    disabled: false,
  },
  argTypes: {
    size: { control: "select", options: ["small", "medium"] },
  },
};

export default meta;

type Story = StoryObj<typeof ModernShareButton>;

export const Default: Story = {};

export const Sizes: Story = {
  tags: ["visual"],
  render: () => (
    <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
      <ModernShareButton size="small" url="https://example.com/a" />
      <ModernShareButton size="medium" url="https://example.com/b" />
      <ModernShareButton size="small" disabled url="https://example.com/c" />
    </div>
  ),
};
