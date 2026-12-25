import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import InfoIcon from "../../icons/InfoIcon";
import SearchIcon from "../../icons/SearchIcon";
import { ModernChip } from "../ModernChip";
import { ModernField } from "../ModernField";
import { ModernStubCard } from "../ModernStubCard";
import { ModernToggleGroup } from "./index";

const meta: Meta<typeof ModernToggleGroup> = {
  title: "UI/ModernToggleGroup",
  component: ModernToggleGroup,
  parameters: {
    layout: "padded",
  },
};

export default meta;
type Story = StoryObj<typeof ModernToggleGroup>;

const VIEW_OPTIONS = [
  { value: "day", label: "Ngày" },
  { value: "week", label: "Tuần" },
  { value: "month", label: "Tháng" },
];

const ICON_OPTIONS = [
  { value: "list", label: "Danh sách", icon: <SearchIcon size={16} /> },
  { value: "info", label: "Chi tiết", icon: <InfoIcon size={16} /> },
];

function ControlledSingle() {
  const [value, setValue] = useState("week");
  return (
    <ModernToggleGroup
      aria-label="Cỡ vừa"
      options={VIEW_OPTIONS}
      value={value}
      onChange={setValue}
    />
  );
}

function ControlledMultiple() {
  const [values, setValues] = useState(["day", "month"]);
  return (
    <ModernToggleGroup
      multiple
      aria-label="Chọn nhiều"
      options={VIEW_OPTIONS}
      value={values}
      onChange={setValues}
    />
  );
}

export const Default: Story = {
  tags: ["visual"],
  render: () => (
    <div style={{ display: "grid", gap: 16, maxWidth: 520 }}>
      <ControlledSingle />
      <ModernToggleGroup
        aria-label="Cỡ nhỏ"
        size="small"
        options={VIEW_OPTIONS}
        defaultValue="day"
      />
      <ModernToggleGroup aria-label="Có biểu tượng" options={ICON_OPTIONS} defaultValue="list" />
      <ModernToggleGroup
        aria-label="Độ rộng đều"
        fullWidth
        options={VIEW_OPTIONS}
        defaultValue="month"
      />
      <ControlledMultiple />
      <ModernToggleGroup
        aria-label="Có mục khoá"
        options={[
          { value: "a", label: "Mở" },
          { value: "b", label: "Khoá", disabled: true },
          { value: "c", label: "Đã chọn", disabled: true },
        ]}
        defaultValue="c"
      />
      <ModernToggleGroup
        aria-label="Nhóm khoá"
        disabled
        options={VIEW_OPTIONS}
        defaultValue="week"
      />
      <ModernField label="Chế độ hiển thị" helperText="Đặt trong ModernField.">
        <ModernToggleGroup options={VIEW_OPTIONS} defaultValue="day" />
      </ModernField>
      <ModernToggleGroup
        aria-label="Có ModernChip trong nhãn"
        options={[
          {
            value: "new",
            label: (
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                Mới <ModernChip label="Beta" size="small" tone="info" />
              </span>
            ),
          },
          { value: "classic", label: "Cơ bản" },
        ]}
        defaultValue="new"
      />
      <ModernStubCard
        tone="foil"
        foilTone="primary"
        stub={
          <ModernToggleGroup
            aria-label="Trên nền foil"
            options={[
              { value: "a", label: "Một" },
              { value: "b", label: "Hai" },
            ]}
            defaultValue="a"
          />
        }
      >
        <p style={{ margin: 0 }}>Nội dung chính cạnh foil có ModernToggleGroup.</p>
      </ModernStubCard>
    </div>
  ),
};

export const NarrowWrap: Story = {
  render: () => {
    const options = [
      { value: "1", label: "Nhanh" },
      { value: "2", label: "Gọn" },
      { value: "3", label: "Thoải mái" },
      { value: "4", label: "Chi tiết" },
      { value: "5", label: "Tất cả" },
    ];
    return (
      <div style={{ display: "grid", gap: 20 }}>
        <div style={{ width: 200 }}>
          <ModernToggleGroup
            aria-label="Không fullWidth 200px"
            options={options}
            defaultValue="3"
          />
        </div>
        <div style={{ width: 200 }}>
          <ModernToggleGroup
            aria-label="Có fullWidth 200px"
            fullWidth
            options={options}
            defaultValue="3"
          />
        </div>
        <div style={{ width: 200 }}>
          <ModernToggleGroup
            aria-label="Từ dài không khoảng trắng"
            options={[
              {
                value: "long",
                label: "MotChuoiRatDaiKhongCoKhoangTrangDeKiemTraKhongTranNgang",
              },
            ]}
            defaultValue="long"
          />
        </div>
      </div>
    );
  },
};

export const ScrolledPage: Story = {
  render: () => (
    <div style={{ height: 1800, paddingTop: 700 }}>
      <ModernToggleGroup
        aria-label="Chế độ cuộn"
        options={[
          { value: "a", label: "Một" },
          { value: "b", label: "Hai" },
          { value: "c", label: "Ba" },
        ]}
        defaultValue="a"
      />
    </div>
  ),
};
