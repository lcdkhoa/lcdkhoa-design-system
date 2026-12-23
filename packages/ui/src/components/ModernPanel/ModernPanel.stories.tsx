import type { Meta, StoryObj } from "@storybook/react-vite";
import { ModernButton } from "../ModernButton";
import { ModernPanel } from "./index";

const meta: Meta<typeof ModernPanel> = {
  title: "Layout/ModernPanel",
  component: ModernPanel,
  args: {
    title: "Gói học",
    count: "3 gói",
    description: "Danh sách các gói học hiện hành trong hệ thống.",
    bodyPadding: true,
    as: "section",
    children: "Nội dung chính của khung.",
  },
};

export default meta;
type Story = StoryObj<typeof ModernPanel>;

export const Default: Story = {
  tags: ["visual"],
  args: {
    action: <ModernButton size="small">Thêm</ModernButton>,
    toolbar: <span>Thanh công cụ lọc nhanh</span>,
  },
};

export const Plain: Story = {
  args: {
    title: undefined,
    count: undefined,
    description: undefined,
    action: undefined,
    toolbar: undefined,
    children: "Khung nội dung đơn giản không có đầu khung.",
  },
};

export const FlushBody: Story = {
  args: {
    bodyPadding: false,
    title: "Danh sách sát viền",
    children: <div style={{ padding: 12 }}>Hàng 1 sát viền khung</div>,
  },
};

export const LongTitle: Story = {
  args: {
    title: "TieudekhongcokhoangtrangratdaidekiemtraxuongdongtrongkhungPanel",
    count: "12 mục",
    action: <ModernButton size="small">Lưu</ModernButton>,
    children: "Tiêu đề dài tự xuống dòng, không đẩy nút ra ngoài màn hình.",
  },
};

export const MultipleActions: Story = {
  args: {
    title: "Bài tập",
    count: "6 mục",
    action: (
      <>
        <ModernButton buttonVariant="secondary" size="small">
          Xuất tệp
        </ModernButton>
        <ModernButton size="small">Thêm bài</ModernButton>
      </>
    ),
    children: "Hai nút hành động tự xuống dòng khi khung hẹp (320px).",
  },
};
