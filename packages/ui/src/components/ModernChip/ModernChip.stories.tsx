import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import CheckCircleIcon from "../../icons/CheckCircleIcon";
import { ModernChip, type ChipTone } from "./index";

const TONES: ChipTone[] = [
  "neutral",
  "success",
  "warning",
  "error",
  "info",
  "son",
  "ultra",
  "brand",
];

const meta: Meta<typeof ModernChip> = {
  title: "Display/ModernChip",
  component: ModernChip,
  args: {
    label: "Published",
    tone: "neutral",
    size: "small",
    selected: false,
    disabled: false,
  },
  argTypes: {
    tone: { control: "select", options: TONES },
    size: { control: "select", options: ["small", "medium"] },
  },
};

export default meta;

type Story = StoryObj<typeof ModernChip>;

export const Default: Story = {};

export const Tones: Story = {
  tags: ["visual"],
  render: () => (
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
      {TONES.map((tone) => (
        <ModernChip key={tone} tone={tone} label={tone} />
      ))}
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
      <ModernChip size="small" tone="info" label="Small chip" />
      <ModernChip size="medium" tone="info" label="Medium chip" />
    </div>
  ),
};

function InteractiveChipDemo() {
  const [selected, setSelected] = useState(false);
  const [clicks, setClicks] = useState(0);
  const [cdClicks, setCdClicks] = useState(0);
  const [cdDeletes, setCdDeletes] = useState(0);
  return (
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
      <ModernChip
        tone="neutral"
        label="Filter"
        selected={selected}
        onClick={() => {
          setSelected((v) => !v);
          setClicks((c) => c + 1);
        }}
      />
      <ModernChip tone="neutral" label="Selected" selected onClick={() => undefined} />
      <ModernChip
        tone="success"
        label="With icon"
        icon={<CheckCircleIcon size={15} />}
        onDelete={() => undefined}
      />
      <ModernChip
        tone="info"
        label="Click & delete"
        onClick={() => setCdClicks((c) => c + 1)}
        onDelete={() => setCdDeletes((d) => d + 1)}
      />
      <ModernChip
        tone="brand"
        label="Brand chip"
        onClick={() => undefined}
        onDelete={() => undefined}
      />
      <ModernChip
        tone="ultra"
        label="Ultra chip"
        onClick={() => undefined}
        onDelete={() => undefined}
      />
      <ModernChip
        tone="warning"
        label="Disabled"
        disabled
        onClick={() => setClicks((c) => c + 1)}
        onDelete={() => undefined}
      />
      <output aria-live="polite">Filter clicks: {clicks}</output>
      <output aria-live="polite" aria-label="Click & delete counts">
        Click &amp; delete: clicks={cdClicks}, deletes={cdDeletes}
      </output>
    </div>
  );
}

export const InteractiveAndDeletable: Story = {
  render: () => <InteractiveChipDemo />,
};

export const Truncation: Story = {
  render: () => (
    <div style={{ maxWidth: 180 }}>
      <ModernChip
        tone="brand"
        label="Very long chip label that should truncate cleanly"
        onDelete={() => undefined}
      />
    </div>
  ),
};

export const Links: Story = {
  render: () => (
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
      <ModernChip label="Plain link" href="#plain" />
      <ModernChip
        label="With icon"
        tone="success"
        icon={<CheckCircleIcon size={15} />}
        href="#icon"
      />
      <ModernChip label="New tab" tone="info" href="https://example.com" target="_blank" />
      <ModernChip label="Selected link" selected href="#selected" />
      <ModernChip label="Disabled link" tone="warning" disabled href="#disabled" />
    </div>
  ),
};
