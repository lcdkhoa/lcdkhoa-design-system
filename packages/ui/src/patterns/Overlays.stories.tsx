import type { Meta, StoryObj } from "@storybook/react-vite";
import { StrictMode, useEffect, useRef, useState } from "react";
import CopyIcon from "../icons/CopyIcon";
import FilterIcon from "../icons/FilterIcon";
import MoreVertIcon from "../icons/MoreVertIcon";
import PencilIcon from "../icons/PencilIcon";
import TrashIcon from "../icons/TrashIcon";
import { ModernButton } from "../components/ModernButton";
import { ModernDateTimePicker } from "../components/ModernDateTimePicker";
import { ModernDialog } from "../components/ModernDialog";
import { ModernDrawerSection, ModernFormDrawer } from "../components/ModernFormDrawer";
import { ModernHelpTooltip } from "../components/ModernHelpTooltip";
import { ModernIconButton } from "../components/ModernIconButton";
import { ModernLoadingOverlay } from "../components/ModernLoadingOverlay";
import { ModernMenu } from "../components/ModernMenu";
import { ModernPopover } from "../components/ModernPopover";
import { ModernSearchBar } from "../components/ModernSearchBar";
import { ModernSelect } from "../components/ModernSelect";
import { ModernSnackbar } from "../components/ModernSnackbar";
import { ModernTextField } from "../components/ModernTextField";
import { ModernTooltip } from "../components/ModernTooltip";
import UserCircleIcon from "../icons/UserCircleIcon";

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

function OverlayFormFields({
  search,
  onSearchChange,
}: {
  search: string;
  onSearchChange: (next: string) => void;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ fontWeight: 600 }}>Thông tin bài giảng</span>
        <ModernHelpTooltip title="Các lớp phủ bên trong dialog và drawer đều bấm được bình thường." />
      </div>
      <ModernTextField label="Tiêu đề" labelPlacement="above" defaultValue="Hình học không gian" />
      <ModernSelect
        label="Môn học"
        defaultValue="math"
        options={[
          { value: "math", label: "Toán học" },
          { value: "literature", label: "Ngữ văn" },
          { value: "english", label: "Tiếng Anh" },
        ]}
      />
      <ModernDateTimePicker mode="date" label="Ngày áp dụng" presets={false} />
      <ModernSearchBar
        value={search}
        onChange={onSearchChange}
        placeholder="Tìm thẻ liên quan…"
        aria-label="Tìm thẻ"
      />
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <ModernMenu
          trigger={<ModernButton buttonVariant="secondary">Thao tác khác</ModernButton>}
          items={[
            { key: "dup", label: "Nhân bản", icon: <CopyIcon size={18} /> },
            { key: "edit", label: "Sửa nhanh", icon: <PencilIcon size={18} /> },
          ]}
        />
        <ModernPopover
          width={260}
          trigger={
            <ModernButton buttonVariant="secondary" startIcon={<FilterIcon size={18} />}>
              Gợi ý
            </ModernButton>
          }
        >
          <div style={{ padding: 12 }}>
            <p style={{ margin: 0 }}>
              Bấm chỗ khác trong khung để đóng gợi ý mà vẫn giữ hộp thoại.
            </p>
          </div>
        </ModernPopover>
      </div>
    </div>
  );
}

function useDelayedSave(onDone: () => void) {
  const [saving, setSaving] = useState(false);
  const [toastOpen, setToastOpen] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) clearTimeout(timerRef.current);
    };
  }, []);

  const save = () => {
    setSaving(true);
    setToastOpen(false);
    if (timerRef.current !== null) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      setSaving(false);
      setToastOpen(true);
      onDone();
    }, 1200);
  };

  return { saving, toastOpen, setToastOpen, save };
}

function FormInDialogDemo() {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const { saving, toastOpen, setToastOpen, save } = useDelayedSave(() => setOpen(false));

  return (
    <>
      <ModernButton onClick={() => setOpen(true)}>Mở biểu mẫu trong dialog</ModernButton>
      <ModernDialog
        open={open}
        onClose={() => {
          if (!saving) setOpen(false);
        }}
        title="Biểu mẫu trong hộp thoại"
        maxWidth="sm"
        showClose
        footer={
          <>
            <ModernButton
              buttonVariant="ghost"
              disabled={saving}
              onClick={() => {
                if (!saving) setOpen(false);
              }}
            >
              Huỷ
            </ModernButton>
            <ModernButton onClick={save}>Lưu</ModernButton>
          </>
        }
      >
        <OverlayFormFields search={search} onSearchChange={setSearch} />
      </ModernDialog>
      <ModernLoadingOverlay open={saving} label="Đang lưu…" />
      <ModernSnackbar
        open={toastOpen}
        severity="success"
        message="Đã lưu biểu mẫu trong dialog."
        onClose={() => setToastOpen(false)}
      />
    </>
  );
}

