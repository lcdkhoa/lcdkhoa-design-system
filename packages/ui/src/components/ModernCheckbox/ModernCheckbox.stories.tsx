import type { Meta, StoryObj } from "@storybook/react-vite";
import { ModernCheckbox } from "./index";

const meta: Meta<typeof ModernCheckbox> = {
  title: "UI/ModernCheckbox",
  component: ModernCheckbox,
  tags: ["autodocs"],
  args: {
    label: "Đồng ý với điều khoản sử dụng",
  },
};

export default meta;
type Story = StoryObj<typeof ModernCheckbox>;

export const Default: Story = {};

export const States: Story = {
  tags: ["visual"],
  render: () => (
    <div style={{ display: "grid", gap: "12px" }}>
      <ModernCheckbox label="Chưa chọn" />
      <ModernCheckbox label="Đã chọn" defaultChecked />
      <ModernCheckbox label="Chọn một phần" indeterminate />
      <ModernCheckbox label="Cỡ nhỏ" size="small" defaultChecked />
      <ModernCheckbox label="Lỗi" error helperText="Bạn cần đồng ý để tiếp tục." />
      <ModernCheckbox label="Đã khoá" disabled />
      <ModernCheckbox label="Đã khoá (đang chọn)" disabled defaultChecked />
      <ModernCheckbox aria-label="Chọn dòng" />
    </div>
  ),
};
