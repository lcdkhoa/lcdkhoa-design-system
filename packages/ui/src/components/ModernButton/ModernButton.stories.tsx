import type { Meta, StoryObj } from "@storybook/react-vite";
import PlusIcon from "../../icons/PlusIcon";
import ModernButton, { type ModernButtonVariant } from "./index";

const VARIANTS: ModernButtonVariant[] = ["primary", "secondary", "ghost", "son", "straw", "danger"];

const meta: Meta<typeof ModernButton> = {
  title: "Actions/ModernButton",
  component: ModernButton,
  args: {
    children: "Save changes",
    buttonVariant: "primary",
    size: "medium",
    withArrow: false,
    loading: false,
    disabled: false,
    fullWidth: false,
  },
  argTypes: {
    buttonVariant: { control: "select", options: VARIANTS },
    size: { control: "select", options: ["small", "medium", "large"] },
    loadingPosition: { control: "select", options: ["start", "center", "end"] },
  },
};

export default meta;

type Story = StoryObj<typeof ModernButton>;

export const Default: Story = {};

export const Variants: Story = {
  render: () => (
    <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
      {VARIANTS.map((variant) => (
        <ModernButton key={variant} buttonVariant={variant}>
          {variant}
        </ModernButton>
      ))}
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
      <ModernButton size="small">Small</ModernButton>
      <ModernButton size="medium">Medium</ModernButton>
      <ModernButton size="large">Large</ModernButton>
    </div>
  ),
};

export const WithIcons: Story = {
  render: () => (
    <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
      <ModernButton startIcon={<PlusIcon size={18} />}>Add item</ModernButton>
      <ModernButton withArrow>Continue</ModernButton>
      <ModernButton size="small" startIcon={<PlusIcon size={16} />} withArrow>
        Small
      </ModernButton>
    </div>
  ),
};

export const Loading: Story = {
  render: () => (
    <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
      <ModernButton loading>Center</ModernButton>
      <ModernButton loading buttonVariant="son">
        Son
      </ModernButton>
      <ModernButton loading buttonVariant="straw">
        Straw
      </ModernButton>
      <ModernButton loading buttonVariant="danger">
        Danger
      </ModernButton>
      <ModernButton loading buttonVariant="secondary">
        Secondary
      </ModernButton>
      <ModernButton loading loadingPosition="start" startIcon={<PlusIcon size={18} />}>
        Start
      </ModernButton>
      <ModernButton loading loadingPosition="end" withArrow>
        End
      </ModernButton>
    </div>
  ),
};

export const Disabled: Story = {
  render: () => (
    <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
      {VARIANTS.map((variant) => (
        <ModernButton key={variant} buttonVariant={variant} disabled>
          {variant}
        </ModernButton>
      ))}
    </div>
  ),
};

export const AsLink: Story = {
  render: () => (
    <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
      <ModernButton href="#example" withArrow>
        Internal link
      </ModernButton>
      <ModernButton href="https://example.com" target="_blank" buttonVariant="secondary">
        External link
      </ModernButton>
      <ModernButton href="#disabled" disabled buttonVariant="primary">
        Disabled link
      </ModernButton>
    </div>
  ),
};

export const FullWidth: Story = {
  render: () => (
    <div style={{ maxWidth: 320 }}>
      <ModernButton fullWidth withArrow>
        Full width button
      </ModernButton>
    </div>
  ),
};
