import type { Meta, StoryObj } from "@storybook/react-vite";
import { ModernText, type ModernTextVariant } from "./index";

const ALL_VARIANTS: ModernTextVariant[] = [
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "subtitle1",
  "subtitle2",
  "body1",
  "body2",
  "body3",
  "button",
  "overline",
  "caption",
  "caption1",
  "caption2",
  "caption3",
];

const meta: Meta<typeof ModernText> = {
  title: "Layout/ModernText",
  component: ModernText,
  args: {
    variant: "body1",
    tone: "inherit",
    noWrap: false,
    children: "Dòng một\nDòng hai có dấu tiếng Việt",
  },
};

export default meta;
type Story = StoryObj<typeof ModernText>;

export const Default: Story = {};

export const Scale: Story = {
  tags: ["visual"],
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {ALL_VARIANTS.map((variant) => (
        <ModernText key={variant} variant={variant} tone="primary">
          {variant} — Học tiếng Việt rõ ràng mỗi ngày
        </ModernText>
      ))}
    </div>
  ),
};

export const TonesAndWrap: Story = {
  parameters: {
    // WCAG 2.1 SC 1.4.3 exempts disabled/inactive UI text; tone="disabled" is intentionally muted.
    a11y: {
      config: {
        rules: [
          {
            id: "color-contrast",
            selector: "*:not(.lcd-ModernText-disabled)",
          },
        ],
      },
    },
  },
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 8, maxWidth: 260 }}>
      <ModernText tone="primary">Màu chữ chính</ModernText>
      <ModernText tone="secondary">Màu chữ phụ</ModernText>
      <ModernText tone="disabled">Màu chữ bị khoá</ModernText>
      <ModernText variant="caption" tone="secondary" noWrap>
        Đoạn chú thích rất dài sẽ được cắt bằng dấu ba chấm trên một dòng
      </ModernText>
      <ModernText variant="body2" as="div" tone="primary">
        {"Dòng thứ nhất\nDòng thứ hai giữ nguyên xuống dòng"}
      </ModernText>
    </div>
  ),
};
