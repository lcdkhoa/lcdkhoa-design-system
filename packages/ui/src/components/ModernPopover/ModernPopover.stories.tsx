import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import BellIcon from "../../icons/BellIcon";
import FilterIcon from "../../icons/FilterIcon";
import { ModernButton } from "../ModernButton";
import { ModernCheckbox } from "../ModernCheckbox";
import { ModernIconButton } from "../ModernIconButton";
import { ModernSelect } from "../ModernSelect";
import { ModernPopover } from ".";

const meta: Meta<typeof ModernPopover> = {
  title: "UI/ModernPopover",
  component: ModernPopover,
  tags: ["autodocs"],
};

export default meta;

type Story = StoryObj<typeof ModernPopover>;

function FiltersDemo() {
  const [open, setOpen] = useState(false);
  return (
    <ModernPopover
      open={open}
      onOpenChange={setOpen}
      width={280}
      trigger={
        <ModernButton buttonVariant="secondary" startIcon={<FilterIcon size={18} />}>
          Bộ lọc
        </ModernButton>
      }
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 12, padding: 16 }}>
        <ModernSelect
          label="Trạng thái"
          defaultValue="all"
          options={[
            { value: "all", label: "Tất cả" },
            { value: "open", label: "Đang mở" },
            { value: "closed", label: "Đã đóng" },
          ]}
        />
        <ModernCheckbox label="Chỉ hiện mục của tôi" />
        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <ModernButton onClick={() => setOpen(false)}>Áp dụng</ModernButton>
        </div>
      </div>
    </ModernPopover>
  );
}

export const Filters: Story = {
  tags: ["visual"],
  render: () => <FiltersDemo />,
};

export const Notifications: Story = {
  render: () => (
    <div style={{ display: "flex", justifyContent: "flex-end" }}>
      <ModernPopover
        align="end"
        width={320}
        aria-label="Thông báo"
        trigger={
          <ModernIconButton label="Thông báo">
            <BellIcon size={20} />
          </ModernIconButton>
        }
      >
        <div style={{ padding: 16 }}>
          <h3 style={{ margin: "0 0 12px" }}>Thông báo gần đây</h3>
          <ul
            style={{
              listStyle: "none",
              margin: 0,
              padding: 0,
              display: "flex",
              flexDirection: "column",
              gap: 8,
            }}
          >
            {Array.from({ length: 12 }, (_, index) => (
              <li key={index}>
                Thông báo số {index + 1}: Học viên đã nộp bài tập tiếng Việt có dấu.
              </li>
            ))}
          </ul>
        </div>
      </ModernPopover>
    </div>
  ),
};

export const TextOnly: Story = {
  render: () => (
    <ModernPopover
      width={260}
      trigger={<ModernButton buttonVariant="secondary">Ghi chú</ModernButton>}
    >
      <div style={{ padding: 16 }}>
        Đây là nội dung chỉ có văn bản, không chứa nút hay ô nhập liệu nào để kiểm tra focus vào
        chính khung nổi.
      </div>
    </ModernPopover>
  ),
};

const CHARS = [
  { ch: "±", label: "Cộng hoặc trừ" },
  { ch: "×", label: "Nhân" },
  { ch: "÷", label: "Chia" },
  { ch: "√", label: "Căn bậc hai" },
  { ch: "∞", label: "Vô cực" },
  { ch: "≤", label: "Nhỏ hơn hoặc bằng" },
  { ch: "≥", label: "Lớn hơn hoặc bằng" },
  { ch: "≠", label: "Khác" },
];

export const CharacterTable: Story = {
  render: () => (
    <ModernPopover
      aria-label="Bảng ký tự toán học"
      trigger={<ModernButton buttonVariant="secondary">Ký tự</ModernButton>}
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, auto)",
          gap: 4,
          padding: 12,
        }}
      >
        {CHARS.map((item) => (
          <ModernIconButton key={item.ch} label={item.label}>
            {item.ch}
          </ModernIconButton>
        ))}
      </div>
    </ModernPopover>
  ),
};

export const AlignCenter: Story = {
  render: () => (
    <div style={{ display: "flex", justifyContent: "center" }}>
      <ModernPopover
        align="center"
        width={240}
        trigger={<ModernButton buttonVariant="secondary">Căn giữa</ModernButton>}
      >
        <div style={{ padding: 16 }}>Khung nổi được căn giữa theo nút mở.</div>
      </ModernPopover>
    </div>
  ),
};
