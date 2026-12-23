import type { Meta, StoryObj } from "@storybook/react-vite";
import { ModernRadioGroup } from "./index";

const meta: Meta<typeof ModernRadioGroup> = {
  title: "UI/ModernRadioGroup",
  component: ModernRadioGroup,
  tags: ["autodocs"],
  args: {
    label: "Chế độ hiển thị",
    defaultValue: "public",
    options: [
      { value: "public", label: "Công khai", description: "Mọi học viên đều thấy khoá học." },
      { value: "private", label: "Riêng tư", description: "Chỉ học viên được mời mới thấy." },
      { value: "draft", label: "Nháp", disabled: true },
    ],
  },
};

export default meta;
type Story = StoryObj<typeof ModernRadioGroup>;

export const Default: Story = {
  tags: ["visual"],
};

export const Horizontal: Story = {
  args: {
    row: true,
    size: "small",
    label: "Mức độ",
    defaultValue: "medium",
    options: [
      { value: "easy", label: "Dễ" },
      { value: "medium", label: "Vừa" },
      { value: "hard", label: "Khó" },
    ],
  },
};

export const WithError: Story = {
  args: {
    required: true,
    error: true,
    helperText: "Vui lòng chọn một chế độ.",
  },
};
