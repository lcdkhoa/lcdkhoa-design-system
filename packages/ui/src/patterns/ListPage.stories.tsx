import type { Meta, StoryObj } from "@storybook/react-vite";
import { useMemo, useState } from "react";
import MoreVertIcon from "../icons/MoreVertIcon";
import { ModernAppPage } from "../components/ModernAppPage";
import { ModernButton } from "../components/ModernButton";
import { ModernChip } from "../components/ModernChip";
import {
  ModernFilter,
  type ModernFilterGroup,
  type ModernFilterValues,
} from "../components/ModernFilter";
import { ModernIconButton } from "../components/ModernIconButton";
import { ModernMenu } from "../components/ModernMenu";
import { ModernPagination } from "../components/ModernPagination";
import { ModernPanel } from "../components/ModernPanel";
import { ModernSearchBar } from "../components/ModernSearchBar";
import { ModernTable } from "../components/ModernTable";
import { ModernTabs } from "../components/ModernTabs";

interface StudentRow {
  id: string;
  name: string;
  subject: "algebra" | "geometry" | "physics";
  status: "active" | "paused";
  lessons: number;
}

const STUDENTS: StudentRow[] = [
  { id: "1", name: "Nguyễn Minh An", subject: "algebra", status: "active", lessons: 12 },
  { id: "2", name: "Trần Gia Bình", subject: "geometry", status: "active", lessons: 9 },
  { id: "3", name: "Lê Khánh Chi", subject: "physics", status: "paused", lessons: 4 },
  { id: "4", name: "Phạm Đức Dũng", subject: "algebra", status: "active", lessons: 15 },
  { id: "5", name: "Võ Thu Hà", subject: "physics", status: "active", lessons: 7 },
  { id: "6", name: "Đặng Quang Huy", subject: "geometry", status: "paused", lessons: 3 },
];

const SUBJECT_LABELS: Record<StudentRow["subject"], string> = {
  algebra: "Đại số",
  geometry: "Hình học",
  physics: "Vật lý",
};

const FILTER_CONFIG: ModernFilterGroup[] = [
  {
    name: "subject",
    label: "Môn học",
    type: "multiselect",
    searchable: true,
    options: [
      { value: "algebra", label: "Đại số" },
      { value: "geometry", label: "Hình học" },
      { value: "physics", label: "Vật lý" },
    ],
  },
  {
    name: "status",
    label: "Trạng thái",
    type: "single",
    options: [
      { value: "active", label: "Đang học" },
      { value: "paused", label: "Tạm dừng" },
    ],
  },
];

function ListPageExample() {
  const [tab, setTab] = useState<"all" | "active" | "paused">("all");
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<ModernFilterValues>({});
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(4);
  const [lastAction, setLastAction] = useState("Chưa chọn thao tác");

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return STUDENTS.filter((student) => {
      if (tab !== "all" && student.status !== tab) return false;
      if (needle && !student.name.toLowerCase().includes(needle)) return false;
      const subjects = filters.subject;
      if (subjects && subjects.length > 0 && !subjects.includes(student.subject)) return false;
      const statuses = filters.status;
      if (statuses && statuses.length > 0 && !statuses.includes(student.status)) return false;
      return true;
    });
  }, [tab, query, filters]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, pageCount);
  const visibleRows = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  return (
    <ModernAppPage
      title="Học viên"
      description="Theo dõi tiến độ và lọc nhanh theo môn học hoặc trạng thái."
      count={filtered.length}
      actions={<ModernButton buttonVariant="primary">Thêm học viên</ModernButton>}
      toolbar={
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "12px",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center" }}>
            <ModernSearchBar
              value={query}
              onChange={(nextValue) => {
                setQuery(nextValue);
                setPage(1);
              }}
              onClear={() => {
                setQuery("");
                setPage(1);
              }}
              placeholder="Tìm theo tên học viên…"
              aria-label="Tìm theo tên học viên"
            />
            <ModernFilter
              config={FILTER_CONFIG}
              value={filters}
              onApply={(next) => {
                setFilters(next);
                setPage(1);
              }}
            />
          </div>
          <ModernTabs
            aria-label="Lọc nhanh trạng thái"
            value={tab}
            onChange={(next) => {
              setTab(next);
              setPage(1);
            }}
            items={[
              { value: "all", label: "Tất cả" },
              { value: "active", label: "Đang học" },
              { value: "paused", label: "Tạm dừng" },
            ]}
          />
        </div>
      }
    >
      <ModernPanel
        title="Danh sách"
        count={filtered.length}
        description={lastAction}
        bodyPadding={false}
      >
        <ModernTable<StudentRow>
          aria-label="Danh sách học viên"
          rowKey="id"
          flush
          data={visibleRows}
          onRowClick={(row) => setLastAction(`Mở hồ sơ: ${row.name}`)}
          columns={[
            { key: "name", title: "Học viên" },
            {
              key: "subject",
              title: "Môn",
              renderFn: (row) => SUBJECT_LABELS[row.subject],
            },
            {
              key: "status",
              title: "Trạng thái",
              renderFn: (row) => (
                <ModernChip
                  size="small"
                  tone={row.status === "active" ? "success" : "warning"}
                  label={row.status === "active" ? "Đang học" : "Tạm dừng"}
                />
              ),
            },
            { key: "lessons", title: "Số bài", align: "right" },
            {
              key: "actions",
              title: "Thao tác",
              align: "right",
              renderFn: (row) => (
                <div style={{ display: "inline-flex", gap: "8px", alignItems: "center" }}>
                  <ModernButton
                    size="small"
                    buttonVariant="secondary"
                    onClick={() => setLastAction(`Xem nhanh: ${row.name}`)}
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
                      { label: "Nhắn tin", onSelect: () => setLastAction(`Nhắn tin: ${row.name}`) },
                      {
                        label: "Tạm dừng",
                        tone: "error",
                        onSelect: () => setLastAction(`Tạm dừng: ${row.name}`),
                      },
                    ]}
                  />
                </div>
              ),
            },
          ]}
        />
        {filtered.length > 0 && (
          <div style={{ padding: "16px 20px", borderTop: "1px solid var(--lh-border-subtle)" }}>
            <ModernPagination
              page={safePage}
              pageSize={pageSize}
              total={filtered.length}
              pageSizeOptions={[4, 10, 20]}
              onPageChange={setPage}
              onPageSizeChange={(nextSize) => {
                setPageSize(nextSize);
                setPage(1);
              }}
            />
          </div>
        )}
      </ModernPanel>
    </ModernAppPage>
  );
}

const meta: Meta = {
  title: "Patterns/List page",
  parameters: { layout: "fullscreen" },
};

export default meta;
type Story = StoryObj;

export const Default: Story = {
  tags: ["visual"],
  render: () => <ListPageExample />,
};
