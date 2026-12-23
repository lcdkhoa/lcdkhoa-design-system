import type { Meta, StoryObj } from "@storybook/react-vite";
import { ModernBreadcrumb } from "./index";

const meta: Meta<typeof ModernBreadcrumb> = {
  title: "Layout/ModernBreadcrumb",
  component: ModernBreadcrumb,
  args: {
    items: [
      { label: "Trang chủ", href: "#home" },
      { label: "Khoá học", onClick: () => undefined },
      { label: "Đại số tuyến tính" },
    ],
  },
};

export default meta;
type Story = StoryObj<typeof ModernBreadcrumb>;

export const Default: Story = {
  tags: ["visual"],
};

export const LongCrumb: Story = {
  args: {
    items: [
      { label: "Trang chủ", href: "#home" },
      { label: "Mucduongdandairatdaikhongcokhoangtrangdekiemtraxuongdong", href: "#long" },
      { label: "Tranghientai" },
    ],
  },
};
