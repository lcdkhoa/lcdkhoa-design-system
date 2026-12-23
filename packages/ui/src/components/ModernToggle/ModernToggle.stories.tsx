import type { Meta, StoryObj } from "@storybook/react-vite";
import { ModernToggle } from "./index";

const meta: Meta<typeof ModernToggle> = {
  title: "UI/ModernToggle",
  component: ModernToggle,
  tags: ["autodocs"],
  args: {
    label: "Gửi thông báo qua email",
  },
};

export default meta;
type Story = StoryObj<typeof ModernToggle>;

export const Default: Story = {};

export const States: Story = {
  tags: ["visual"],
  render: () => (
    <div style={{ display: "grid", gap: "12px" }}>
      <ModernToggle label="Tắt" />
      <ModernToggle label="Bật" defaultChecked />
      <ModernToggle label="Cỡ nhỏ" size="small" defaultChecked />
      <ModernToggle label="Nhãn bên trái" labelPlacement="start" width={240} defaultChecked />
      <ModernToggle label="Đã khoá (tắt)" disabled />
      <ModernToggle label="Đã khoá (bật)" disabled defaultChecked />
      <ModernToggle aria-label="Công tắc không nhãn" width={80} />
    </div>
  ),
};
