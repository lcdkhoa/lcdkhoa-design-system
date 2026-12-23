import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import MoreVertIcon from "../../icons/MoreVertIcon";
import { ModernButton } from "../ModernButton";
import { ModernChip } from "../ModernChip";
import { ModernIconButton } from "../ModernIconButton";
import { ModernMenu } from "../ModernMenu";
import { ModernPanel } from "../ModernPanel";
import { ModernTable } from "./index";

interface Row {
  id: string;
  name: string;
  role: string;
  lessons: number;
  note?: string;
}

const ROWS: Row[] = [
  { id: "1", name: "Nguyễn An", role: "Học viên", lessons: 12, note: "Hoàn thành đúng hạn" },
  { id: "2", name: "Trần Bình", role: "Trợ giảng", lessons: 28 },
  { id: "3", name: "Lê Chi", role: "Giáo viên", lessons: 45, note: "Phụ trách lớp 9A" },
];

const COLUMNS = [
  { key: "name", title: "Tên" },
  {
    key: "role",
    title: "Vai trò",
    align: "center" as const,
    renderFn: (row: Row) => <ModernChip label={row.role} size="small" tone="brand" />,
  },
  { key: "lessons", title: "Số bài", align: "right" as const },
  { key: "note", title: "Ghi chú" },
];

const meta: Meta<typeof ModernTable<Row>> = {
  title: "Components/ModernTable",
  component: ModernTable,
  parameters: { layout: "padded" },
};

export default meta;
type Story = StoryObj<typeof ModernTable<Row>>;

export const Default: Story = {
  tags: ["visual"],
  args: {
    columns: COLUMNS,
    data: ROWS,
    rowKey: "id",
    total: 42,
    page: 2,
    basePath: "/teach/students",
    "aria-label": "Danh sách thành viên",
    onRowClick: () => {},
  },
};

function InteractiveCellsDemo() {
  const [rowClicks, setRowClicks] = useState(0);
  const [lastRow, setLastRow] = useState("");
  const [buttonClicks, setButtonClicks] = useState(0);
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <ModernTable
        columns={[
          ...COLUMNS.slice(0, 3),
          {
            key: "actions",
            title: "Thao tác",
            align: "right" as const,
            renderFn: (row: Row) => (
              <div style={{ display: "inline-flex", gap: 8, alignItems: "center" }}>
                <ModernButton
                  size="small"
                  buttonVariant="secondary"
                  onClick={() => setButtonClicks((c) => c + 1)}
                >
                  Xem
                </ModernButton>
                <ModernMenu
                  trigger={
                    <ModernIconButton size="small" label={`Thao tác với ${row.name}`}>
                      <MoreVertIcon size={16} />
                    </ModernIconButton>
                  }
                  items={[
                    { label: `Sửa ${row.name}`, onSelect: () => {} },
                    { label: "Xoá", tone: "error", onSelect: () => {} },
                  ]}
                />
              </div>
            ),
          },
        ]}
        data={ROWS}
        rowKey="id"
        aria-label="Thành viên có thao tác"
        onRowClick={(row) => {
          setRowClicks((c) => c + 1);
          setLastRow(row.name);
        }}
      />
      <output aria-live="polite">
        Row clicks: {rowClicks} ({lastRow || "none"}), Button clicks: {buttonClicks}
      </output>
    </div>
  );
}

export const WithInteractiveCells: Story = {
  render: () => <InteractiveCellsDemo />,
};

export const Loading: Story = {
  args: {
    columns: COLUMNS,
    data: [],
    rowKey: "id",
    loading: true,
    total: 42,
    page: 1,
    basePath: "/teach/students",
    "aria-label": "Đang tải danh sách",
  },
};

export const Empty: Story = {
  args: {
    columns: COLUMNS,
    data: [],
    rowKey: "id",
    total: 42,
    page: 9,
    basePath: "/teach/students",
    "aria-label": "Bảng trống",
  },
};

export const CustomEmptyMessage: Story = {
  args: {
    columns: COLUMNS,
    data: [],
    rowKey: "id",
    emptyMessage: "Không tìm thấy học viên nào phù hợp với bộ lọc hiện tại.",
    "aria-label": "Bảng không có kết quả",
  },
};

export const WithoutPagination: Story = {
  args: {
    columns: COLUMNS,
    data: ROWS,
    rowKey: "id",
    paginated: false,
    total: 42,
    basePath: "/teach/students",
    "aria-label": "Bảng không phân trang",
  },
};

export const StickyHeader: Story = {
  args: {
    columns: COLUMNS,
    data: Array.from({ length: 12 }, (_, i) => ({
      id: String(i + 1),
      name: `Thành viên ${i + 1}`,
      role: i % 3 === 0 ? "Giáo viên" : "Học viên",
      lessons: (i + 1) * 3,
      note: "Ghi chú mẫu cho hàng dữ liệu",
    })),
    rowKey: "id",
    stickyHeader: true,
    maxHeight: 280,
    "aria-label": "Bảng dính đầu bảng",
  },
};

export const FlushInPanel: Story = {
  render: () => (
    <ModernPanel title="Học viên" count={ROWS.length} bodyPadding={false}>
      <ModernTable
        columns={COLUMNS}
        data={ROWS}
        rowKey="id"
        flush
        total={42}
        page={1}
        basePath="/teach/students"
        aria-label="Học viên trong panel"
      />
    </ModernPanel>
  ),
};