function FormInDrawerDemo() {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const { saving, toastOpen, setToastOpen, save } = useDelayedSave(() => setOpen(false));

  return (
    <>
      <ModernButton onClick={() => setOpen(true)}>Mở biểu mẫu trong drawer</ModernButton>
      <ModernFormDrawer
        open={open}
        onClose={() => {
          if (!saving) setOpen(false);
        }}
        title="Biểu mẫu trong ngăn kéo"
        footer={
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
            <ModernButton
              buttonVariant="ghost"
              disabled={saving}
              onClick={() => {
                if (!saving) setOpen(false);
              }}
            >
              Huỷ
            </ModernButton>
            <ModernButton onClick={save}>Lưu</ModernButton>
          </div>
        }
      >
        <ModernDrawerSection title="Nội dung chính">
          <OverlayFormFields search={search} onSearchChange={setSearch} />
        </ModernDrawerSection>
      </ModernFormDrawer>
      <ModernLoadingOverlay open={saving} label="Đang lưu…" />
      <ModernSnackbar
        open={toastOpen}
        severity="success"
        message="Đã lưu biểu mẫu trong drawer."
        onClose={() => setToastOpen(false)}
      />
    </>
  );
}

export const FormInDialog: Story = {
  render: () => <FormInDialogDemo />,
};

export const FormInDrawer: Story = {
  render: () => <FormInDrawerDemo />,
};

function EffectFocusField() {
  const inputRef = useRef<HTMLInputElement | null>(null);
  useEffect(() => {
    inputRef.current?.focus();
  }, []);
  return <ModernTextField ref={inputRef} label="Tên khoá học" labelPlacement="above" />;
}

function NestedDialogFocusDemo() {
  const [outerOpen, setOuterOpen] = useState(false);
  const [innerOpen, setInnerOpen] = useState(false);

  return (
    <StrictMode>
      <ModernButton onClick={() => setOuterOpen(true)}>Mở hộp thoại ngoài</ModernButton>
      <ModernDialog open={outerOpen} onClose={() => setOuterOpen(false)} title="Hộp thoại ngoài">
        <ModernButton onClick={() => setInnerOpen(true)}>Mở hộp thoại trong</ModernButton>
        <ModernDialog open={innerOpen} onClose={() => setInnerOpen(false)} title="Hộp thoại trong">
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <ModernButton buttonVariant="secondary">Nút đầu</ModernButton>
            <EffectFocusField />
          </div>
        </ModernDialog>
      </ModernDialog>
    </StrictMode>
  );
}

export const NestedDialogFocus: Story = {
  render: () => <NestedDialogFocusDemo />,
};

function OpenOnMountPopover() {
  const [open, setOpen] = useState(true);
  return (
    <ModernPopover
      open={open}
      onOpenChange={setOpen}
      aria-label="Gợi ý"
      trigger={<ModernButton buttonVariant="secondary">Mở gợi ý</ModernButton>}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 8, padding: 12 }}>
        <p style={{ margin: 0 }}>Khung nổi mở sẵn cùng lớp chứa nó.</p>
        <ModernButton onClick={() => setOpen(false)}>Đã hiểu</ModernButton>
      </div>
    </ModernPopover>
  );
}

function OpenOnMountMenu() {
  const [open, setOpen] = useState(true);
  return (
    <ModernMenu
      open={open}
      onOpenChange={setOpen}
      trigger={<ModernButton buttonVariant="secondary">Tuỳ chọn</ModernButton>}
      items={[{ key: "copy", label: "Sao chép", icon: <CopyIcon size={18} /> }]}
    />
  );
}

