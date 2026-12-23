import type { Meta, StoryObj } from "@storybook/react-vite";
import BookOpenIcon from "../../icons/BookOpenIcon";
import { ModernButton } from "../ModernButton";
import { ModernChip } from "../ModernChip";
import { ModernPageHeader } from "./index";

const meta: Meta<typeof ModernPageHeader> = {
  title: "Layout/ModernPageHeader",
  component: ModernPageHeader,
  args: {
    eyebrow: "Quản lý",
    title: "Khoá học",
    count: 12,
    subtitle: "Theo dõi và sắp xếp toàn bộ khoá học đang giảng dạy.",
    breadcrumbs: [{ label: "Trang chủ", href: "#home" }, { label: "Khoá học" }],
    actionAlign: "end",
  },
};

export default meta;
type Story = StoryObj<typeof ModernPageHeader>;

export const Default: Story = {
  tags: ["visual"],
  args: {
    titleAdornment: <ModernChip label="Bản nháp" tone="warning" size="small" />,
    icon: <BookOpenIcon size={24} />,
    meta: "Cập nhật lần cuối: hôm nay",
    action: <ModernButton>Tạo khoá học</ModernButton>,
  },
};

export const ClampedTitle: Story = {
  args: {
    title:
      "Tiêu đề khoá học rất dài để kiểm tra việc cắt dòng nhưng vẫn giữ nguyên số lượng và nhãn",
    titleMaxLines: 1,
    count: 24,
    titleAdornment: <ModernChip label="Mới" tone="success" size="small" />,
    actionAlign: "start",
    action: <ModernButton size="small">Sửa</ModernButton>,
  },
};
