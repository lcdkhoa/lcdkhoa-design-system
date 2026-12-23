import type { Meta, StoryObj } from "@storybook/react-vite";
import BookIcon from "../icons/BookIcon";
import CheckCircleIcon from "../icons/CheckCircleIcon";
import ClockIcon from "../icons/ClockIcon";
import PlusIcon from "../icons/PlusIcon";
import { ModernAppPage } from "../components/ModernAppPage";
import { ModernButton } from "../components/ModernButton";
import { ModernGroupCard } from "../components/ModernGroupCard";
import { ModernMarginRow } from "../components/ModernMarginRow";
import { ModernPanel } from "../components/ModernPanel";
import { ModernStat, ModernStatStrip } from "../components/ModernStatStrip";
import { ModernStubCard } from "../components/ModernStubCard";
import { ModernText } from "../components/ModernText";

const meta: Meta = {
  title: "Patterns/Page layout",
};

export default meta;
type Story = StoryObj;

export const Overview: Story = {
  render: () => (
    <ModernAppPage
      variant="list"
      title="Lớp học kỳ I"
      count="12 lớp"
      description="Tổng quan tiến độ giảng dạy, bài tập sắp đến hạn và cấu hình hiển thị."
      actions={
        <>
          <ModernButton buttonVariant="secondary">Xuất báo cáo</ModernButton>
          <ModernButton startIcon={<PlusIcon size={18} />} collapseLabel>
            Tạo lớp mới
          </ModernButton>
        </>
      }
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <ModernStatStrip>
          <ModernStat icon={<BookIcon />} value="12" label="Khoá học" tone="primary" />
          <ModernStat icon={<ClockIcon />} value="85%" label="Tiến độ" tone="warning" />
          <ModernStat icon={<CheckCircleIcon />} value="48" label="Bài hoàn thành" tone="success" />
        </ModernStatStrip>

        <ModernPanel
          title="Lịch nộp bài"
          count="2 mục"
          description="Theo dõi các bài tập cần chấm trong tuần."
          bodyPadding={false}
        >
          <ModernMarginRow margin="23/12" action={<ModernButton size="small">Chấm</ModernButton>}>
            Bài kiểm tra Đại số chương 1
          </ModernMarginRow>
          <ModernMarginRow margin="Trễ" tone="warning">
            Phiếu đọc hiểu Ngữ văn tuần 4
          </ModernMarginRow>
        </ModernPanel>

        <ModernGroupCard label="Cấu hình lớp">
          <ModernText variant="body2" tone="secondary">
            Hiển thị nhận xét ngắn ngay dưới mỗi bài nộp để học sinh dễ theo dõi.
          </ModernText>
        </ModernGroupCard>

        <ModernStubCard
          tone="foil"
          foilTone="primary"
          aria-label="Gói học hiện tại"
          stub={
            <ModernText variant="subtitle2" as="div">
              Đang hoạt động
            </ModernText>
          }
        >
          <ModernText variant="h5" as="div" tone="primary">
            Gói Nhà Nhỏ
          </ModernText>
          <ModernText variant="body2" tone="secondary">
            Bao gồm toàn bộ kho bài giảng và theo dõi tiến độ lớp học.
          </ModernText>
        </ModernStubCard>
      </div>
    </ModernAppPage>
  ),
};
