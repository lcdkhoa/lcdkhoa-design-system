import type { Meta, StoryObj } from "@storybook/react-vite";
import { ModernLazyBoundary } from "./index";

function ThrowChunkError(): never {
  const err = new Error("Loading chunk 42 failed.");
  err.name = "ChunkLoadError";
  throw err;
}

const meta: Meta<typeof ModernLazyBoundary> = {
  title: "Feedback/ModernLazyBoundary",
  component: ModernLazyBoundary,
  args: {
    children: "Nội dung đã tải thành công.",
  },
};

export default meta;
type Story = StoryObj<typeof ModernLazyBoundary>;

export const Healthy: Story = {};

export const ChunkErrorFallback: Story = {
  tags: ["visual"],
  render: () => (
    <ModernLazyBoundary onReload={() => undefined}>
      <ThrowChunkError />
    </ModernLazyBoundary>
  ),
};
