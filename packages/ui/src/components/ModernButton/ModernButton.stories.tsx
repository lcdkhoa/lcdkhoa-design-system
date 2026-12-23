import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import PlusIcon from "../../icons/PlusIcon";
import { ModernButton, type ModernButtonVariant } from "./index";

const VARIANTS: ModernButtonVariant[] = ["primary", "secondary", "ghost", "son", "straw", "danger"];

const meta: Meta<typeof ModernButton> = {
  title: "Actions/ModernButton",
  component: ModernButton,
  args: {
    children: "Save changes",
    buttonVariant: "primary",
    size: "medium",
    withArrow: false,
    loading: false,
    disabled: false,
    fullWidth: false,
  },
  argTypes: {
    buttonVariant: { control: "select", options: VARIANTS },
    size: { control: "select", options: ["small", "medium", "large"] },
    loadingPosition: { control: "select", options: ["start", "center", "end"] },
  },
};

export default meta;

type Story = StoryObj<typeof ModernButton>;

export const Default: Story = {};

export const Variants: Story = {
  tags: ["visual"],
  render: () => (
    <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
      {VARIANTS.map((variant) => (
        <ModernButton key={variant} buttonVariant={variant}>
          {variant}
        </ModernButton>
      ))}
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
      <ModernButton size="small">Small</ModernButton>
      <ModernButton size="medium">Medium</ModernButton>
      <ModernButton size="large">Large</ModernButton>
    </div>
  ),
};

export const WithIcons: Story = {
  render: () => (
    <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
      <ModernButton startIcon={<PlusIcon size={18} />}>Add item</ModernButton>
      <ModernButton withArrow>Continue</ModernButton>
      <ModernButton size="small" startIcon={<PlusIcon size={16} />} withArrow>
        Small
      </ModernButton>
    </div>
  ),
};

export const Loading: Story = {
  render: () => (
    <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
      {VARIANTS.map((variant) => (
        <ModernButton key={variant} loading buttonVariant={variant}>
          {variant}
        </ModernButton>
      ))}
      <ModernButton loading loadingPosition="start" startIcon={<PlusIcon size={18} />}>
        Start
      </ModernButton>
      <ModernButton loading loadingPosition="end" withArrow>
        End
      </ModernButton>
    </div>
  ),
};

export const Disabled: Story = {
  render: () => (
    <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
      {VARIANTS.map((variant) => (
        <ModernButton key={variant} buttonVariant={variant} disabled>
          {variant}
        </ModernButton>
      ))}
    </div>
  ),
};

export const AsLink: Story = {
  render: () => (
    <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
      <ModernButton href="#example" withArrow>
        Internal link
      </ModernButton>
      <ModernButton href="https://example.com" target="_blank" buttonVariant="secondary">
        External link
      </ModernButton>
      <ModernButton href="#disabled" disabled buttonVariant="primary">
        Disabled link
      </ModernButton>
    </div>
  ),
};

export const FullWidth: Story = {
  render: () => (
    <div style={{ maxWidth: 320 }}>
      <ModernButton fullWidth withArrow>
        Full width button
      </ModernButton>
    </div>
  ),
};

export const CollapseLabel: Story = {
  render: () => (
    <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
      <ModernButton startIcon={<PlusIcon size={18} />} collapseLabel>
        Tạo mới
      </ModernButton>
      <ModernButton href="#tao-moi" startIcon={<PlusIcon size={18} />} collapseLabel>
        Liên kết tạo mới
      </ModernButton>
      <ModernButton
        startIcon={<PlusIcon size={18} />}
        collapseLabel
        loading
        buttonVariant="secondary"
      >
        Đang lưu
      </ModernButton>
      <ModernButton asChild startIcon={<PlusIcon size={18} />} collapseLabel buttonVariant="ghost">
        <a href="#as-child">Dạng asChild</a>
      </ModernButton>
    </div>
  ),
};

export const LongLabel: Story = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 12, maxWidth: 300 }}>
      <div>
        <ModernButton>
          Lưu tất cả thay đổi của khoá học và xuất bản cho học viên ngay bây giờ
        </ModernButton>
      </div>
      <ModernButton fullWidth>
        Lưu tất cả thay đổi của khoá học và xuất bản cho học viên ngay bây giờ
      </ModernButton>
    </div>
  ),
};

export const AsChild: Story = {
  render: () => (
    <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
      <ModernButton asChild buttonVariant="primary">
        <a href="#as-child-link">Slotted link</a>
      </ModernButton>
      <ModernButton asChild buttonVariant="secondary">
        <label>
          Upload file
          <input
            type="file"
            style={{
              position: "absolute",
              width: 1,
              height: 1,
              padding: 0,
              overflow: "hidden",
              clip: "rect(0, 0, 0, 0)",
              whiteSpace: "nowrap",
              border: 0,
            }}
          />
        </label>
      </ModernButton>
    </div>
  ),
};

function InteractiveCountDemo() {
  const [count, setCount] = useState(0);
  return (
    <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
      <ModernButton onClick={() => setCount((c) => c + 1)}>Kích hoạt</ModernButton>
      <ModernButton loading onClick={() => setCount((c) => c + 1)}>
        Đang tải
      </ModernButton>
      <ModernButton disabled onClick={() => setCount((c) => c + 1)}>
        Đã khoá
      </ModernButton>
      <output aria-live="polite">Số lần bấm: {count}</output>
    </div>
  );
}

export const InteractiveCount: Story = {
  render: () => <InteractiveCountDemo />,
};
