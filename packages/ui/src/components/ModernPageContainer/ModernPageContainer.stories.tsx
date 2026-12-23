import type { Meta, StoryObj } from "@storybook/react-vite";
import { ModernPageContainer } from "./index";

const meta: Meta<typeof ModernPageContainer> = {
  title: "Layout/ModernPageContainer",
  component: ModernPageContainer,
  args: {
    tier: "content",
    children: "Nội dung trang nằm trong cột chuẩn.",
  },
};

export default meta;
type Story = StoryObj<typeof ModernPageContainer>;

export const Default: Story = {
  tags: ["visual"],
};

export const Reading: Story = {
  args: { tier: "reading", children: "Cột đọc 720px phù hợp bài viết và biểu mẫu." },
};

export const Wide: Story = {
  args: { tier: "wide", children: "Cột rộng 1280px phù hợp bảng dữ liệu dày." },
};
