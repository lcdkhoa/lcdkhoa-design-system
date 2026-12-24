import type { Meta, StoryObj } from "@storybook/react-vite";
import { ModernStubCard } from "../ModernStubCard";
import { ModernProgressBar } from "../ModernProgressBar";
import { ModernSpinner } from "./index";

const meta: Meta<typeof ModernSpinner> = {
  title: "Feedback/ModernSpinner",
  component: ModernSpinner,
  parameters: {
    layout: "padded",
  },
};

export default meta;
type Story = StoryObj<typeof ModernSpinner>;

export const Default: Story = {
  tags: ["visual"],
  render: () => (
    <div style={{ display: "grid", gap: 20 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
        <ModernSpinner size={16} />
        <ModernSpinner size={24} />
        <ModernSpinner size={36} />
        <ModernSpinner size={48} />
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          color: "var(--lh-tone-error-text)",
        }}
      >
        <ModernSpinner size={20} tone="inherit" decorative />
        <span style={{ fontSize: "var(--lh-type-body2-size)" }}>Đang đồng bộ dữ liệu…</span>
      </div>
    </div>
  ),
};

export const OnFoil: Story = {
  render: () => (
    <ModernStubCard
      tone="foil"
      stub={
        <div style={{ display: "grid", gap: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <ModernSpinner size={24} />
            <span style={{ fontSize: "var(--lh-type-body2-size)" }}>Đang tải bài học</span>
          </div>
          <ModernProgressBar value={65} />
        </div>
      }
    >
      <div style={{ fontSize: "var(--lh-type-body2-size)" }}>
        Vòng quay và thanh tiến độ nằm trên nền foil của thẻ.
      </div>
    </ModernStubCard>
  ),
};
