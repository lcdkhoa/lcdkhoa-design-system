import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { ModernButton } from "../ModernButton";
import { ModernTextField } from "../ModernTextField";
import { ModernDateTimePicker, type ModernDateRange } from "./index";

const FIXED_DATETIME = new Date(2026, 11, 9, 9, 30);
const FIXED_RANGE: [Date, Date] = [new Date(2026, 11, 1), new Date(2026, 11, 15)];

const meta: Meta<typeof ModernDateTimePicker> = {
  title: "UI/ModernDateTimePicker",
  component: ModernDateTimePicker,
  tags: ["autodocs"],
  args: {
    mode: "datetime",
    label: "Hạn nộp bài",
    defaultValue: FIXED_DATETIME,
    presets: false,
  },
};

export default meta;
type Story = StoryObj<typeof ModernDateTimePicker>;

export const Default: Story = {
  tags: ["visual"],
};

export const DateMode: Story = {
  args: {
    mode: "date",
    label: "Ngày khai giảng",
    defaultValue: FIXED_DATETIME,
  },
};

export const TimeMode: Story = {
  args: {
    mode: "time",
    label: "Giờ bắt đầu",
    defaultValue: FIXED_DATETIME,
  },
};

function RangeModeExample() {
  const [val, setVal] = useState<ModernDateRange>(FIXED_RANGE);
  return (
    <ModernDateTimePicker mode="range" label="Khoảng thời gian" value={val} onChange={setVal} />
  );
}

export const RangeMode: Story = {
  render: () => <RangeModeExample />,
};

export const States: Story = {
  render: () => (
    <div style={{ display: "grid", gap: "var(--lh-gap, 16px)", maxWidth: 340 }}>
      <ModernDateTimePicker mode="date" label="Trống" presets={false} fullWidth />
      <ModernDateTimePicker
        mode="datetime"
        label="Nhãn trên"
        labelPlacement="above"
        defaultValue={FIXED_DATETIME}
        presets={false}
        fullWidth
      />
      <ModernDateTimePicker
        mode="date"
        label="Cỡ nhỏ"
        size="small"
        defaultValue={FIXED_DATETIME}
        presets={false}
        fullWidth
      />
      <ModernDateTimePicker
        mode="date"
        label="Lỗi"
        error
        required
        helperText="Hạn nộp phải sau ngày mở khoá học."
        presets={false}
        fullWidth
      />
      <ModernDateTimePicker
        mode="date"
        label="Đã khoá"
        disabled
        defaultValue={FIXED_DATETIME}
        presets={false}
        fullWidth
      />
      <ModernDateTimePicker
        mode="date"
        label="Giới hạn ngày"
        defaultValue={new Date(2026, 11, 15)}
        minDateTime={new Date(2026, 11, 10)}
        maxDateTime={new Date(2026, 11, 20)}
        presets={false}
        fullWidth
      />
    </div>
  ),
};

export const WithPresets: Story = {
  render: () => (
    <div style={{ display: "grid", gap: "var(--lh-gap, 16px)", maxWidth: 340 }}>
      <ModernDateTimePicker mode="datetime" label="Có chọn nhanh mặc định" fullWidth />
      <ModernDateTimePicker
        mode="date"
        label="Khoảng lọc nhanh"
        fullWidth
        rangePresets={[
          { label: "Hôm nay", getRange: () => [FIXED_DATETIME, FIXED_DATETIME] },
          { label: "Tháng này", getRange: () => FIXED_RANGE },
        ]}
        onRangePreset={() => {}}
      />
    </div>
  ),
};

export const NextToTextField: Story = {
  render: () => (
    <div style={{ display: "grid", gap: "var(--lh-gap, 16px)", maxWidth: 520 }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <ModernTextField label="Tiêu đề" defaultValue="Bài 1" fullWidth />
        <ModernDateTimePicker
          mode="date"
          label="Ngày mở"
          defaultValue={FIXED_DATETIME}
          presets={false}
          fullWidth
        />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <ModernTextField label="Từ khoá" size="small" defaultValue="Toán" fullWidth />
        <ModernDateTimePicker
          mode="time"
          size="small"
          label="Giờ học"
          defaultValue={FIXED_DATETIME}
          fullWidth
        />
      </div>
    </div>
  ),
};

function InFormExample() {
  const [output, setOutput] = useState("");
  return (
    <form
      style={{ display: "grid", gap: 16, maxWidth: 340 }}
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        const entries: Array<[string, string]> = [];
        data.forEach((v, k) => entries.push([k, String(v)]));
        setOutput(JSON.stringify(entries));
      }}
    >
      <ModernDateTimePicker
        name="dueDate"
        mode="date"
        label="Ngày hết hạn"
        defaultValue={FIXED_DATETIME}
        presets={false}
        fullWidth
      />
      <ModernDateTimePicker
        name="window"
        mode="range"
        label="Khoảng mở"
        defaultValue={FIXED_RANGE}
        fullWidth
      />
      <div style={{ display: "flex", gap: 8 }}>
        <ModernButton type="submit">Gửi</ModernButton>
        <ModernButton type="reset" buttonVariant="secondary">
          Đặt lại
        </ModernButton>
      </div>
      {output ? (
        <output style={{ fontSize: "var(--lh-text-xs)", color: "var(--lh-text-secondary)" }}>
          {output}
        </output>
      ) : null}
    </form>
  );
}

export const InForm: Story = {
  render: () => <InFormExample />,
};
