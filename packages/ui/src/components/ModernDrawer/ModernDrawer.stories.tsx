import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { ModernButton } from "../ModernButton";
import { ModernDialog } from "../ModernDialog";
import { ModernDrawer } from "./index";

const meta: Meta<typeof ModernDrawer> = {
  title: "UI/ModernDrawer",
  component: ModernDrawer,
  parameters: {
    layout: "padded",
  },
};

export default meta;
type Story = StoryObj<typeof ModernDrawer>;

function DefaultDemo() {
  const [openLeft, setOpenLeft] = useState(false);
  const [openRight, setOpenRight] = useState(false);
  const [openWide, setOpenWide] = useState(false);

  return (
    <div
      style={{ display: "flex", gap: 12, flexWrap: "wrap", minHeight: 1600, alignContent: "start" }}
    >
      <ModernButton onClick={() => setOpenLeft(true)}>Mở menu trái</ModernButton>
      <ModernButton buttonVariant="secondary" onClick={() => setOpenRight(true)}>
        Mở mục lục phải
      </ModernButton>
      <ModernButton buttonVariant="secondary" onClick={() => setOpenWide(true)}>
        Mở menu rộng 320
      </ModernButton>

      <ModernDrawer open={openLeft} onClose={() => setOpenLeft(false)} aria-label="Menu chính">
        <nav aria-label="Điều hướng chính" style={{ display: "grid", gap: 4, padding: 16 }}>
          <ModernButton buttonVariant="ghost" href="#tong-quan" onClick={(e) => e.preventDefault()}>
            Tổng quan
          </ModernButton>
          <ModernButton buttonVariant="ghost" href="#bai-hoc" onClick={(e) => e.preventDefault()}>
            Bài học
          </ModernButton>
          <ModernButton buttonVariant="ghost" href="#cai-dat" onClick={(e) => e.preventDefault()}>
            Cài đặt
          </ModernButton>
        </nav>
      </ModernDrawer>

      <ModernDrawer
        open={openRight}
        onClose={() => setOpenRight(false)}
        aria-label="Mục lục"
        side="right"
      >
        <nav aria-label="Mục lục bài" style={{ display: "grid", gap: 4, padding: 16 }}>
          <a href="#phan-1" onClick={(e) => e.preventDefault()}>
            Phần 1: Giới thiệu
          </a>
          <a href="#phan-2" onClick={(e) => e.preventDefault()}>
            Phần 2: Thực hành
          </a>
        </nav>
      </ModernDrawer>

      <ModernDrawer
        open={openWide}
        onClose={() => setOpenWide(false)}
        aria-label="Menu rộng"
        width={320}
      >
        <div style={{ padding: 16 }}>Nội dung rộng 320px (tối đa 86vw trên màn hẹp).</div>
      </ModernDrawer>
    </div>
  );
}

export const Default: Story = {
  tags: ["visual"],
  render: () => <DefaultDemo />,
};

function LongContentDemo() {
  const [openLong, setOpenLong] = useState(false);
  const [openFull, setOpenFull] = useState(false);

  return (
    <div
      style={{ display: "flex", gap: 12, flexWrap: "wrap", minHeight: 1600, alignContent: "start" }}
    >
      <ModernButton onClick={() => setOpenLong(true)}>Mở nội dung dài</ModernButton>
      <ModernButton buttonVariant="secondary" onClick={() => setOpenFull(true)}>
        Mở con full height
      </ModernButton>

      <ModernDrawer open={openLong} onClose={() => setOpenLong(false)} aria-label="Danh sách dài">
        <div style={{ display: "grid", gap: 12, padding: 16 }}>
          {Array.from({ length: 40 }, (_, i) => (
            <a key={i} href={`#item-${i}`} onClick={(e) => e.preventDefault()}>
              Mục điều hướng số {i + 1}
            </a>
          ))}
        </div>
      </ModernDrawer>

      <ModernDrawer open={openFull} onClose={() => setOpenFull(false)} aria-label="Full height">
        <div
          data-testid="full-height-child"
          style={{
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: 16,
            boxSizing: "border-box",
          }}
        >
          <span>Trên cùng</span>
          <span>Dưới cùng</span>
        </div>
      </ModernDrawer>
    </div>
  );
}

export const LongContent: Story = {
  render: () => <LongContentDemo />,
};

function WithDialogDemo() {
  const [openDrawer, setOpenDrawer] = useState(false);
  const [openDialog, setOpenDialog] = useState(false);

  return (
    <div>
      <ModernButton onClick={() => setOpenDrawer(true)}>Mở ngăn có dialog</ModernButton>

      <ModernDrawer
        open={openDrawer}
        onClose={() => setOpenDrawer(false)}
        aria-label="Ngăn có hộp thoại"
      >
        <div style={{ padding: 16 }}>
          <ModernButton onClick={() => setOpenDialog(true)}>Mở hộp thoại xác nhận</ModernButton>
        </div>
      </ModernDrawer>

      <ModernDialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        title="Xác nhận"
        showClose
      >
        <p style={{ margin: 0 }}>Nhấn Escape lần đầu sẽ chỉ đóng hộp thoại này.</p>
      </ModernDialog>
    </div>
  );
}

export const WithDialog: Story = {
  render: () => <WithDialogDemo />,
};
