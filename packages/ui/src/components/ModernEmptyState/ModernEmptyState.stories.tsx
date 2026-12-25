import type { Meta, StoryObj } from "@storybook/react-vite";
import BookIcon from "../../icons/BookIcon";
import { ModernButton } from "../ModernButton";
import { ModernEmptyState } from "./index";

const meta: Meta<typeof ModernEmptyState> = {
  title: "Feedback/ModernEmptyState",
  component: ModernEmptyState,
  args: {
    icon: <BookIcon size={32} />,
    title: "No courses yet",
    description: "Create your first course to start organizing modules and lessons.",
  },
};

export default meta;

type Story = StoryObj<typeof ModernEmptyState>;

export const Default: Story = {};

export const WithAction: Story = {
  tags: ["visual"],
  render: () => (
    <ModernEmptyState
      icon={<BookIcon size={32} />}
      title="No courses yet"
      description="Create your first course to start organizing modules and lessons."
      action={<ModernButton withArrow>Create course</ModernButton>}
    />
  ),
};

export const WithoutTitle: Story = {
  render: () => (
    <ModernEmptyState
      icon={<BookIcon size={32} />}
      description="Nothing matches your current filter. Try clearing your search."
    />
  ),
};

export const WithHeadingLevel: Story = {
  render: () => (
    <div style={{ display: "grid", gap: 16 }}>
      <ModernEmptyState
        icon={<BookIcon size={32} />}
        title="No courses yet"
        description="Create your first course to start organizing modules and lessons."
      />
      <ModernEmptyState
        icon={<BookIcon size={32} />}
        title="No courses yet"
        description="Create your first course to start organizing modules and lessons."
        headingLevel={2}
      />
    </div>
  ),
};
