import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import type { ModernFilterGroup, ModernFilterValues } from "./filterValues";
import { ModernFilter } from "./index";

const FILTER_CONFIG: ModernFilterGroup[] = [
  {
    name: "subject",
    label: "Môn học",
    type: "multiselect",
    searchable: true,
    options: [
      { value: "algebra", label: "Đại số", searchText: "toan dai so" },
      { value: "geometry", label: "Hình học", searchText: "toan hinh hoc" },
      { value: "physics", label: "Vật lý", searchText: "co dien nhiet" },
      { value: "literature", label: "Ngữ văn", searchText: "van hoc" },
    ],
  },
  {
    name: "status",
    label: "Trạng thái",
    type: "single",
    options: [
      { value: "active", label: "Đang mở" },
      { value: "draft", label: "Bản nháp" },
      { value: "archived", label: "Đã lưu trữ" },
    ],
  },
  {
    name: "updatedAt",
    label: "Cập nhật gần đây",
    type: "dateRange",
  },
];

const meta: Meta<typeof ModernFilter> = {
  title: "Components/ModernFilter",
  component: ModernFilter,
  parameters: { layout: "padded" },
};

export default meta;
type Story = StoryObj<typeof ModernFilter>;

function DefaultFilter() {
  const [value, setValue] = useState<ModernFilterValues>({});
  return <ModernFilter config={FILTER_CONFIG} value={value} onApply={setValue} />;
}

export const Default: Story = {
  render: () => <DefaultFilter />,
};

function PreAppliedFilter() {
  const [value, setValue] = useState<ModernFilterValues>({
    subject: ["algebra"],
    updatedAt: ["7days"],
  });
  return <ModernFilter config={FILTER_CONFIG} value={value} onApply={setValue} />;
}

export const WithActiveFilters: Story = {
  tags: ["visual"],
  render: () => <PreAppliedFilter />,
};

function LongLabelsFilter() {
  const [value, setValue] = useState<ModernFilterValues>({
    group: ["long-1"],
  });
  const config: ModernFilterGroup[] = [
    {
      name: "group",
      label: "NhomNhanRatDaiKhongCoKhoangTrangDeKiemTraXuongDongTrongTieuDePopupLoc",
      type: "multiselect",
      options: [
        {
          value: "long-1",
          label: "Chuyên đề ôn thi học sinh giỏi môn Toán và Vật lý cấp thành phố năm học 2026",
        },
        {
          value: "long-2",
          label: "KhongCoKhoangTrangDeKiemTraXuongDongVaCatChuTrongKhungPopupLoc",
        },
      ],
    },
  ];
  return <ModernFilter config={config} value={value} onApply={setValue} />;
}

export const LongLabels: Story = {
  render: () => <LongLabelsFilter />,
};
