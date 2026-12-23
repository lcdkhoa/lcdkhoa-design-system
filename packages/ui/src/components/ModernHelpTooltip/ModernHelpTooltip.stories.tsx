import type { Meta, StoryObj } from "@storybook/react-vite";
import { ModernHelpTooltip } from "./index";

const meta: Meta<typeof ModernHelpTooltip> = {
  title: "UI/ModernHelpTooltip",
  component: ModernHelpTooltip,
  tags: ["autodocs"],
  args: {
    title: "Mã định danh dùng cho đường dẫn khoá học.",
  },
};

export default meta;
type Story = StoryObj<typeof ModernHelpTooltip>;

export const Default: Story = {
  tags: ["visual"],
};

export const Variants: Story = {
  render: () => (
    <div style={{ display: "flex", gap: "var(--lh-gap, 16px)", alignItems: "center" }}>
      <ModernHelpTooltip variant="help" title="Gợi ý trợ giúp cho người dùng." />
      <ModernHelpTooltip variant="info" title="Thông tin bổ sung về trường này." />
      <ModernHelpTooltip variant="warning" title="Lưu ý trước khi thay đổi cài đặt." />
      <ModernHelpTooltip variant="error" title="Cần sửa trước khi tiếp tục." />
    </div>
  ),
};

export const SizesAndBare: Story = {
  render: () => (
    <div style={{ display: "flex", gap: "var(--lh-gap, 16px)", alignItems: "center" }}>
      <ModernHelpTooltip size="small" title="Kích thước nhỏ (24px)." />
      <ModernHelpTooltip size="medium" title="Kích thước vừa (32px)." />
      <ModernHelpTooltip bare variant="info" title="Dạng tối giản cạnh nhãn trường." />
    </div>
  ),
};

export const Placements: Story = {
  render: () => (
    <div style={{ display: "flex", gap: "var(--lh-gap, 24px)", alignItems: "center", padding: 48 }}>
      <ModernHelpTooltip placement="top" title="Hiển thị phía trên" />
      <ModernHelpTooltip placement="right" title="Hiển thị bên phải" />
      <ModernHelpTooltip placement="bottom" title="Hiển thị phía dưới" />
      <ModernHelpTooltip placement="left" title="Hiển thị bên trái" />
    </div>
  ),
};

export const RichContent: Story = {
  args: {
    variant: "info",
    title: (
      <span>
        Đọc thêm tại <a href="#help-guide">hướng dẫn cấu hình</a> trước khi xuất bản.
      </span>
    ),
  },
};
