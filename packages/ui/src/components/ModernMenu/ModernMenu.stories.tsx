import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import DownloadIcon from "../../icons/DownloadIcon";
import PencilIcon from "../../icons/PencilIcon";
import FileIcon from "../../icons/FileIcon";
import TrashIcon from "../../icons/TrashIcon";
import UploadIcon from "../../icons/UploadIcon";
import { ModernButton } from "../ModernButton";
import { ModernMenu } from ".";

const meta: Meta<typeof ModernMenu> = {
  title: "UI/ModernMenu",
  component: ModernMenu,
  tags: ["autodocs"],
};

export default meta;

type Story = StoryObj<typeof ModernMenu>;

export const Default: Story = {
  render: () => (
    <ModernMenu
      trigger={<ModernButton buttonVariant="secondary">Tuỳ chọn</ModernButton>}
      items={[
        { key: "edit", label: "Chỉnh sửa", icon: <PencilIcon size={18} /> },
        { key: "export", label: "Xuất tệp", icon: <DownloadIcon size={18} /> },
        { key: "import", label: "Nhập tệp", icon: <UploadIcon size={18} /> },
        { type: "separator", key: "sep-1" },
        { key: "delete", label: "Xoá", icon: <TrashIcon size={18} />, tone: "error" },
      ]}
    />
  ),
};

export const WithHeader: Story = {
  tags: ["visual"],
  render: () => (
    <ModernMenu
      trigger={<ModernButton buttonVariant="secondary">Tài khoản</ModernButton>}
      header={
        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <strong>Nguyễn Văn An</strong>
          <span>example@example.com</span>
        </div>
      }
      items={[
        { key: "settings", label: "Cài đặt", icon: <FileIcon size={18} /> },
        { type: "separator", key: "sep-1" },
        { key: "logout", label: "Đăng xuất", tone: "error" },
      ]}
    />
  ),
};

function SelectedDemo() {
  const [choice, setChoice] = useState("newest");
  return (
    <ModernMenu
      trigger={<ModernButton buttonVariant="secondary">Sắp xếp</ModernButton>}
      items={[
        {
          key: "newest",
          label: "Mới nhất trước",
          selected: choice === "newest",
          onSelect: () => setChoice("newest"),
        },
        {
          key: "oldest",
          label: "Cũ nhất trước",
          selected: choice === "oldest",
          onSelect: () => setChoice("oldest"),
        },
        {
          key: "name",
          label: "Theo tên từ A đến Z",
          selected: choice === "name",
          onSelect: () => setChoice("name"),
        },
      ]}
    />
  );
}

export const Selected: Story = {
  render: () => <SelectedDemo />,
};

export const Links: Story = {
  render: () => (
    <ModernMenu
      trigger={<ModernButton buttonVariant="secondary">Liên kết</ModernButton>}
      items={[
        { key: "a", label: "Trang nội bộ", href: "#a" },
        { key: "b", label: "Mở trong thẻ mới", href: "#b", target: "_blank" },
        { key: "c", label: "Liên kết đang khoá", href: "#c", disabled: true },
      ]}
    />
  ),
};

export const Groups: Story = {
  render: () => (
    <ModernMenu
      trigger={<ModernButton buttonVariant="secondary">Nhóm mục</ModernButton>}
      items={[
        { type: "label", key: "g1", label: "Tài liệu" },
        { key: "new", label: "Tạo mới", icon: <PencilIcon size={18} /> },
        { key: "upload", label: "Tải lên", icon: <UploadIcon size={18} /> },
        { type: "separator", key: "sep-1" },
        { type: "label", key: "g2", label: "Quản trị" },
        { key: "settings", label: "Cài đặt hệ thống", icon: <FileIcon size={18} /> },
        { key: "delete", label: "Xoá dữ liệu", icon: <TrashIcon size={18} />, tone: "error" },
      ]}
    />
  ),
};

export const LongContent: Story = {
  render: () => (
    <ModernMenu
      trigger={<ModernButton buttonVariant="secondary">Danh sách dài</ModernButton>}
      items={Array.from({ length: 30 }, (_, index) => ({
        key: `item-${index + 1}`,
        label: `Mục số ${index + 1}: Nội dung tiếng Việt có dấu khá dài để kiểm tra xuống dòng`,
      }))}
    />
  ),
};

export const AlignEnd: Story = {
  render: () => (
    <div style={{ display: "flex", justifyContent: "flex-end" }}>
      <ModernMenu
        align="end"
        trigger={<ModernButton buttonVariant="secondary">Căn phải</ModernButton>}
        items={[
          { key: "edit", label: "Chỉnh sửa" },
          { key: "delete", label: "Xoá", tone: "error" },
        ]}
      />
    </div>
  ),
};

function ControlledDemo() {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <ModernMenu
        open={open}
        onOpenChange={setOpen}
        minWidth={280}
        aria-label="Tuỳ chọn tài liệu"
        trigger={<ModernButton buttonVariant="secondary">Điều khiển ngoài</ModernButton>}
        items={[
          { key: "edit", label: "Chỉnh sửa tài liệu", icon: <PencilIcon size={18} /> },
          { key: "export", label: "Xuất tệp", icon: <DownloadIcon size={18} /> },
        ]}
      />
      <span>Trạng thái: {open ? "Đang mở" : "Đang đóng"}</span>
    </div>
  );
}

export const Controlled: Story = {
  render: () => <ControlledDemo />,
};
