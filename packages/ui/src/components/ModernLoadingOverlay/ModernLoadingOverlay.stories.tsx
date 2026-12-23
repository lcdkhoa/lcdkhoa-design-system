import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useRef, useState } from "react";
import { ModernButton } from "../ModernButton";
import { ModernLoadingOverlay } from ".";

const meta: Meta<typeof ModernLoadingOverlay> = {
  title: "UI/ModernLoadingOverlay",
  component: ModernLoadingOverlay,
  tags: ["autodocs"],
};

export default meta;

type Story = StoryObj<typeof ModernLoadingOverlay>;

function OverlayDemo({
  buttonLabel,
  overlayLabel,
}: {
  buttonLabel: string;
  overlayLabel?: string;
}) {
  const [open, setOpen] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleOpen = () => {
    setOpen(true);
    if (timerRef.current !== null) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      setOpen(false);
    }, 2000);
  };

  return (
    <>
      <ModernButton buttonVariant="secondary" onClick={handleOpen}>
        {buttonLabel}
      </ModernButton>
      <ModernLoadingOverlay open={open} label={overlayLabel} />
    </>
  );
}

export const Default: Story = {
  tags: ["visual"],
  render: () => <OverlayDemo buttonLabel="Lưu" />,
};

export const CustomLabel: Story = {
  render: () => (
    <OverlayDemo
      buttonLabel="Đồng bộ dữ liệu"
      overlayLabel="Đang đồng bộ toàn bộ bài tập và bảng điểm lên máy chủ, vui lòng chờ…"
    />
  ),
};
