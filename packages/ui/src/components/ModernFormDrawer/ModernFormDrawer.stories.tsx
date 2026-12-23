import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import ChevronIcon from "../../icons/ChevronIcon";
import { ModernButton } from "../ModernButton";
import { ModernDialog } from "../ModernDialog";
import { ModernIconButton } from "../ModernIconButton";
import { ModernSelect } from "../ModernSelect";
import { ModernTextField } from "../ModernTextField";
import { ModernDrawerSection, ModernFormDrawer } from ".";

const meta: Meta<typeof ModernFormDrawer> = {
  title: "UI/ModernFormDrawer",
  component: ModernFormDrawer,
  tags: ["autodocs"],
};

export default meta;

type Story = StoryObj<typeof ModernFormDrawer>;

function DefaultDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <ModernButton buttonVariant="secondary" onClick={() => setOpen(true)}>
        Mở ngăn biểu mẫu
      </ModernButton>
      <ModernFormDrawer
        open={open}
        onClose={() => setOpen(false)}
        title="Thông tin khoá học"
        footer={
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
            <ModernButton buttonVariant="ghost" onClick={() => setOpen(false)}>
              Huỷ
            </ModernButton>
            <ModernButton onClick={() => setOpen(false)}>Lưu thay đổi</ModernButton>
          </div>
        }
      >
        <ModernDrawerSection title="Thông tin cơ bản">
          <ModernTextField label="Tên khoá học" labelPlacement="above" defaultValue="Đại số 10" />
          <ModernSelect
            label="Trạng thái"
            defaultValue="draft"
            options={[
              { value: "draft", label: "Bản nháp" },
              { value: "published", label: "Đã xuất bản" },
            ]}
          />
        </ModernDrawerSection>
        <ModernDrawerSection title="Mô tả chi tiết">
          <ModernTextField
            kind="textarea"
            label="Giới thiệu ngắn"
            labelPlacement="above"
            placeholder="Nhập mô tả cho khoá học…"
          />
        </ModernDrawerSection>
      </ModernFormDrawer>
    </>
  );
}

function HeaderActionDemo() {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(1);
  return (
    <>
      <ModernButton buttonVariant="secondary" onClick={() => setOpen(true)}>
        Mở chấm bài theo hàng đợi
      </ModernButton>
      <ModernFormDrawer
        open={open}
        onClose={() => setOpen(false)}
        title={`Bài nộp #${index}`}
        headerAction={
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <ModernIconButton
              size="small"
              label="Bài trước"
              disabled={index <= 1}
              onClick={() => setIndex((i) => Math.max(1, i - 1))}
            >
              <span style={{ display: "inline-flex", transform: "rotate(90deg)" }}>
                <ChevronIcon size={18} />
              </span>
            </ModernIconButton>
            <ModernIconButton size="small" label="Bài sau" onClick={() => setIndex((i) => i + 1)}>
              <span style={{ display: "inline-flex", transform: "rotate(-90deg)" }}>
                <ChevronIcon size={18} />
              </span>
            </ModernIconButton>
          </div>
        }
        footer={
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
            <ModernButton onClick={() => setOpen(false)}>Xong</ModernButton>
          </div>
        }
      >
        <ModernDrawerSection title="Nhận xét">
          <ModernTextField kind="textarea" label="Ghi chú cho học sinh" labelPlacement="above" />
        </ModernDrawerSection>
      </ModernFormDrawer>
    </>
  );
}

function WidthDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <ModernButton buttonVariant="secondary" onClick={() => setOpen(true)}>
        Mở ngăn rộng 680px
      </ModernButton>
      <ModernFormDrawer
        open={open}
        onClose={() => setOpen(false)}
        title="Ngăn biểu mẫu rộng"
        width={680}
        footer={
          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <ModernButton onClick={() => setOpen(false)}>Đóng</ModernButton>
          </div>
        }
      >
        <ModernDrawerSection title="Nội dung">
          <p style={{ margin: 0 }}>
            Ngăn này có bề rộng 680px trên màn hình lớn và tự động co về 100% dưới 600px.
          </p>
        </ModernDrawerSection>
      </ModernFormDrawer>
    </>
  );
}

function StackedWithDialogDemo() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  return (
    <>
      <ModernButton buttonVariant="secondary" onClick={() => setDialogOpen(true)}>
        Mở hộp thoại trước
      </ModernButton>
      <ModernDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title="Hộp thoại nền"
        showClose
        footer={<ModernButton onClick={() => setDialogOpen(false)}>Đóng</ModernButton>}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <p style={{ margin: 0 }}>
            Ngăn biểu mẫu mở từ đây phải nằm trên hộp thoại, và hộp thoại xác nhận mở từ ngăn phải
            nằm trên ngăn.
          </p>
          <ModernButton buttonVariant="secondary" onClick={() => setDrawerOpen(true)}>
            Mở ngăn biểu mẫu
          </ModernButton>
        </div>
        <ModernFormDrawer
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          title="Ngăn mở từ hộp thoại"
          footer={<ModernButton onClick={() => setDrawerOpen(false)}>Xong</ModernButton>}
        >
          <ModernDrawerSection title="Thao tác lồng nhau">
            <ModernButton buttonVariant="secondary" onClick={() => setConfirmOpen(true)}>
              Mở hộp thoại từ ngăn
            </ModernButton>
          </ModernDrawerSection>
          <ModernDialog
            open={confirmOpen}
            onClose={() => setConfirmOpen(false)}
            title="Hộp thoại mở từ ngăn"
            maxWidth="xs"
            showClose
            footer={<ModernButton onClick={() => setConfirmOpen(false)}>Đóng</ModernButton>}
          >
            <p style={{ margin: 0 }}>Lớp này nằm trên cả ngăn biểu mẫu và hộp thoại nền.</p>
          </ModernDialog>
        </ModernFormDrawer>
      </ModernDialog>
    </>
  );
}

export const Default: Story = {
  tags: ["visual"],
  render: () => <DefaultDemo />,
};

export const HeaderAction: Story = {
  render: () => <HeaderActionDemo />,
};

export const Width: Story = {
  render: () => <WidthDemo />,
};

export const StackedWithDialog: Story = {
  render: () => <StackedWithDialogDemo />,
};
