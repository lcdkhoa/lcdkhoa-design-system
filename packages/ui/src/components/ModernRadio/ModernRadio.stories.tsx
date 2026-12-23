import type { Meta, StoryObj } from "@storybook/react-vite";
import { ModernRadio } from "./index";

const meta: Meta<typeof ModernRadio> = {
  title: "UI/ModernRadio",
  component: ModernRadio,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof ModernRadio>;

export const Default: Story = {
  tags: ["visual"],
  render: () => (
    <div style={{ display: "grid", gap: "10px" }}>
      <ModernRadio name="demo-radio" value="a" label="Đáp án A" defaultChecked />
      <ModernRadio name="demo-radio" value="b" label="Đáp án B" />
      <ModernRadio name="demo-radio" value="c" label="Cỡ nhỏ" size="small" />
      <ModernRadio name="demo-radio" value="d" label="Đã khoá" disabled />
      <ModernRadio name="demo-radio" value="e" aria-label="Đáp án không nhãn" />
    </div>
  ),
};
