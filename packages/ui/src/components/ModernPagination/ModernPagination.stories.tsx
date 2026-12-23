import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { ModernPagination } from "./index";

const meta: Meta<typeof ModernPagination> = {
  title: "Components/ModernPagination",
  component: ModernPagination,
  parameters: { layout: "padded" },
};

export default meta;
type Story = StoryObj<typeof ModernPagination>;

export const LinkMode: Story = {
  tags: ["visual"],
  args: {
    page: 5,
    pageSize: 10,
    total: 200,
    basePath: "/teach/students",
    params: { q: "an" },
    pageSizeOptions: [10, 20, 50, 100],
    defaultPageSize: 10,
  },
};

function ClientPager() {
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  return (
    <ModernPagination
      page={page}
      pageSize={size}
      total={125}
      pageSizeOptions={[10, 20, 50]}
      onPageChange={setPage}
      onPageSizeChange={(nextSize) => {
        setSize(nextSize);
        setPage(1);
      }}
    />
  );
}

export const ClientMode: Story = {
  render: () => <ClientPager />,
};

export const FirstPage: Story = {
  args: {
    page: 1,
    pageSize: 10,
    total: 80,
    basePath: "/lessons",
  },
};

export const LastPage: Story = {
  args: {
    page: 8,
    pageSize: 10,
    total: 80,
    basePath: "/lessons",
  },
};

export const SinglePage: Story = {
  args: {
    page: 1,
    pageSize: 20,
    total: 8,
    basePath: "/lessons",
  },
};

export const UnknownPageSize: Story = {
  args: {
    page: 1,
    pageSize: 15,
    total: 90,
    basePath: "/lessons",
    pageSizeOptions: [10, 20, 50],
  },
};

export const CustomPageParam: Story = {
  args: {
    page: 2,
    pageSize: 10,
    total: 50,
    basePath: "/lessons",
    pageParam: "p",
  },
};
