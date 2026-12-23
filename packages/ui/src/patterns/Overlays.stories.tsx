import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useRef, useState } from "react";
import CopyIcon from "../icons/CopyIcon";
import FilterIcon from "../icons/FilterIcon";
import MoreVertIcon from "../icons/MoreVertIcon";
import PencilIcon from "../icons/PencilIcon";
import TrashIcon from "../icons/TrashIcon";
import { ModernButton } from "../components/ModernButton";
import { ModernDateTimePicker } from "../components/ModernDateTimePicker";
import { ModernIconButton } from "../components/ModernIconButton";
import { ModernLoadingOverlay } from "../components/ModernLoadingOverlay";
import { ModernMenu } from "../components/ModernMenu";
import { ModernPopover } from "../components/ModernPopover";
import { ModernSelect } from "../components/ModernSelect";
import { ModernSnackbar } from "../components/ModernSnackbar";
import { ModernTextField } from "../components/ModernTextField";

const meta: Meta = {
  title: "Patterns/Overlays",
};

export default meta;

type Story = StoryObj;

const SAMPLE_ROWS = [
  { id: "r1", title: "Bài kiểm tra Đại số chương 1", updated: "22/12/2026" },
  { id: "r2", title: "Đề cương Ngữ văn giữa kỳ", updated: "21/12/2026" },
  { id: "r3", title: "Phiếu bài tập Tiếng Anh lớp 7", updated: "20/12/2026" },
];

function TableRowMenuDemo() {
  const [lastRow, setLastRow] = useState<string>("Chưa chọn");
  const [count, setCount] = useState(0);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <p style={{ margin: 0 }}>
        Hàng đã mở: <strong>{lastRow}</strong> (lần bấm: {count})
      </p>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th style={{ textAlign: "left", padding: 8 }}>Tài liệu</th>
            <th style={{ textAlign: "left", padding: 8 }}>Cập nhật</th>
            <th style={{ textAlign: "right", padding: 8 }}>Thao tác</th>
          </tr>
        </thead>
        <tbody>
          {SAMPLE_ROWS.map((row) => (
            <tr
              key={row.id}
              onClick={() => {
                setLastRow(row.title);
                setCount((prev) => prev + 1);
              }}
              style={{ cursor: "pointer" }}
            >
              <td style={{ padding: 8 }}>{row.title}</td>
              <td style={{ padding: 8 }}>{row.updated}</td>
              <td style={{ padding: 8, textAlign: "right" }}>
                <ModernMenu
                  align="end"
                  trigger={
                    <ModernIconButton
                      label={`Tuỳ chọn cho ${row.title}`}
                      onClick={(event) => event.stopPropagation()}
                    >
                      <MoreVertIcon size={18} />
                    </ModernIconButton>
                  }
                  items={[
                    { key: "edit", label: "Chỉnh sửa", icon: <PencilIcon size={18} /> },
                    {
                      key: "copy",
                      label: "Sao chép liên kết",
                      icon: <CopyIcon size={18} />,
                      href: `#${row.id}`,
                    },
                    { type: "separator", key: "sep-1" },
                    {
                      key: "delete",
                      label: "Xoá",
                      icon: <TrashIcon size={18} />,
                      tone: "error",
                      onSelect: () => setToastMessage(`Đã xoá “${row.title}”.`),
                    },
                  ]}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <ModernSnackbar
        open={toastMessage !== null}
        severity="success"
        message={toastMessage ?? ""}
        onClose={() => setToastMessage(null)}
      />
    </div>
  );
}

function SaveFlowDemo() {
  const [saving, setSaving] = useState(false);
  const [toastOpen, setToastOpen] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleSave = () => {
    setSaving(true);
    setToastOpen(false);
    if (timerRef.current !== null) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      setSaving(false);
      setToastOpen(true);
    }, 1500);
  };

  return (
    <>
      <ModernButton onClick={handleSave}>Lưu thay đổi</ModernButton>
      <ModernLoadingOverlay open={saving} label="Đang lưu thay đổi…" />
      <ModernSnackbar
        open={toastOpen}
        severity="success"
        message="Đã lưu thay đổi thành công."
        onClose={() => setToastOpen(false)}
      />
    </>
  );
}

function FilterPopoverDemo() {
  const [open, setOpen] = useState(false);
  return (
    <ModernPopover
      open={open}
      onOpenChange={setOpen}
      width={320}
      trigger={
        <ModernButton buttonVariant="secondary" startIcon={<FilterIcon size={18} />}>
          Bộ lọc nâng cao
        </ModernButton>
      }
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 12, padding: 16 }}>
        <ModernTextField label="Từ khoá" placeholder="Nhập tên tài liệu…" />
        <ModernSelect
          label="Trạng thái"
          defaultValue="all"
          options={[
            { value: "all", label: "Tất cả" },
            { value: "draft", label: "Bản nháp" },
            { value: "published", label: "Đã xuất bản" },
          ]}
        />
        <ModernDateTimePicker mode="date" label="Cập nhật từ ngày" presets={false} />
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
          <ModernButton buttonVariant="ghost" onClick={() => setOpen(false)}>
            Đóng
          </ModernButton>
          <ModernButton onClick={() => setOpen(false)}>Áp dụng</ModernButton>
        </div>
      </div>
    </ModernPopover>
  );
}

export const TableRowMenu: Story = {
  render: () => <TableRowMenuDemo />,
};

export const SaveFlow: Story = {
  render: () => <SaveFlowDemo />,
};

export const FilterPopover: Story = {
  render: () => <FilterPopoverDemo />,
};
