import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState, type CSSProperties } from "react";
import { ModernButton } from "../ModernButton";
import { ModernField } from "../ModernField";
import { ModernStubCard } from "../ModernStubCard";
import { ModernSlider } from "./index";

const meta: Meta<typeof ModernSlider> = {
  title: "UI/ModernSlider",
  component: ModernSlider,
  parameters: {
    layout: "padded",
  },
};

export default meta;
type Story = StoryObj<typeof ModernSlider>;

export const Default: Story = {
  tags: ["visual"],
  render: () => (
    <div style={{ display: "grid", gap: 28, maxWidth: 420 }}>
      <ModernField label="Cỡ vừa">
        <ModernSlider aria-label="Cỡ vừa" defaultValue={50} />
      </ModernField>
      <ModernField label="Cỡ nhỏ">
        <ModernSlider aria-label="Cỡ nhỏ" size="small" defaultValue={35} />
      </ModernField>
      <ModernField label="Có vạch (step 10)">
        <ModernSlider
          aria-label="Có vạch (step 10)"
          min={0}
          max={100}
          step={10}
          marks
          defaultValue={40}
        />
      </ModernField>
      <ModernField label="Có số giá trị">
        <ModernSlider
          aria-label="Có số giá trị"
          defaultValue={50}
          showValue
          formatValue={(v) => `${v}%`}
        />
      </ModernField>
      <ModernField label="Đã khoá">
        <ModernSlider aria-label="Đã khoá" defaultValue={60} disabled />
      </ModernField>
      <ModernField label="Đổi màu bằng token">
        <ModernSlider
          aria-label="Đổi màu bằng token"
          defaultValue={70}
          style={{ "--lh-tone-primary-fill": "var(--lh-tone-success-fill)" } as CSSProperties}
        />
      </ModernField>
      <ModernStubCard
        tone="foil"
        foilTone="primary"
        stub={
          <div style={{ display: "grid", gap: 12 }}>
            <ModernSlider
              aria-label="Âm lượng trên foil"
              min={0}
              max={100}
              step={20}
              marks
              defaultValue={60}
            />
            <ModernSlider aria-label="Thanh trượt khoá trên foil" defaultValue={45} disabled />
          </div>
        }
      >
        <p style={{ margin: 0 }}>Thanh trượt trên nền foil.</p>
      </ModernStubCard>
      <form style={{ display: "grid", gap: 12 }}>
        <ModernField label="Trong form có reset">
          <ModernSlider aria-label="Trong form có reset" name="level" defaultValue={25} showValue />
        </ModernField>
        <div>
          <ModernButton type="reset" buttonVariant="secondary" size="small">
            Đặt lại
          </ModernButton>
        </div>
      </form>
    </div>
  ),
};

function EventCounterDemo() {
  const [changes, setChanges] = useState(0);
  const [commits, setCommits] = useState<number[]>([]);
  return (
    <div style={{ display: "grid", gap: 12, maxWidth: 420 }}>
      <ModernField label="Đếm sự kiện">
        <ModernSlider
          aria-label="Đếm sự kiện"
          defaultValue={50}
          min={0}
          max={100}
          step={1}
          onChange={() => setChanges((c) => c + 1)}
          onCommit={(v) => setCommits((prev) => [...prev, v])}
        />
      </ModernField>
      <div style={{ fontSize: "var(--lh-type-body2-size)" }}>
        onChange: <output data-testid="slider-changes">{changes}</output>
      </div>
      <div style={{ fontSize: "var(--lh-type-body2-size)" }}>
        onCommit: <output data-testid="slider-commits">{commits.join(",")}</output>
      </div>
    </div>
  );
}

export const EventCounter: Story = {
  render: () => <EventCounterDemo />,
};

function CommitOnlyParentDemo() {
  const [committed, setCommitted] = useState(25);
  const [changes, setChanges] = useState(0);
  return (
    <div style={{ display: "grid", gap: 12, maxWidth: 420 }}>
      <ModernField label="Chỉ cập nhật khi thả">
        <ModernSlider
          aria-label="Chỉ cập nhật khi thả"
          value={committed}
          onChange={() => setChanges((c) => c + 1)}
          onCommit={(v) => setCommitted(v)}
        />
      </ModernField>
      <div>
        changes: <output data-testid="commit-only-changes">{changes}</output>, committed:{" "}
        <output data-testid="commit-only-value">{committed}</output>
      </div>
    </div>
  );
}

export const CommitOnlyParent: Story = {
  render: () => <CommitOnlyParentDemo />,
};

function StepRoundingDemo() {
  const [lastCommit, setLastCommit] = useState<number | null>(null);
  return (
    <div style={{ display: "grid", gap: 24, maxWidth: 420 }}>
      <ModernField label="Bước 10 không min">
        <ModernSlider
          aria-label="Bước 10 không min"
          step={10}
          defaultValue={25}
          showValue
          formatValue={(v) => `${v}%`}
          onCommit={(v) => setLastCommit(v)}
        />
      </ModernField>
      <output data-testid="step-last-commit">{lastCommit ?? ""}</output>
      <ModernField label="Max lệch bước">
        <ModernSlider
          aria-label="Max lệch bước"
          min={0}
          max={10}
          step={4}
          value={10}
          showValue
          onChange={() => {}}
        />
      </ModernField>
      <ModernField label="Mặc định max 5">
        <ModernSlider aria-label="Mặc định max 5" max={5} showValue />
      </ModernField>
      <ModernField label="Mặc định step 15">
        <ModernSlider aria-label="Mặc định step 15" step={15} showValue />
      </ModernField>
    </div>
  );
}

export const StepRounding: Story = {
  render: () => <StepRoundingDemo />,
};

export const OverflowCheck: Story = {
  render: () => (
    <div style={{ width: "100%", paddingInline: 8, boxSizing: "border-box" }}>
      <ModernField label="Giá trị lớn">
        <ModernSlider
          aria-label="Giá trị lớn"
          min={0}
          max={12000000}
          defaultValue={12000000}
          showValue
          formatValue={(v) => `${v.toLocaleString("vi-VN")} ₫`}
        />
      </ModernField>
    </div>
  ),
};
