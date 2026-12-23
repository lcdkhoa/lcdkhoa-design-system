import type { Meta, StoryObj } from "@storybook/react-vite";
import { ModernButton } from "../ModernButton";
import { ModernMarginRow } from "./index";

const meta: Meta<typeof ModernMarginRow> = {
  title: "Layout/ModernMarginRow",
  component: ModernMarginRow,
  args: {
    margin: "12/12",
    children: "Bài tập đọc hiểu tuần 4",
    tone: "default",
    as: "div",
  },
};

export default meta;
type Story = StoryObj<typeof ModernMarginRow>;

export const Default: Story = {
  render: () => (
    <div>
      <ModernMarginRow margin="12/12" action={<ModernButton size="small">Mở</ModernButton>}>
        Bài tập đọc hiểu tuần 4
      </ModernMarginRow>
      <ModernMarginRow margin="Trễ" tone="warning">
        Nộp lại bài luận ngắn
      </ModernMarginRow>
      <ModernMarginRow
        margin="Nhandaikhoangtrongkhongconghia"
        action={<ModernButton size="small">Xem</ModernButton>}
      >
        Noidungdaikhongcokhoangtrangratdaidekiemtraoverflowwrapanywhere
      </ModernMarginRow>
    </div>
  ),
};

export const AsList: Story = {
  tags: ["visual"],
  render: () => (
    <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
      <ModernMarginRow as="li" margin="Bước 1">
        Chuẩn bị tài liệu
      </ModernMarginRow>
      <ModernMarginRow as="li" margin="Bước 2">
        Thực hành trên lớp
      </ModernMarginRow>
    </ul>
  ),
};
