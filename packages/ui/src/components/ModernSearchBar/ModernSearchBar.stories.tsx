import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { ModernButton } from "../ModernButton";
import { ModernDialog } from "../ModernDialog";
import { ModernSearchBar } from "./index";

const meta: Meta<typeof ModernSearchBar> = {
  title: "UI/ModernSearchBar",
  component: ModernSearchBar,
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof ModernSearchBar>;

function ControlledSearch() {
  const [value, setValue] = useState("");
  return (
    <ModernSearchBar
      value={value}
      onChange={setValue}
      placeholder="Tìm khoá học…"
      aria-label="Tìm khoá học"
    />
  );
}

export const Default: Story = {
  render: () => <ControlledSearch />,
};

export const WithValue: Story = {
  tags: ["visual"],
  render: () => {
    function Demo() {
      const [value, setValue] = useState("Đại số tuyến tính");
      return (
        <ModernSearchBar
          value={value}
          onChange={setValue}
          placeholder="Tìm khoá học…"
          aria-label="Tìm khoá học"
        />
      );
    }
    return <Demo />;
  },
};

function InDialogDemo() {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("Hình học");
  return (
    <>
      <ModernButton buttonVariant="secondary" onClick={() => setOpen(true)}>
        Mở hộp thoại tìm kiếm
      </ModernButton>
      <ModernDialog open={open} onClose={() => setOpen(false)} title="Tìm kiếm nhanh" showClose>
        <ModernSearchBar
          value={value}
          onChange={setValue}
          placeholder="Tìm bài học…"
          aria-label="Tìm bài học"
        />
      </ModernDialog>
    </>
  );
}

export const InDialog: Story = {
  render: () => <InDialogDemo />,
};
