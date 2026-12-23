import type { Meta, StoryObj } from "@storybook/react-vite";
import { ModernStubCard } from "./index";

const meta: Meta<typeof ModernStubCard> = {
  title: "Layout/ModernStubCard",
  component: ModernStubCard,
  args: {
    tone: "foil",
    foilTone: "primary",
    stubWidth: 280,
    "aria-label": "Thẻ thông tin gói học",
    children: "Phần nội dung chính của thẻ cuống xé.",
    stub: "199.000đ / tháng",
  },
};

export default meta;
type Story = StoryObj<typeof ModernStubCard>;

export const FoilPrimary: Story = {};

export const FoilWarning: Story = {
  args: {
    tone: "foil",
    foilTone: "warning",
    stub: "Gói nâng cao",
  },
};

export const Plain: Story = {
  args: {
    tone: "plain",
    stub: "Đã kích hoạt",
  },
};

export const CustomWidth: Story = {
  args: {
    stubWidth: 200,
    children: "NoidungdaikhongcokhoangtrangratdaidekiemtraxuongdongtrongStubCard",
    stub: "Cuongxekhongcokhoangtrangratdai",
  },
};
