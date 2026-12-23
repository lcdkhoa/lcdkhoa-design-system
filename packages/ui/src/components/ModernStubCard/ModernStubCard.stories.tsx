import type { Meta, StoryObj } from "@storybook/react-vite";
import { ModernUIProvider } from "../../provider/ModernUIProvider";
import { ModernAlert } from "../ModernAlert";
import { ModernButton } from "../ModernButton";
import { ModernCopyButton } from "../ModernCopyButton";
import { ModernFilter } from "../ModernFilter";
import { ModernPagination } from "../ModernPagination";
import { ModernTable } from "../ModernTable";
import { ModernTabs } from "../ModernTabs";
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
  tags: ["visual"],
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
      <ModernStubCard
        tone="foil"
        foilTone="primary"
        stubWidth={480}
        aria-label="Thẻ foil primary với các component dữ liệu"
        stub={
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <ModernFilter
              config={[
                {
                  name: "subject",
                  label: "Môn học",
                  type: "single",
                  options: [{ value: "math", label: "Toán" }],
                },
              ]}
              value={{}}
              onApply={() => {}}
            />
            <ModernTabs
              aria-label="Chế độ xem"
              value="a"
              onChange={() => {}}
              items={[
                { value: "a", label: "Đang chọn" },
                { value: "b", label: "Khác" },
                { value: "c", label: "Khoá", disabled: true },
              ]}
            />
            <ModernUIProvider messages={{ pagination: { label: "Phân trang foil primary" } }}>
              <ModernPagination
                page={1}
                pageSize={10}
                total={30}
                pageSizeOptions={[10, 20]}
                onPageChange={() => {}}
              />
            </ModernUIProvider>
            <ModernTable
              aria-label="Bảng có khung trên foil primary"
              rowKey="id"
              data={[
                { id: "1", name: "Nguyễn An", role: "Học viên" },
                { id: "2", name: "Trần Bình", role: "Trợ giảng" },
              ]}
              columns={[
                { key: "name", title: "Tên" },
                { key: "role", title: "Vai trò" },
              ]}
            />
          </div>
        }
      >
        Nội dung chính trên nền thẻ thường; bộ lọc, tab, phân trang và bảng có khung nằm trên nền
        foil primary.
      </ModernStubCard>
      <ModernStubCard
        tone="foil"
        foilTone="warning"
        stubWidth={480}
        aria-label="Thẻ foil warning với các component dữ liệu"
        stub={
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <ModernFilter
              config={[
                {
                  name: "subject",
                  label: "Môn học",
                  type: "single",
                  options: [{ value: "math", label: "Toán" }],
                },
              ]}
              value={{}}
              onApply={() => {}}
            />
            <ModernTabs
              aria-label="Chế độ xem cảnh báo"
              value="a"
              onChange={() => {}}
              items={[
                { value: "a", label: "Đang chọn" },
                { value: "b", label: "Khác" },
                { value: "c", label: "Khoá", disabled: true },
              ]}
            />
            <ModernUIProvider messages={{ pagination: { label: "Phân trang foil warning" } }}>
              <ModernPagination
                page={1}
                pageSize={10}
                total={30}
                pageSizeOptions={[10, 20]}
                onPageChange={() => {}}
              />
            </ModernUIProvider>
            <ModernTable
              aria-label="Bảng có khung trên foil warning"
              rowKey="id"
              data={[
                { id: "1", name: "Nguyễn An", role: "Học viên" },
                { id: "2", name: "Trần Bình", role: "Trợ giảng" },
              ]}
              columns={[
                { key: "name", title: "Tên" },
                { key: "role", title: "Vai trò" },
              ]}
            />
          </div>
        }
      >
        Nội dung chính trên nền thẻ thường; bộ lọc, tab, phân trang và bảng có khung nằm trên nền
        foil warning.
      </ModernStubCard>
    </div>
  ),
};
