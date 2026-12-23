import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import BookIcon from "../../icons/BookIcon";
import FilterIcon from "../../icons/FilterIcon";
import UsersIcon from "../../icons/UsersIcon";
import { ModernText } from "../ModernText";
import { ModernTabs } from "./index";

const meta: Meta<typeof ModernTabs<string>> = {
  title: "Components/ModernTabs",
  component: ModernTabs,
  parameters: { layout: "padded" },
};

export default meta;
type Story = StoryObj<typeof ModernTabs<string>>;

const SECTION_ITEMS = [
  { value: "lessons", label: "Bài học", icon: <BookIcon size={16} /> },
  { value: "members", label: "Thành viên", icon: <UsersIcon size={16} /> },
  { value: "settings", label: "Cài đặt", icon: <FilterIcon size={16} /> },
];

function DefaultTabs() {
  const [tab, setTab] = useState("lessons");
  return (
    <ModernTabs items={SECTION_ITEMS} value={tab} onChange={setTab} aria-label="Mục lớp học" />
  );
}

export const Default: Story = {
  render: () => <DefaultTabs />,
};

function TabsWithPanel() {
  const [tab, setTab] = useState("lessons");
  const description =
    tab === "lessons"
      ? "Danh sách bài học hiện có trong lớp."
      : tab === "members"
        ? "Quản lý học viên và trợ giảng."
        : "Cấu hình hiển thị và quyền truy cập.";
  return (
    <ModernTabs items={SECTION_ITEMS} value={tab} onChange={setTab} aria-label="Mục lớp học">
      <div style={{ paddingTop: "var(--lh-space-md, 16px)" }}>
        <ModernText variant="body2">{description}</ModernText>
      </div>
    </ModernTabs>
  );
}

export const WithPanel: Story = {
  tags: ["visual"],
  render: () => <TabsWithPanel />,
};

function FullWidthTabs() {
  const [tab, setTab] = useState("lessons");
  return (
    <ModernTabs
      items={[
        { value: "lessons", label: "Bài học" },
        { value: "courses", label: "Khoá" },
      ]}
      value={tab}
      onChange={setTab}
      fullWidth
      aria-label="Chế độ xem"
    />
  );
}

export const FullWidth: Story = {
  render: () => <FullWidthTabs />,
};

function MediumTabs() {
  const [tab, setTab] = useState("lessons");
  return (
    <ModernTabs
      items={SECTION_ITEMS}
      value={tab}
      onChange={setTab}
      size="medium"
      aria-label="Cỡ vừa"
    />
  );
}

export const Medium: Story = {
  render: () => <MediumTabs />,
};

function DisabledTab() {
  const [tab, setTab] = useState("lessons");
  return (
    <ModernTabs
      items={[
        { value: "lessons", label: "Bài học" },
        { value: "report", label: "Báo cáo (chưa mở)", disabled: true },
        { value: "settings", label: "Cài đặt" },
      ]}
      value={tab}
      onChange={setTab}
      aria-label="Có tab bị khoá"
    />
  );
}

export const WithDisabled: Story = {
  render: () => <DisabledTab />,
};

function ScrollableTabs() {
  const [tab, setTab] = useState("t7");
  const items = Array.from({ length: 10 }, (_, i) => ({
    value: `t${i + 1}`,
    label: `Chương ${i + 1}: Nội dung`,
  }));
  return <ModernTabs items={items} value={tab} onChange={setTab} aria-label="Các chương" />;
}

export const Scrollable: Story = {
  render: () => <ScrollableTabs />,
};
