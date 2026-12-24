import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import InfoIcon from "../../icons/InfoIcon";
import PencilIcon from "../../icons/PencilIcon";
import TrashIcon from "../../icons/TrashIcon";
import { ModernButton } from "../ModernButton";
import { ModernIconButton } from "../ModernIconButton";
import { ModernAccordion } from "./index";

const meta: Meta<typeof ModernAccordion> = {
  title: "Components/ModernAccordion",
  component: ModernAccordion,
  parameters: {
    layout: "padded",
  },
};

export default meta;
type Story = StoryObj<typeof ModernAccordion>;

export const Default: Story = {
  tags: ["visual"],
  render: () => (
    <div style={{ display: "grid", gap: 12, maxWidth: 640 }}>
      <ModernAccordion
        title="Câu 1 · Trắc nghiệm cơ bản"
        icon={<InfoIcon size={18} />}
        defaultOpen
        actions={
          <>
            <ModernIconButton label="Sửa câu hỏi" size="small">
              <PencilIcon size={16} />
            </ModernIconButton>
            <ModernIconButton label="Xoá câu hỏi" size="small">
              <TrashIcon size={16} />
            </ModernIconButton>
          </>
        }
      >
        <p style={{ margin: 0, fontSize: "var(--lh-type-body2-size)" }}>
          Nội dung câu hỏi đang mở với các thao tác nằm ngoài nút đầu mục.
        </p>
      </ModernAccordion>

      <ModernAccordion title="Câu 2 · Đang đóng" icon={<InfoIcon size={18} />}>
        <p style={{ margin: 0, fontSize: "var(--lh-type-body2-size)" }}>
          Nội dung đang được ẩn khỏi bàn phím và trình đọc.
        </p>
      </ModernAccordion>

      <ModernAccordion title="Cỡ nhỏ · Đang mở" size="small" defaultOpen>
        <p style={{ margin: 0, fontSize: "var(--lh-type-body2-size)" }}>
          Phiên bản gọn cho thanh bên hoặc danh sách dày.
        </p>
      </ModernAccordion>

      <ModernAccordion title="Bị khoá nhưng vẫn mở" disabled defaultOpen>
        <p style={{ margin: 0, fontSize: "var(--lh-type-body2-size)" }}>
          Người dùng không thể đóng mục này.
        </p>
      </ModernAccordion>

      <ModernAccordion title="Khối lồng nhau" defaultOpen>
        <ModernAccordion title="Mục con bên trong" size="small" defaultOpen>
          <p style={{ margin: 0, fontSize: "var(--lh-type-body2-size)" }}>
            Đóng mục con không làm đổi kiểu hay trạng thái của mục cha.
          </p>
        </ModernAccordion>
      </ModernAccordion>

      <ModernAccordion title="TieuDeRatDaiKhongCoKhoangTrangDeKiemTraXuongDongKhiKhungHep1234567890">
        <p style={{ margin: 0, fontSize: "var(--lh-type-body2-size)" }}>Nội dung bình thường.</p>
      </ModernAccordion>
    </div>
  ),
};

export const ClosedWithNextControl: Story = {
  render: () => (
    <div style={{ display: "grid", gap: 12, maxWidth: 480 }}>
      <ModernAccordion title="Khối đang đóng" keepMounted>
        <input aria-label="Ô bên trong" type="text" />
      </ModernAccordion>
      <ModernButton>Nút phía sau</ModernButton>
    </div>
  ),
};

function FocusReturnDemo({ keepMounted }: { keepMounted: boolean }) {
  const [open, setOpen] = useState(true);
  return (
    <div style={{ display: "grid", gap: 12, maxWidth: 480 }}>
      <ModernAccordion
        title={keepMounted ? "Trả focus (giữ DOM)" : "Trả focus (gỡ DOM)"}
        open={open}
        onOpenChange={setOpen}
        keepMounted={keepMounted}
      >
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <input aria-label="Ô nhập bên trong" type="text" />
          <ModernButton onClick={() => setOpen(false)}>Đóng khối</ModernButton>
        </div>
      </ModernAccordion>
    </div>
  );
}

export const FocusReturnKeepMounted: Story = {
  render: () => <FocusReturnDemo keepMounted />,
};

