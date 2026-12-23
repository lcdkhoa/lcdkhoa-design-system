import type { Meta, StoryObj } from "@storybook/react-vite";
import BookIcon from "../../icons/BookIcon";
import CheckCircleIcon from "../../icons/CheckCircleIcon";
import ClockIcon from "../../icons/ClockIcon";
import { ModernStat, ModernStatStrip } from "./index";

const meta: Meta<typeof ModernStatStrip> = {
  title: "Layout/ModernStatStrip",
  component: ModernStatStrip,
};

export default meta;
type Story = StoryObj<typeof ModernStatStrip>;

export const Default: Story = {
  render: () => (
    <ModernStatStrip>
      <ModernStat icon={<BookIcon />} value="12" label="Khoá học" tone="primary" />
      <ModernStat icon={<ClockIcon />} value="85%" label="Tiến độ" tone="warning" />
      <ModernStat icon={<CheckCircleIcon />} value="48" label="Bài hoàn thành" tone="success" />
    </ModernStatStrip>
  ),
};

export const AllTones: Story = {
  tags: ["visual"],
  render: () => (
    <ModernStatStrip>
      <ModernStat icon={<BookIcon />} value="1" label="Primary" tone="primary" />
      <ModernStat icon={<BookIcon />} value="2" label="Accent" tone="accent" />
      <ModernStat icon={<BookIcon />} value="3" label="Success" tone="success" />
      <ModernStat icon={<BookIcon />} value="4" label="Warning" tone="warning" />
      <ModernStat icon={<BookIcon />} value="5" label="Error" tone="error" />
      <ModernStat icon={<BookIcon />} value="6" label="Info" tone="info" />
    </ModernStatStrip>
  ),
};

export const LongText: Story = {
  render: () => (
    <ModernStatStrip>
      <ModernStat
        icon={<BookIcon />}
        value="123456789012345678901234567890"
        label="Nhandaikhoangtrongkhongcodaucachdekiemtraxuongdong"
        tone="primary"
      />
    </ModernStatStrip>
  ),
};
