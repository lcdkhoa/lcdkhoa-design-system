import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import TrashIcon from "../../icons/TrashIcon";
import { ModernButton } from "../ModernButton";
import { ModernMenu } from "../ModernMenu";
import { ModernPopover } from "../ModernPopover";
import { ModernDialog } from ".";

const meta: Meta<typeof ModernDialog> = {
  title: "UI/ModernDialog",
  component: ModernDialog,
  tags: ["autodocs"],
};

export default meta;

type Story = StoryObj<typeof ModernDialog>;

function ConfirmDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <ModernButton buttonVariant="secondary" onClick={() => setOpen(true)}>
        Mở hộp thoại xác nhận
      </ModernButton>
      <ModernDialog
        open={open}
        onClose={() => setOpen(false)}
        title="Xoá bài viết này?"
        icon={<TrashIcon size={20} />}
        showClose
        footer={
          <>
            <ModernButton buttonVariant="ghost" onClick={() => setOpen(false)}>
              Huỷ
            </ModernButton>
            <ModernButton onClick={() => setOpen(false)}>Xác nhận xoá</ModernButton>
          </>
        }
      >
        <p style={{ margin: 0 }}>
          Bài viết sẽ được chuyển vào thùng rác và bạn có thể khôi phục trong 30 ngày.
        </p>
      </ModernDialog>
    </>
  );
}

function SizesDemo() {
  const [size, setSize] = useState<"xs" | "sm" | "md" | "lg" | null>(null);
  const sizes: Array<"xs" | "sm" | "md" | "lg"> = ["xs", "sm", "md", "lg"];
  return (
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
      {sizes.map((s) => (
        <ModernButton key={s} buttonVariant="secondary" onClick={() => setSize(s)}>
          Cỡ {s}
        </ModernButton>
      ))}
      <ModernDialog
        open={size !== null}
        onClose={() => setSize(null)}
        title={`Hộp thoại cỡ ${size ?? "xs"}`}
        maxWidth={size ?? "xs"}
        showClose
        footer={<ModernButton onClick={() => setSize(null)}>Đóng</ModernButton>}
      >
        <p style={{ margin: 0 }}>
          Nội dung mẫu để quan sát độ rộng tối đa của hộp thoại theo từng mức maxWidth.
        </p>
      </ModernDialog>
    </div>
  );
}

function FixedSizeDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <ModernButton buttonVariant="secondary" onClick={() => setOpen(true)}>
        Mở hộp thoại kích thước cố định
      </ModernButton>
      <ModernDialog
        open={open}
        onClose={() => setOpen(false)}
        title="Kích thước cố định 640 × 420"
        width={640}
        height={420}
        showClose
        footer={<ModernButton onClick={() => setOpen(false)}>Đóng</ModernButton>}
      >
        <p style={{ margin: 0 }}>
          Chiều rộng và chiều cao được giới hạn để luôn vừa màn hình nhỏ hơn.
        </p>
      </ModernDialog>
    </>
  );
}

function LongContentDemo() {
  const [open, setOpen] = useState(false);
  const paragraphs = Array.from(
    { length: 20 },
    (_, i) =>
      `Đoạn ${i + 1}: Nội dung tiếng Việt dài có dấu để kiểm tra phần thân hộp thoại cuộn mượt bằng chuột và bàn phím trong khi tiêu đề và chân hộp thoại đứng yên.`,
  );
  return (
    <>
      <ModernButton buttonVariant="secondary" onClick={() => setOpen(true)}>
        Mở nội dung dài
      </ModernButton>
      <ModernDialog
        open={open}
        onClose={() => setOpen(false)}
        title="Điều khoản sử dụng"
        maxWidth="sm"
        showClose
        footer={<ModernButton onClick={() => setOpen(false)}>Tôi đã đọc</ModernButton>}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {paragraphs.map((text, idx) => (
            <p key={idx} style={{ margin: 0 }}>
              {text}
            </p>
          ))}
        </div>
      </ModernDialog>
    </>
  );
}

function FullScreenBelowDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <ModernButton buttonVariant="secondary" onClick={() => setOpen(true)}>
        Toàn màn hình dưới sm
      </ModernButton>
      <ModernDialog
        open={open}
        onClose={() => setOpen(false)}
        title="Hộp thoại thích ứng điện thoại"
        fullScreenBelow="sm"
        showClose
        footer={<ModernButton onClick={() => setOpen(false)}>Xong</ModernButton>}
      >
        <p style={{ margin: 0 }}>
          Thu nhỏ cửa sổ xuống dưới 600px để thấy hộp thoại chiếm toàn màn hình.
        </p>
      </ModernDialog>
    </>
  );
}