function LayersOpenOnMountDemo() {
  const [active, setActive] = useState<
    "none" | "dialog-popover" | "drawer-popover" | "dialog-menu"
  >("none");

  return (
    <StrictMode>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <ModernButton onClick={() => setActive("dialog-popover")}>
          Hộp thoại có khung nổi
        </ModernButton>
        <ModernButton onClick={() => setActive("drawer-popover")}>
          Ngăn kéo có khung nổi
        </ModernButton>
        <ModernButton onClick={() => setActive("dialog-menu")}>Hộp thoại có menu</ModernButton>

        <ModernDialog
          open={active === "dialog-popover"}
          onClose={() => setActive("none")}
          title="Hộp thoại có khung nổi"
        >
          <OpenOnMountPopover />
        </ModernDialog>

        <ModernFormDrawer
          open={active === "drawer-popover"}
          onClose={() => setActive("none")}
          title="Ngăn kéo có khung nổi"
        >
          <OpenOnMountPopover />
        </ModernFormDrawer>

        <ModernDialog
          open={active === "dialog-menu"}
          onClose={() => setActive("none")}
          title="Hộp thoại có menu"
        >
          <OpenOnMountMenu />
        </ModernDialog>
      </div>
    </StrictMode>
  );
}

export const LayersOpenOnMount: Story = {
  render: () => <LayersOpenOnMountDemo />,
};

function DisplayOptionsPopover() {
  const [toastOpen, setToastOpen] = useState(false);

  return (
    <>
      <ModernPopover
        aria-label="Tuỳ chọn hiển thị"
        width={260}
        trigger={<ModernButton buttonVariant="secondary">Tuỳ chọn hiển thị</ModernButton>}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 12, padding: 12 }}>
          <ModernMenu
            trigger={<ModernButton buttonVariant="secondary">Sắp xếp</ModernButton>}
            items={[{ key: "newest", label: "Mới nhất" }]}
          />
          <ModernSelect
            label="Trạng thái"
            defaultValue="all"
            options={[
              { value: "all", label: "Tất cả" },
              { value: "active", label: "Đang hoạt động" },
            ]}
          />
          <ModernButton onClick={() => setToastOpen(true)}>Lưu tuỳ chọn</ModernButton>
        </div>
      </ModernPopover>
      <ModernSnackbar
        open={toastOpen}
        severity="success"
        message="Đã lưu tuỳ chọn."
        showClose
        autoHideDuration={null}
        onClose={() => setToastOpen(false)}
      />
    </>
  );
}

function LayersInPopoverDemo() {
  const [clicks, setClicks] = useState(0);
  const [dialogOpen, setDialogOpen] = useState(false);

  return (
    <StrictMode>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: 24,
          minHeight: 360,
        }}
      >
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <DisplayOptionsPopover />
          <ModernButton onClick={() => setDialogOpen(true)}>Mở trong hộp thoại</ModernButton>
        </div>

        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 8 }}>
          <ModernButton buttonVariant="secondary" onClick={() => setClicks((prev) => prev + 1)}>
            Nút bên ngoài
          </ModernButton>
          <span>Số lần bấm: {clicks}</span>
        </div>

        <ModernDialog
          open={dialogOpen}
          onClose={() => setDialogOpen(false)}
          title="Tuỳ chọn trong hộp thoại"
        >
          <DisplayOptionsPopover />
        </ModernDialog>
      </div>
    </StrictMode>
  );
}

export const LayersInPopover: Story = {
  render: () => <LayersInPopoverDemo />,
};

export const TooltipOnTrigger: Story = {
  render: () => (
    <div style={{ display: "flex", gap: 16, alignItems: "center", padding: 64 }}>
      <ModernMenu
        trigger={
          <ModernTooltip title="Mở menu tài khoản">
            <ModernIconButton label="Tài khoản">
              <UserCircleIcon size={20} />
            </ModernIconButton>
          </ModernTooltip>
        }
        items={[
          { key: "profile", label: "Hồ sơ" },
          { key: "settings", label: "Cài đặt" },
        ]}
      />
      <ModernPopover
        trigger={
          <ModernTooltip title="Lọc danh sách">
            <ModernIconButton label="Bộ lọc">
              <FilterIcon size={20} />
            </ModernIconButton>
          </ModernTooltip>
        }
      >
        <div style={{ padding: 12 }}>Nội dung bộ lọc</div>
      </ModernPopover>
      <ModernButton buttonVariant="secondary">Nút khác</ModernButton>
    </div>
  ),
};