export const FocusReturnLazy: Story = {
  render: () => <FocusReturnDemo keepMounted={false} />,
};

export const LazyUnmount: Story = {
  render: () => (
    <div style={{ display: "grid", gap: 12, maxWidth: 480 }}>
      <ModernAccordion title="Gỡ khi đóng" keepMounted={false} defaultOpen>
        <input aria-label="Ô lười dựng" type="text" defaultValue="Còn nguyên" />
      </ModernAccordion>
    </div>
  ),
};

export const FlushInput: Story = {
  render: () => (
    <div style={{ maxWidth: 480 }}>
      <ModernAccordion title="Ô sát mép" defaultOpen>
        <input
          aria-label="Ô sát mép"
          type="text"
          style={{ width: "100%", boxSizing: "border-box" }}
        />
      </ModernAccordion>
    </div>
  ),
};

export const WideScrollable: Story = {
  render: () => (
    <div style={{ width: 324 }}>
      <ModernAccordion title="Bảng rộng" defaultOpen>
        <div
          data-testid="scroll-box"
          style={{ overflowX: "auto", width: "100%", boxSizing: "border-box" }}
        >
          <div style={{ width: 900, height: 24 }}>Nội dung rất rộng 900px</div>
        </div>
      </ModernAccordion>
    </div>
  ),
};

export const NestedOpen: Story = {
  render: () => (
    <div style={{ maxWidth: 480 }}>
      <ModernAccordion title="Khối cha" defaultOpen>
        <ModernAccordion title="Khối con" size="small" defaultOpen>
          <p style={{ margin: 0, fontSize: "var(--lh-type-body2-size)" }}>Nội dung khối con</p>
        </ModernAccordion>
      </ModernAccordion>
    </div>
  ),
};

function RemovedFocusInsideDemo() {
  const [openA, setOpenA] = useState(true);
  const [openB, setOpenB] = useState(false);
  const [rowExists, setRowExists] = useState(true);
  return (
    <div style={{ display: "grid", gap: 12, maxWidth: 480 }}>
      <ModernAccordion title="Khối A" open={openA} onOpenChange={setOpenA}>
        {rowExists ? (
          <ModernButton onClick={() => setRowExists(false)}>Xoá dòng</ModernButton>
        ) : (
          <span>Đã xoá dòng</span>
        )}
      </ModernAccordion>
      <ModernAccordion
        title="Khối B"
        open={openB}
        onOpenChange={(next) => {
          setOpenB(next);
          if (next) setOpenA(false);
        }}
      >
        <span>Nội dung khối B</span>
      </ModernAccordion>
      <div style={{ display: "flex", gap: 8 }}>
        <input aria-label="Ô ngoài" type="text" onChange={() => setOpenA(false)} />
        <ModernButton onClick={() => setOpenA(false)}>Đóng A</ModernButton>
      </div>
    </div>
  );
}

export const RemovedFocusInside: Story = {
  render: () => <RemovedFocusInsideDemo />,
};

export const TallActions: Story = {
  render: () => (
    <div style={{ maxWidth: 480 }}>
      <ModernAccordion
        title="Tiêu đề cỡ nhỏ"
        size="small"
        actions={
          <ModernIconButton label="Sửa mục" size="large">
            <PencilIcon size={20} />
          </ModernIconButton>
        }
      >
        <p style={{ margin: 0, fontSize: "var(--lh-type-body2-size)" }}>Nội dung</p>
      </ModernAccordion>
    </div>
  ),
};

function SameCommitUnmountDemo({ keepMounted }: { keepMounted: boolean }) {
  const [open, setOpen] = useState(true);
  return (
    <div style={{ maxWidth: 480 }}>
      <ModernAccordion
        title={keepMounted ? "Cùng commit (giữ DOM)" : "Cùng commit (gỡ DOM)"}
        open={open}
        onOpenChange={setOpen}
        keepMounted={keepMounted}
      >
        {open ? <ModernButton onClick={() => setOpen(false)}>Lưu</ModernButton> : null}
      </ModernAccordion>
    </div>
  );
}

export const SameCommitUnmountKeepMounted: Story = {
  render: () => <SameCommitUnmountDemo keepMounted />,
};

export const SameCommitUnmountLazy: Story = {
  render: () => <SameCommitUnmountDemo keepMounted={false} />,
};
