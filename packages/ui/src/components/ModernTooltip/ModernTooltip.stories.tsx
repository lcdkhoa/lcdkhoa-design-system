import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { ModernButton } from "../ModernButton";
import { ModernTooltip } from "./index";

const meta: Meta<typeof ModernTooltip> = {
  title: "UI/ModernTooltip",
  component: ModernTooltip,
  parameters: {
    layout: "padded",
  },
};

export default meta;
type Story = StoryObj<typeof ModernTooltip>;

function DefaultDemo() {
  const [count, setCount] = useState(0);
  return (
    <div style={{ display: "flex", gap: 16, alignItems: "center", padding: 48 }}>
      <ModernTooltip title="Gợi ý phía trên nút" placement="top">
        <ModernButton onClick={() => setCount((c) => c + 1)}>Bấm ({count})</ModernButton>
      </ModernTooltip>
    </div>
  );
}

export const Default: Story = {
  tags: ["visual"],
  render: () => <DefaultDemo />,
};

export const Placements: Story = {
  render: () => (
    <div style={{ display: "flex", gap: 16, flexWrap: "wrap", padding: 64 }}>
      <ModernTooltip title="Phía trên" placement="top">
        <ModernButton>Trên</ModernButton>
      </ModernTooltip>
      <ModernTooltip title="Phía phải" placement="right">
        <ModernButton>Phải</ModernButton>
      </ModernTooltip>
      <ModernTooltip title="Phía dưới" placement="bottom">
        <ModernButton>Dưới</ModernButton>
      </ModernTooltip>
      <ModernTooltip title="Phía trái" placement="left">
        <ModernButton>Trái</ModernButton>
      </ModernTooltip>
    </div>
  ),
};

export const LongText: Story = {
  render: () => (
    <div style={{ padding: 48 }}>
      <ModernTooltip title="Đây là nội dung chú thích khá dài để kiểm tra xuống dòng tự nhiên trong khung nổi mà không tràn khỏi màn hình.">
        <ModernButton>Chú thích dài</ModernButton>
      </ModernTooltip>
    </div>
  ),
};

export const DisabledButton: Story = {
  render: () => (
    <div style={{ padding: 48 }}>
      <ModernTooltip title="Cần hoàn thành bài học trước">
        <span style={{ display: "inline-flex" }} tabIndex={0}>
          <ModernButton disabled>Tiếp tục</ModernButton>
        </span>
      </ModernTooltip>
    </div>
  ),
};

function ToggleEmptyDemo() {
  const [show, setShow] = useState(true);
  return (
    <div style={{ display: "flex", gap: 12, padding: 48 }}>
      <ModernTooltip title={show ? "Đang bật chú thích" : ""}>
        <ModernButton onClick={() => setShow((v) => !v)}>
          {show ? "Tắt chú thích" : "Bật chú thích"}
        </ModernButton>
      </ModernTooltip>
    </div>
  );
}

export const ToggleEmptyTitle: Story = {
  render: () => <ToggleEmptyDemo />,
};
