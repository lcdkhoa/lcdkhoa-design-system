import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import FileIcon from "../../icons/FileIcon";
import TableIcon from "../../icons/TableIcon";
import { ModernImportButton } from ".";

const meta: Meta<typeof ModernImportButton> = {
  title: "UI/ModernImportButton",
  component: ModernImportButton,
  tags: ["autodocs"],
};

export default meta;

type Story = StoryObj<typeof ModernImportButton>;

const baseOptions = [
  {
    id: "word",
    label: "Nhập từ tệp Word",
    icon: <FileIcon size={18} />,
    onClick: () => {},
  },
  {
    id: "excel",
    label: "Nhập từ bảng tính",
    icon: <TableIcon size={18} />,
    onClick: () => {},
  },
];

function DefaultImportDemo() {
  const [selected, setSelected] = useState<string>("");
  const [count, setCount] = useState(0);
  return (
    <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
      <ModernImportButton
        label="Nhập câu hỏi"
        options={[
          {
            id: "word",
            label: "Nhập từ tệp Word",
            icon: <FileIcon size={18} />,
            onClick: () => {
              setSelected("Word");
              setCount((c) => c + 1);
            },
          },
          {
            id: "excel",
            label: "Nhập từ bảng tính",
            icon: <TableIcon size={18} />,
            onClick: () => {
              setSelected("Excel");
              setCount((c) => c + 1);
            },
          },
        ]}
      />
      <output aria-live="polite">
        Đã chọn: {selected || "chưa có"} ({count})
      </output>
    </div>
  );
}

export const Default: Story = {
  tags: ["visual"],
  render: () => <DefaultImportDemo />,
};

export const Locked: Story = {
  render: () => (
    <ModernImportButton
      label="Nhập câu hỏi"
      options={[
        baseOptions[0]!,
        {
          ...baseOptions[1]!,
          locked: true,
        },
      ]}
    />
  ),
};

export const Disabled: Story = {
  render: () => <ModernImportButton label="Nhập câu hỏi" options={baseOptions} disabled />,
};

export const Empty: Story = {
  render: () => <ModernImportButton label="Nhập câu hỏi" options={[]} />,
};

export const WithoutIcons: Story = {
  render: () => (
    <ModernImportButton
      label="Nhập dữ liệu"
      options={[
        { id: "csv", label: "Tệp CSV", onClick: () => {} },
        { id: "json", label: "Tệp JSON", onClick: () => {} },
      ]}
    />
  ),
};

function CustomTriggerAndDisabledOptionDemo() {
  const [selected, setSelected] = useState("");
  const [count, setCount] = useState(0);
  return (
    <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
      <ModernImportButton
        label="Tải tệp"
        buttonVariant="primary"
        startIcon={<FileIcon size={18} />}
        aria-label="Tải tệp: chọn định dạng để nhập"
        options={[
          {
            id: "word",
            label: "Nhập từ tệp Word",
            icon: <FileIcon size={18} />,
            onClick: () => {
              setSelected("Word");
              setCount((c) => c + 1);
            },
          },
          {
            id: "excel",
            label: "Nhập từ bảng tính",
            icon: <TableIcon size={18} />,
            disabled: true,
            onClick: () => {
              setSelected("Excel");
              setCount((c) => c + 1);
            },
          },
        ]}
      />
      <output aria-live="polite">
        Đã chọn: {selected || "chưa có"} ({count})
      </output>
    </div>
  );
}

export const CustomTriggerAndDisabledOption: Story = {
  render: () => <CustomTriggerAndDisabledOptionDemo />,
};
