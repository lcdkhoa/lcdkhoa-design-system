import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { ModernButton } from "../ModernButton";
import { ModernSnackbar, type ModernSnackbarPosition, type ModernSnackbarSeverity } from ".";

const meta: Meta<typeof ModernSnackbar> = {
  title: "UI/ModernSnackbar",
  component: ModernSnackbar,
  tags: ["autodocs"],
};

export default meta;

type Story = StoryObj<typeof ModernSnackbar>;

function DefaultDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <ModernButton buttonVariant="secondary" onClick={() => setOpen((v) => !v)}>
        Hiện thông báo
      </ModernButton>
      <ModernSnackbar
        open={open}
        message="Đã lưu thay đổi thành công."
        severity="success"
        onClose={() => setOpen(false)}
      />
    </>
  );
}

function SeveritiesDemo() {
  const [severity, setSeverity] = useState<ModernSnackbarSeverity | null>(null);
  const items: Array<{ value: ModernSnackbarSeverity; label: string; text: string }> = [
    { value: "success", label: "Thành công", text: "Đã cập nhật hồ sơ thành công." },
    { value: "error", label: "Lỗi", text: "Không thể lưu dữ liệu. Vui lòng thử lại." },
    { value: "warning", label: "Cảnh báo", text: "Kết nối mạng đang không ổn định." },
    { value: "info", label: "Thông tin", text: "Hệ thống sẽ bảo trì lúc 23:00." },
  ];
  const current = items.find((item) => item.value === severity);
  return (
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
      {items.map((item) => (
        <ModernButton
          key={item.value}
          buttonVariant="secondary"
          onClick={() => setSeverity(item.value)}
        >
          {item.label}
        </ModernButton>
      ))}
      <ModernSnackbar
        open={Boolean(current)}
        severity={current?.value ?? "info"}
        message={current?.text ?? ""}
        onClose={() => setSeverity(null)}
      />
    </div>
  );
}

function WithCloseDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <ModernButton buttonVariant="secondary" onClick={() => setOpen(true)}>
        Mở thông báo giữ nguyên
      </ModernButton>
      <ModernSnackbar
        open={open}
        showClose
        autoHideDuration={null}
        severity="warning"
        message="Thông báo này không tự đóng cho đến khi bạn bấm nút đóng."
        onClose={() => setOpen(false)}
      />
    </>
  );
}

function PositionsDemo() {
  const [position, setPosition] = useState<ModernSnackbarPosition | null>(null);
  const positions: ModernSnackbarPosition[] = [
    "bottom-right",
    "bottom-center",
    "top-right",
    "top-center",
  ];
  return (
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
      {positions.map((pos) => (
        <ModernButton key={pos} buttonVariant="secondary" onClick={() => setPosition(pos)}>
          {pos}
        </ModernButton>
      ))}
      <ModernSnackbar
        open={position !== null}
        position={position ?? "bottom-right"}
        message={`Thông báo ở vị trí ${position ?? "bottom-right"}.`}
        onClose={() => setPosition(null)}
      />
    </div>
  );
}

function LongMessageDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <ModernButton buttonVariant="secondary" onClick={() => setOpen(true)}>
        Mở thông báo dài
      </ModernButton>
      <ModernSnackbar
        open={open}
        showClose
        severity="info"
        message="Nội dung thông báo tiếng Việt có dấu rất dài nhằm kiểm tra việc xuống dòng gọn gàng trên cả màn hình máy tính lẫn điện thoại nhỏ."
        onClose={() => setOpen(false)}
      />
    </>
  );
}

function NodeMessageDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <ModernButton buttonVariant="secondary" onClick={() => setOpen(true)}>
        Mở thông báo có định dạng
      </ModernButton>
      <ModernSnackbar
        open={open}
        severity="success"
        message={
          <>
            Đã xuất tệp <strong>bao-cao-thang.xlsx</strong> thành công.
          </>
        }
        onClose={() => setOpen(false)}
      />
    </>
  );
}

export const Default: Story = {
  render: () => <DefaultDemo />,
};

export const Severities: Story = {
  render: () => <SeveritiesDemo />,
};

export const WithClose: Story = {
  tags: ["visual"],
  render: () => <WithCloseDemo />,
};

export const Positions: Story = {
  render: () => <PositionsDemo />,
};

export const LongMessage: Story = {
  render: () => <LongMessageDemo />,
};

export const NodeMessage: Story = {
  render: () => <NodeMessageDemo />,
};
