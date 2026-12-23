import type { Meta, StoryObj } from "@storybook/react-vite";
import PlusIcon from "../../icons/PlusIcon";
import { ModernButton } from "../ModernButton";
import { ModernAppPage } from "./index";

const meta: Meta<typeof ModernAppPage> = {
  title: "Layout/ModernAppPage",
  component: ModernAppPage,
  args: {
    variant: "list",
    title: "Học sinh",
    count: 3,
    description: "Danh sách học sinh trong lớp học.",
    actions: (
      <ModernButton startIcon={<PlusIcon size={18} />} collapseLabel>
        Thêm học sinh
      </ModernButton>
    ),
    toolbar: <span>Thanh công cụ lọc</span>,
    children: "Nội dung trang.",
  },
};

export default meta;
type Story = StoryObj<typeof ModernAppPage>;

export const List: Story = {
  tags: ["visual"],
};

export const Form: Story = {
  args: {
    variant: "form",
    title: "Chỉnh sửa hồ sơ",
    description: "Cập nhật thông tin cơ bản.",
    toolbar: undefined,
    children: "Biểu mẫu giới hạn 720px.",
  },
};

export const Workbench: Story = {
  args: {
    variant: "workbench",
    toolbar: <div>Thanh công cụ workbench</div>,
    children: <div>Vùng làm việc chiếm hết chiều cao còn lại.</div>,
  },
};
