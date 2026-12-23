import type { Meta, StoryObj } from "@storybook/react-vite";
import { useRef, useState } from "react";
import { ModernAlert } from "../components/ModernAlert";
import { ModernButton } from "../components/ModernButton";
import { ModernCheckbox } from "../components/ModernCheckbox";
import { ModernDateTimePicker } from "../components/ModernDateTimePicker";
import { ModernDropzone } from "../components/ModernDropzone";
import { ModernField } from "../components/ModernField";
import { ModernRadioGroup } from "../components/ModernRadioGroup";
import { ModernSearchBar } from "../components/ModernSearchBar";
import { ModernSelect } from "../components/ModernSelect";
import { ModernTextField } from "../components/ModernTextField";
import { ModernToggle } from "../components/ModernToggle";

const meta: Meta = {
  title: "Patterns/Form",
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj;

function FormExample() {
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [dueDate, setDueDate] = useState<Date | null>(null);
  const [search, setSearch] = useState("");
  const [visibility, setVisibility] = useState("public");
  const [notify, setNotify] = useState(true);
  const [agree, setAgree] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const titleRef = useRef<HTMLInputElement | null>(null);
  const agreeRef = useRef<HTMLInputElement | null>(null);

  const titleMissing = submitted && !title.trim();
  const agreeMissing = submitted && !agree;
  const hasFormError = titleMissing || agreeMissing;

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        setSubmitted(true);
        if (!title.trim()) {
          titleRef.current?.focus();
        } else if (!agree) {
          agreeRef.current?.focus();
        }
      }}
      style={{ display: "grid", gap: "16px", maxWidth: 460 }}
    >
      {hasFormError ? (
        <ModernAlert severity="error">
          Tầng lỗi form: Vui lòng kiểm tra các trường được đánh dấu bên dưới. (Tầng hệ thống như
          toast do ứng dụng quản lý.)
        </ModernAlert>
      ) : null}

      <ModernTextField
        ref={titleRef}
        label="Tên khoá học"
        labelPlacement="above"
        required
        fullWidth
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        error={titleMissing}
        helperText={titleMissing ? "Tầng lỗi ô: Tên khoá học không được để trống." : undefined}
      />

      <ModernSelect
        label="Môn học"
        placeholder="Chọn môn học"
        value={subject}
        onChange={setSubject}
        fullWidth
        options={[
          { value: "", label: "Tất cả" },
          { value: "math", label: "Toán học" },
          { value: "lit", label: "Ngữ văn" },
        ]}
      />

      <ModernDateTimePicker
        mode="date"
        label="Hạn nộp"
        value={dueDate}
        onChange={setDueDate}
        presets={false}
        fullWidth
      />

      <ModernSearchBar
        value={search}
        onChange={setSearch}
        placeholder="Tìm thẻ chủ đề…"
        aria-label="Tìm thẻ chủ đề"
      />

      <ModernRadioGroup
        label="Chế độ hiển thị"
        value={visibility}
        onChange={setVisibility}
        options={[
          { value: "public", label: "Công khai" },
          { value: "private", label: "Riêng tư" },
        ]}
      />

      <ModernField label="Ảnh bìa" hint="Tệp PNG hoặc JPG tối đa 2 MB.">
        <ModernDropzone
          accept="image/*"
          multiple={false}
          label="Kéo thả ảnh vào đây hoặc bấm để chọn"
          onFiles={() => {}}
        />
      </ModernField>

      <ModernToggle
        label="Gửi thông báo cho học viên"
        checked={notify}
        onChange={(e) => setNotify(e.target.checked)}
      />

      <ModernCheckbox
        ref={agreeRef}
        label="Tôi đồng ý với điều khoản xuất bản"
        checked={agree}
        onChange={(e) => setAgree(e.target.checked)}
        error={agreeMissing}
        helperText={agreeMissing ? "Bạn cần xác nhận trước khi lưu." : undefined}
      />

      <div style={{ display: "flex", gap: "8px" }}>
        <ModernButton type="submit">Lưu khoá học</ModernButton>
        <ModernButton type="button" buttonVariant="secondary" onClick={() => setSubmitted(false)}>
          Đặt lại lỗi
        </ModernButton>
      </div>
    </form>
  );
}

export const ThreeErrorTiers: Story = {
  render: () => <FormExample />,
};
