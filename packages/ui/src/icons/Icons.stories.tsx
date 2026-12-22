import { useState, type ComponentType } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import * as AllIcons from "./index";
import type { IconProps } from "./types";

const ICON_ENTRIES = Object.entries(AllIcons)
  .filter(([name]) => name.endsWith("Icon") && name !== "IconBase")
  .sort(([a], [b]) => a.localeCompare(b)) as Array<[string, ComponentType<IconProps>]>;

function IconGrid() {
  const [query, setQuery] = useState("");
  const trimmed = query.trim().toLowerCase();
  const visible = trimmed
    ? ICON_ENTRIES.filter(([name]) => name.toLowerCase().includes(trimmed))
    : ICON_ENTRIES;

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <label
          htmlFor="icon-filter"
          style={{
            fontSize: "var(--lh-text-sm)",
            fontWeight: 600,
            color: "var(--lh-text-primary)",
          }}
        >
          Filter
        </label>
        <input
          id="icon-filter"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search icons…"
          style={{
            padding: "6px 12px",
            borderRadius: "var(--lh-radius-xs)",
            border: "1px solid var(--lh-border-subtle)",
            background: "var(--lh-surface-card)",
            color: "var(--lh-text-primary)",
            fontSize: "var(--lh-text-sm)",
            fontFamily: "var(--font-body)",
            minWidth: 220,
          }}
        />
        <span
          style={{
            fontSize: "var(--lh-text-xs)",
            color: "var(--lh-text-secondary)",
          }}
        >
          {visible.length} / {ICON_ENTRIES.length}
        </span>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(128px, 1fr))",
          gap: 12,
        }}
      >
        {visible.map(([name, Icon]) => (
          <div
            key={name}
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              padding: 12,
              borderRadius: "var(--lh-radius-sm)",
              border: "1px solid var(--lh-border-subtle)",
              background: "var(--lh-surface-card)",
              color: "var(--lh-text-primary)",
              textAlign: "center",
            }}
          >
            <Icon size={24} />
            <span
              style={{
                fontSize: "var(--lh-text-xs)",
                color: "var(--lh-text-secondary)",
                wordBreak: "break-word",
              }}
            >
              {name}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

const meta: Meta = {
  title: "Icons/Icons",
  parameters: {
    layout: "padded",
  },
};

export default meta;

type Story = StoryObj;

export const All: Story = {
  render: () => <IconGrid />,
};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: "flex", alignItems: "center", gap: 24, flexWrap: "wrap" }}>
      {[16, 20, 24, 32, 40].map((size) => (
        <div
          key={size}
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 8,
            color: "var(--lh-text-primary)",
          }}
        >
          <AllIcons.BookOpenIcon size={size} />
          <span style={{ fontSize: "var(--lh-text-xs)", color: "var(--lh-text-secondary)" }}>
            {size}
          </span>
        </div>
      ))}
    </div>
  ),
};

export const Animated: Story = {
  render: () => (
    <div style={{ display: "flex", alignItems: "center", gap: 32, flexWrap: "wrap" }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          color: "var(--lh-tone-accent-fill)",
        }}
      >
        <AllIcons.FlameIcon size={32} animate="flicker" title="Flicker flame" />
        <span style={{ fontSize: "var(--lh-text-sm)", color: "var(--lh-text-primary)" }}>
          flicker
        </span>
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          color: "var(--lh-tone-success-fill)",
        }}
      >
        <AllIcons.CheckIcon size={32} animate="draw" title="Draw check" />
        <span style={{ fontSize: "var(--lh-text-sm)", color: "var(--lh-text-primary)" }}>draw</span>
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          color: "var(--lh-tone-primary-fill)",
        }}
      >
        <AllIcons.HeadphonesIcon size={32} animate="draw" title="Draw headphones" />
        <span style={{ fontSize: "var(--lh-text-sm)", color: "var(--lh-text-primary)" }}>
          draw (long stroke)
        </span>
      </div>
    </div>
  ),
};
