import type { Meta, StoryObj } from "@storybook/react-vite";
import { ModernAlert } from "../ModernAlert";
import { ModernButton } from "../ModernButton";
import { ModernCopyButton } from "../ModernCopyButton";
import { ModernStubCard } from "./index";

const meta: Meta<typeof ModernStubCard> = {
  title: "Layout/ModernStubCard",
  component: ModernStubCard,
  args: {
    tone: "foil",
    foilTone: "primary",
    stubWidth: 280,
    "aria-label": "Thẻ thông tin gói học",
    children: "Phần nội dung chính của thẻ cuống xé.",
    stub: "199.000đ / tháng",
  },
};

export default meta;
type Story = StoryObj<typeof ModernStubCard>;

export const FoilPrimary: Story = {};

export const FoilWarning: Story = {
  args: {
    tone: "foil",
    foilTone: "warning",
    stub: "Gói nâng cao",
  },
};

export const Plain: Story = {
  args: {
    tone: "plain",
    stub: "Đã kích hoạt",
  },
};

export const CustomWidth: Story = {
  args: {
    stubWidth: 200,
    children: "NoidungdaikhongcokhoangtrangratdaidekiemtraxuongdongtrongStubCard",
    stub: "Cuongxekhongcokhoangtrangratdai",
  },
};

export const FoilButtons: Story = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <ModernStubCard
        tone="foil"
        foilTone="primary"
        aria-label="Thẻ foil primary với các nút"
        stub={
          <>
            <ModernButton buttonVariant="primary" size="small">
              Chính
            </ModernButton>
            <ModernButton buttonVariant="secondary" size="small">
              Phụ
            </ModernButton>
            <ModernButton buttonVariant="ghost" size="small">
              Mờ
            </ModernButton>
          </>
        }
      >
        Nền foil primary với nút secondary, ghost và vòng focus theo màu chữ trên foil.
      </ModernStubCard>
      <ModernStubCard
        tone="foil"
        foilTone="warning"
        aria-label="Thẻ foil warning với các nút"
        stub={
          <>
            <ModernButton buttonVariant="primary" size="small">
              Chính
            </ModernButton>
            <ModernButton buttonVariant="secondary" size="small">
              Phụ
            </ModernButton>
            <ModernButton buttonVariant="ghost" size="small">
              Mờ
            </ModernButton>
          </>
        }
      >
        Nền foil warning với nút secondary, ghost và vòng focus theo màu chữ trên foil.
      </ModernStubCard>
    </div>
  ),
};

export const FoilWithAlertCopyAndDisabled: Story = {
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <ModernStubCard
        tone="foil"
        foilTone="primary"
        aria-label="Thẻ foil với cảnh báo và nút sao chép"
        stub={
          <>
            <ModernAlert severity="warning">
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                <span>Gói sắp hết hạn trong 3 ngày.</span>
                <ModernButton buttonVariant="secondary" size="small">
                  Gia hạn
                </ModernButton>
              </div>
            </ModernAlert>
            <ModernCopyButton value="MA-KICH-HOAT-2026" label="Sao chép mã" />
            <ModernButton buttonVariant="secondary" size="small" disabled>
              Đã khoá
            </ModernButton>
          </>
        }
      >
        Kiểm tra độ tương phản của cảnh báo, nút sao chép và nút secondary bị khoá trên nền foil.
      </ModernStubCard>
    </div>
  ),
};
