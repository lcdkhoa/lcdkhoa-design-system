import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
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
