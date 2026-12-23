import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import PlusIcon from "../../icons/PlusIcon";
import TrashIcon from "../../icons/TrashIcon";
import XIcon from "../../icons/XIcon";
import { ModernIconButton } from "./index";

const meta: Meta<typeof ModernIconButton> = {
  title: "Actions/ModernIconButton",
  component: ModernIconButton,
  args: {
    label: "Close",
    size: "medium",
    tone: "neutral",
    loading: false,
    disabled: false,
    children: <XIcon size={20} />,
  },
  argTypes: {
    size: { control: "select", options: ["small", "medium", "large"] },
    tone: { control: "select", options: ["neutral", "primary", "error", "inherit"] },
  },
};

export default meta;

type Story = StoryObj<typeof ModernIconButton>;

export const Default: Story = {};

export const TonesAndSizes: Story = {
  tags: ["visual"],
  render: () => (
    <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
      <ModernIconButton label="Close small" size="small" tone="neutral">
        <XIcon size={16} />
      </ModernIconButton>
      <ModernIconButton label="Add medium" size="medium" tone="primary">
        <PlusIcon size={20} />
      </ModernIconButton>
      <ModernIconButton label="Delete large" size="large" tone="error">
        <TrashIcon size={22} />
      </ModernIconButton>
      <span style={{ color: "var(--lh-tone-accent-fill)" }}>
        <ModernIconButton label="Inherit tone" tone="inherit">
          <PlusIcon size={20} />
        </ModernIconButton>
      </span>
    </div>
  ),
};

export const States: Story = {
  render: () => (
    <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
      <ModernIconButton label="Loading neutral" loading>
        <PlusIcon size={20} />
      </ModernIconButton>
      <ModernIconButton label="Loading primary" tone="primary" loading>
        <PlusIcon size={20} />
      </ModernIconButton>
      <ModernIconButton label="Disabled" disabled>
        <TrashIcon size={20} />
      </ModernIconButton>
      <ModernIconButton label="As link" href="#icon-link" tone="primary">
        <PlusIcon size={20} />
      </ModernIconButton>
      <ModernIconButton label="Disabled link" href="#disabled-icon-link" disabled>
        <TrashIcon size={20} />
      </ModernIconButton>
    </div>
  ),
};

export const AsChild: Story = {
  render: () => (
    <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
      <ModernIconButton label="Slotted link" asChild tone="primary">
        <a href="#icon-as-child">
          <PlusIcon size={20} />
        </a>
      </ModernIconButton>
    </div>
  ),
};

function InteractiveCountDemo() {
  const [count, setCount] = useState(0);
  return (
    <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
      <ModernIconButton label="Tăng bộ đếm" onClick={() => setCount((c) => c + 1)}>
        <PlusIcon size={20} />
      </ModernIconButton>
      <ModernIconButton label="Nút bị khoá" disabled onClick={() => setCount((c) => c + 1)}>
        <TrashIcon size={20} />
      </ModernIconButton>
      <output aria-live="polite">Số lần bấm: {count}</output>
    </div>
  );
}

export const InteractiveCount: Story = {
  render: () => <InteractiveCountDemo />,
};
