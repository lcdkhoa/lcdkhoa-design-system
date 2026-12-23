import type { Meta, StoryObj } from "@storybook/react-vite";
import { ModernHelpTooltip } from "../ModernHelpTooltip";
import { ModernGroupCard } from "./index";

const meta: Meta<typeof ModernGroupCard> = {
  title: "Layout/ModernGroupCard",
  component: ModernGroupCard,
  args: {
    label: "Trục dữ liệu",
    children: "Nội dung cấu hình bên trong nhóm.",
  },
};

export default meta;
type Story = StoryObj<typeof ModernGroupCard>;

export const Default: Story = {};

export const WithHint: Story = {
  tags: ["visual"],
  args: {
    hint: <ModernHelpTooltip title="Chọn đơn vị hiển thị cho trục tung." />,
  },
};

export const LongText: Story = {
  args: {
    label: "Nhandaikhoangtrongkhongcodaucachdekiemtraxuongdong",
    children: "NoidungthangratdaikhongcodaucachdekiemtrakhongtrankhungGroupCard",
  },
};
