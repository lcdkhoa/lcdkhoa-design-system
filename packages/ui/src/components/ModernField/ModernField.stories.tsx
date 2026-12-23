import type { Meta, StoryObj } from "@storybook/react-vite";
import { ModernChip } from "../ModernChip";
import { ModernField } from "./index";

const meta: Meta<typeof ModernField> = {
  title: "UI/ModernField",
  component: ModernField,
  tags: ["autodocs"],
  args: {
    label: "Chủ đề khoá học",
    children: (
      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
        <ModernChip label="Toán học" />
        <ModernChip label="Vật lý" />
      </div>
    ),
  },
};

export default meta;
type Story = StoryObj<typeof ModernField>;

export const Default: Story = {};

export const WithHintAndRequired: Story = {
  tags: ["visual"],
  args: {
    required: true,
    hint: "Chọn tối đa 3 chủ đề phù hợp nhất với nội dung khoá học.",
  },
};

export const WithError: Story = {
  args: {
    required: true,
    error: true,
    helperText: "Vui lòng chọn ít nhất một chủ đề.",
  },
};

export const WithHelperText: Story = {
  args: {
    helperText: "Học viên dùng chủ đề này để lọc khoá học trong danh mục.",
  },
};

export const WithControl: Story = {
  args: {
    label: "Chủ đề chọn được",
    children: (
      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
        <ModernChip label="Toán học" onClick={() => undefined} />
        <ModernChip label="Vật lý" onClick={() => undefined} />
      </div>
    ),
  },
};
