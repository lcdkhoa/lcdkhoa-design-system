import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import SearchIcon from "../../icons/SearchIcon";
import { ModernTextField } from "./index";

const meta: Meta<typeof ModernTextField> = {
  title: "UI/ModernTextField",
  component: ModernTextField,
  tags: ["autodocs"],
  args: {
    label: "Tên khoá học",
  },
};

export default meta;
type Story = StoryObj<typeof ModernTextField>;

export const Default: Story = {};

export const States: Story = {
  tags: ["visual"],
  render: () => (
    <div style={{ display: "grid", gap: "var(--lh-gap, 16px)", maxWidth: 320 }}>
      <ModernTextField label="Trống" />
      <ModernTextField label="Có chữ" defaultValue="Lập trình TypeScript" />
      <ModernTextField label="Có gợi ý nhập" placeholder="Ví dụ: Toán lớp 10" />
      <ModernTextField
        label="Có icon đầu"
        startAdornment={<SearchIcon size={18} />}
        placeholder="Tìm bài học"
      />
      <ModernTextField label="Lỗi" error helperText="Vui lòng nhập tên khoá học." required />
      <ModernTextField label="Đã khoá" defaultValue="Không sửa được" disabled />
      <ModernTextField label="Cỡ nhỏ" size="small" defaultValue="Nội dung ngắn" />
      <ModernTextField label="Ngày bắt đầu" type="date" />
    </div>
  ),
};

export const LabelAbove: Story = {
  render: () => (
    <div style={{ display: "grid", gap: "var(--lh-gap, 16px)", maxWidth: 360 }}>
      <ModernTextField
        label="Đường dẫn"
        labelPlacement="above"
        required
        hint="Chỉ dùng chữ thường, số và dấu gạch ngang."
        placeholder="nhap-mon-toan"
        helperText="Hiển thị trên thanh địa chỉ của khoá học."
      />
      <ModernTextField
        label="Email"
        labelPlacement="above"
        labelVariant="compact"
        headerAction={
          <a href="#forgot" style={{ fontSize: "var(--lh-text-xs)" }}>
            Quên?
          </a>
        }
        placeholder="ban@example.com"
      />
    </div>
  ),
};

function SearchExample() {
  const [query, setQuery] = useState("Đại số");
  return (
    <ModernTextField
      kind="search"
      label="Tìm kiếm"
      value={query}
      onChange={(e) => setQuery(e.target.value)}
      onClear={() => setQuery("")}
    />
  );
}

export const Kinds: Story = {
  render: () => (
    <div style={{ display: "grid", gap: "var(--lh-gap, 16px)", maxWidth: 360 }}>
      <ModernTextField kind="password" label="Mật khẩu" defaultValue="bí-mật-123" />
      <SearchExample />
      <ModernTextField
        kind="textarea"
        label="Mô tả"
        minRows={3}
        maxRows={6}
        defaultValue={"Dòng một\nDòng hai\nDòng ba"}
      />
    </div>
  ),
};
