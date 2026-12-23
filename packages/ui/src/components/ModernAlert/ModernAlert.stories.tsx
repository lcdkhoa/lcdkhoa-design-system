import type { Meta, StoryObj } from "@storybook/react-vite";
import { ModernAlert, type ModernAlertSeverity } from "./index";

const SEVERITIES: ModernAlertSeverity[] = ["success", "error", "warning", "info"];

const meta: Meta<typeof ModernAlert> = {
  title: "Feedback/ModernAlert",
  component: ModernAlert,
  args: {
    severity: "info",
    children: "Your changes will appear to learners once you publish.",
    hideIcon: false,
  },
  argTypes: {
    severity: { control: "select", options: SEVERITIES },
  },
};

export default meta;

type Story = StoryObj<typeof ModernAlert>;

export const Default: Story = {};

export const Severities: Story = {
  tags: ["visual"],
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {SEVERITIES.map((severity) => (
        <ModernAlert key={severity} severity={severity}>
          {severity}: concise inline status message for users.
        </ModernAlert>
      ))}
    </div>
  ),
};

export const ClosableAndWithoutIcon: Story = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <ModernAlert severity="info" onClose={() => undefined}>
        Closable alert banner with close button.
      </ModernAlert>
      <ModernAlert severity="warning" hideIcon>
        Alert without leading icon.
      </ModernAlert>
    </div>
  ),
};

export const LongWordWrap: Story = {
  render: () => (
    <div style={{ maxWidth: 320 }}>
      <ModernAlert severity="error" onClose={() => undefined}>
        {"https://example.com/very/long/unbroken/token/".repeat(2)}
      </ModernAlert>
    </div>
  ),
};