function SavingBlocksCloseDemo() {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  return (
    <>
      <ModernButton buttonVariant="secondary" onClick={() => setOpen(true)}>
        Mở hộp thoại đang lưu
      </ModernButton>
      <ModernDialog
        open={open}
        onClose={() => {
          if (!saving) setOpen(false);
        }}
        title="Lưu thay đổi"
        showClose
        footer={
          <>
            <ModernButton
              buttonVariant="ghost"
              disabled={saving}
              onClick={() => {
                if (!saving) setOpen(false);
              }}
            >
              Huỷ
            </ModernButton>
            <ModernButton buttonVariant="secondary" onClick={() => setSaving((v) => !v)}>
              {saving ? "Cho phép đóng" : "Giả lập đang lưu"}
            </ModernButton>
          </>
        }
      >
        <p style={{ margin: 0 }}>
          {saving
            ? "Đang lưu… bấm Escape, nền mờ hoặc nút đóng sẽ không đóng hộp thoại."
            : "Bật chế độ giả lập đang lưu để thử bỏ qua yêu cầu đóng."}
        </p>
      </ModernDialog>
    </>
  );
}

function NestedDemo() {
  const [outerOpen, setOuterOpen] = useState(false);
  const [innerOpen, setInnerOpen] = useState(false);
  return (
    <>
      <ModernButton buttonVariant="secondary" onClick={() => setOuterOpen(true)}>
        Mở hộp thoại lồng nhau
      </ModernButton>
      <ModernDialog
        open={outerOpen}
        onClose={() => setOuterOpen(false)}
        title="Hộp thoại ngoài"
        maxWidth="sm"
        showClose
        footer={<ModernButton onClick={() => setOuterOpen(false)}>Đóng ngoài</ModernButton>}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <p style={{ margin: 0 }}>Mở hộp thoại thứ hai và bấm Escape để đóng lớp trên cùng.</p>
          <ModernButton buttonVariant="secondary" onClick={() => setInnerOpen(true)}>
            Mở hộp thoại trong
          </ModernButton>
        </div>
        <ModernDialog
          open={innerOpen}
          onClose={() => setInnerOpen(false)}
          title="Hộp thoại trong"
          maxWidth="xs"
          showClose
          footer={<ModernButton onClick={() => setInnerOpen(false)}>Đóng trong</ModernButton>}
        >
          <p style={{ margin: 0 }}>Bấm Escape chỉ đóng hộp thoại này.</p>
        </ModernDialog>
      </ModernDialog>
    </>
  );
}

function ContentClassNameDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <style>{`.lcd-story-no-pad { padding: 0; display: grid; grid-template-columns: 1fr 1fr; }`}</style>
      <ModernButton buttonVariant="secondary" onClick={() => setOpen(true)}>
        Mở hộp thoại hai cột không đệm
      </ModernButton>
      <ModernDialog
        open={open}
        onClose={() => setOpen(false)}
        title="Bố cục hai cột"
        maxWidth="sm"
        showClose
        contentClassName="lcd-story-no-pad"
        footer={<ModernButton onClick={() => setOpen(false)}>Đóng</ModernButton>}
      >
        <div style={{ padding: 20, borderRight: "1px solid var(--lh-border-subtle)" }}>
          <p style={{ margin: 0 }}>Cột trái: danh mục chọn nhanh.</p>
        </div>
        <div style={{ padding: 20 }}>
          <p style={{ margin: 0 }}>Cột phải: nội dung chi tiết hiển thị sát cạnh.</p>
        </div>
      </ModernDialog>
    </>
  );
}

function WithPopoverAndMenuDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <ModernButton buttonVariant="secondary" onClick={() => setOpen(true)}>
        Mở hộp thoại có popover và menu
      </ModernButton>
      <ModernDialog
        open={open}
        onClose={() => setOpen(false)}
        title="Hộp thoại có lớp phủ con"
        maxWidth="sm"
        showClose
        footer={<ModernButton onClick={() => setOpen(false)}>Đóng</ModernButton>}
      >
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <ModernPopover
            trigger={<ModernButton buttonVariant="secondary">Mở popover</ModernButton>}
          >
            <div style={{ padding: 12 }}>
              Bấm ra nền mờ một lần chỉ đóng popover; bấm lần nữa mới đóng hộp thoại.
            </div>
          </ModernPopover>
          <ModernMenu
            trigger={<ModernButton buttonVariant="secondary">Mở menu</ModernButton>}
            items={[
              { key: "edit", label: "Chỉnh sửa", onSelect: () => {} },
              { key: "copy", label: "Sao chép", onSelect: () => {} },
            ]}
          />
        </div>
      </ModernDialog>
    </>
  );
}

export const Confirm: Story = {
  tags: ["visual"],
  render: () => <ConfirmDemo />,
};

export const Sizes: Story = {
  render: () => <SizesDemo />,
};

export const FixedSize: Story = {
  render: () => <FixedSizeDemo />,
};

export const LongContent: Story = {
  render: () => <LongContentDemo />,
};

export const FullScreenBelow: Story = {
  render: () => <FullScreenBelowDemo />,
};

export const SavingBlocksClose: Story = {
  render: () => <SavingBlocksCloseDemo />,
};

export const Nested: Story = {
  render: () => <NestedDemo />,
};

export const ContentClassName: Story = {
  render: () => <ContentClassNameDemo />,
};

export const WithPopoverAndMenu: Story = {
  render: () => <WithPopoverAndMenuDemo />,
};
