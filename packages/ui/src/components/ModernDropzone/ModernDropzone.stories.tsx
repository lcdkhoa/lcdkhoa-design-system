import type { Meta, StoryObj } from "@storybook/react-vite";
import { ModernDropzone } from "./index";

const meta: Meta<typeof ModernDropzone> = {
  title: "UI/ModernDropzone",
  component: ModernDropzone,
  tags: ["autodocs"],
  args: {
    label: "Kéo thả tệp vào đây hoặc bấm để chọn",
    hint: "Hỗ trợ PDF, PNG, JPG tối đa 10 MB",
    accept: ".pdf,image/*",
    onFiles: () => {},
  },
};

export default meta;
type Story = StoryObj<typeof ModernDropzone>;

export const Default: Story = {
  tags: ["visual"],
};

export const Busy: Story = {
  args: {
    busy: true,
    label: "Đang tải tệp lên…",
  },
};

export const Disabled: Story = {
  args: {
    disabled: true,
    label: "Vùng tải lên đang khoá",
  },
};
