import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { ModernButton } from "../ModernButton";
import { ModernTextField } from "../ModernTextField";
import { ModernSelect } from "./index";

const BASIC_OPTIONS = [
  { value: "", label: "Tất cả" },
  { value: "math", label: "Toán học" },
  { value: "lit", label: "Ngữ văn" },
  { value: "sci", label: "Khoa học tự nhiên" },
  { value: "eng", label: "Tiếng Anh (đang bảo trì)", disabled: true },
];

const GROUPED_OPTIONS = [
  {
    label: "Khối tự nhiên",
    options: [
      { value: "math", label: "Toán học nâng cao" },
      { value: "phy", label: "Vật lý đại cương" },
      { value: "che", label: "Hoá học hữu cơ" },
    ],
  },
  {
    label: "Khối xã hội",
    options: [
      { value: "lit", label: "Ngữ văn Việt Nam" },
      { value: "his", label: "Lịch sử thế giới" },
    ],
  },
];

const meta: Meta<typeof ModernSelect> = {
  title: "UI/ModernSelect",
  component: ModernSelect,
  tags: ["autodocs"],
  args: {
    label: "Môn học",
    placeholder: "Chọn môn học",
    options: BASIC_OPTIONS,
  },
};

export default meta;
type Story = StoryObj<typeof ModernSelect>;

export const Default: Story = {
  tags: ["visual"],
};

export const States: Story = {
  render: () => (
    <div style={{ display: "grid", gap: "var(--lh-gap, 16px)", maxWidth: 320 }}>
      <ModernSelect label="Trống" placeholder="Chọn một mục" options={BASIC_OPTIONS} fullWidth />
      <ModernSelect label="Giá trị rỗng" defaultValue="" options={BASIC_OPTIONS} fullWidth />
      <ModernSelect label="Đã chọn" defaultValue="math" options={BASIC_OPTIONS} fullWidth />
      <ModernSelect
        label="Lỗi"
        error
        required
        helperText="Vui lòng chọn môn học."
        placeholder="Chọn môn học"
        options={BASIC_OPTIONS}
        fullWidth
      />
      <ModernSelect label="Đã khoá" defaultValue="lit" disabled options={BASIC_OPTIONS} fullWidth />
      <ModernSelect
        label="Cỡ nhỏ"
        size="small"
        defaultValue="sci"
        options={BASIC_OPTIONS}
        fullWidth
      />
      <ModernSelect
        label="Giá trị không hợp lệ"
        value="unknown"
        placeholder="Hiện gợi ý khi không khớp"
        options={BASIC_OPTIONS}
        fullWidth
      />
    </div>
  ),
};

export const WithGroups: Story = {
  args: {
    label: "Chuyên đề",
    placeholder: "Chọn chuyên đề",
    options: GROUPED_OPTIONS,
    defaultValue: "phy",
    fullWidth: true,
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 320 }}>
        <Story />
      </div>
    ),
  ],
};

export const LongLabels: Story = {
  render: () => (
    <div style={{ maxWidth: 260 }}>
      <ModernSelect
        label="Đề cương ôn tập học kỳ"
        fullWidth
        defaultValue="long-1"
        options={[
          {
            value: "long-1",
            label: "Tổng hợp kiến thức ngữ pháp và đọc hiểu tiếng Việt có dấu đầy đủ ă â đ ê ô ơ ư",
          },
          {
            value: "long-2",
            label: "Bài giảng thực hành rất dài để kiểm tra tự xuống dòng trong danh sách mở ra",
          },
        ]}
      />
    </div>
  ),
};

export const LabelAbove: Story = {
  render: () => (
    <div style={{ display: "grid", gap: "var(--lh-gap, 16px)", maxWidth: 360 }}>
      <ModernSelect
        label="Chế độ hiển thị"
        labelPlacement="above"
        required
        hint="Chọn cách học sinh xem bài giảng."
        placeholder="Chọn chế độ"
        helperText="Có thể thay đổi sau."
        options={BASIC_OPTIONS}
        fullWidth
      />
      <ModernSelect
        label="Bộ lọc nhanh"
        labelPlacement="above"
        labelVariant="compact"
        defaultValue=""
        options={BASIC_OPTIONS}
        fullWidth
      />
    </div>
  ),
};

export const NextToTextField: Story = {
  render: () => (
    <div style={{ display: "grid", gap: "var(--lh-gap, 16px)", maxWidth: 520 }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <ModernTextField label="Tiêu đề" defaultValue="Bài 1" fullWidth />
        <ModernSelect label="Môn học" defaultValue="math" options={BASIC_OPTIONS} fullWidth />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <ModernTextField label="Từ khoá" size="small" defaultValue="Đại số" fullWidth />
        <ModernSelect label="Lọc" size="small" defaultValue="" options={BASIC_OPTIONS} fullWidth />
      </div>
    </div>
  ),
};

function FormExample() {
  const [output, setOutput] = useState<string>("");
  return (
    <form
      style={{ display: "grid", gap: 16, maxWidth: 360 }}
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        setOutput(JSON.stringify(Object.fromEntries(data.entries())));
      }}
    >
      <ModernSelect
        name="subject"
        label="Môn học"
        defaultValue="math"
        options={BASIC_OPTIONS}
        fullWidth
      />
      <ModernSelect
        name="filter"
        label="Trạng thái"
        defaultValue=""
        options={[
          { value: "", label: "Tất cả" },
          { value: "draft", label: "Bản nháp" },
          { value: "published", label: "Đã xuất bản" },
        ]}
        fullWidth
      />
      <div style={{ display: "flex", gap: 8 }}>
        <ModernButton type="submit">Gửi</ModernButton>
        <ModernButton type="reset" buttonVariant="secondary">
          Đặt lại
        </ModernButton>
      </div>
      {output ? (
        <output style={{ fontSize: "var(--lh-text-xs)", color: "var(--lh-text-secondary)" }}>
          {output}
        </output>
      ) : null}
    </form>
  );
}

export const InForm: Story = {
  render: () => <FormExample />,
};
