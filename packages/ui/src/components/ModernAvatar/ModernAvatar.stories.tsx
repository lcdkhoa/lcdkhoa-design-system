import type { Meta, StoryObj } from "@storybook/react-vite";
import SparkleIcon from "../../icons/SparkleIcon";
import { ModernAvatar } from "./index";

const SAMPLE_SVG_DATA_URI = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" fill="#2e7d32"/><circle cx="40" cy="30" r="14" fill="#fff3e0"/><path d="M16 74c4-16 14-24 24-24s20 8 24 24" fill="#fff3e0"/></svg>',
)}`;

const meta: Meta<typeof ModernAvatar> = {
  title: "Display/ModernAvatar",
  component: ModernAvatar,
  parameters: {
    layout: "padded",
  },
};

export default meta;
type Story = StoryObj<typeof ModernAvatar>;

export const Default: Story = {
  tags: ["visual"],
  render: () => (
    <div style={{ display: "grid", gap: 16 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <ModernAvatar name="Nguyễn An" src={SAMPLE_SVG_DATA_URI} size={20} alt="Ảnh của An" />
        <ModernAvatar name="Nguyễn An" src={SAMPLE_SVG_DATA_URI} size={40} alt="Ảnh của An" />
        <ModernAvatar name="Nguyễn An" src={SAMPLE_SVG_DATA_URI} size={96} alt="Ảnh của An" />
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <ModernAvatar name="ánh" size={20} />
        <ModernAvatar name="đức" size={40} />
        <ModernAvatar name="Lan Anh" size={96} />
        <ModernAvatar name="" size={40} />
        <ModernAvatar name="Ngôi sao" size={40}>
          <SparkleIcon size={24} />
        </ModernAvatar>
        <ModernAvatar name="Lỗi ảnh" src="data:image/png;base64,broken" size={40} />
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <ModernAvatar name="Nguyễn An" src={SAMPLE_SVG_DATA_URI} size={40} shape="rounded" />
        <ModernAvatar name="đức" size={40} shape="rounded" />
        <ModernAvatar name="Lan Anh" size={20} shape="rounded" />
        <ModernAvatar name="Lan Anh" size={96} shape="rounded" />
      </div>
    </div>
  ),
};
