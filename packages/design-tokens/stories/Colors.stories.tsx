import type { Meta, StoryObj } from "@storybook/react-vite";
import { TONES, type Tone } from "../src/css-vars";

const SWATCH_ROLES = [
  { key: "fill", label: "fill" },
  { key: "on", label: "on" },
  { key: "fill-hover", label: "fill-hover" },
  { key: "soft", label: "soft" },
  { key: "text", label: "text" },
] as const;

const SURFACES = [
  { name: "--lh-surface-page", label: "Page" },
  { name: "--lh-surface-card", label: "Card" },
  { name: "--lh-surface-raised", label: "Raised" },
  { name: "--lh-border-subtle", label: "Border subtle" },
  { name: "--lh-focus-ring", label: "Focus ring" },
] as const;

function ToneRow({ tone }: { tone: Tone }) {
  return (
    <section
      style={{
        display: "grid",
        gap: "var(--lh-page-pad)",
        padding: "var(--lh-page-pad)",
        background: "var(--lh-surface-card)",
        border: "var(--lh-card-border-w) solid var(--lh-card-border-c)",
        borderRadius: "var(--lh-radius-lg)",
        boxShadow: "var(--lh-card-shadow)",
      }}
    >
      <h2
        style={{
          margin: 0,
          fontFamily: "var(--font-body)",
          fontSize: "var(--lh-type-h5-size)",
          fontWeight: "var(--lh-type-h5-weight)",
          lineHeight: "var(--lh-type-h5-leading)",
          color: "var(--lh-text-primary)",
        }}
      >
        {tone}
      </h2>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))",
          gap: "var(--lh-page-pad)",
        }}
      >
        {SWATCH_ROLES.map(({ key, label }) => {
          const cssVar = `--lh-tone-${tone}-${key}`;
          return (
            <div key={key} style={{ display: "grid", gap: "var(--lh-card-border-w)" }}>
              {/* Swatch keeps text outside so known low-contrast pairs never place text on the fill. */}
              <div
                aria-hidden="true"
                style={{
                  height: "var(--lh-topbar-h)",
                  borderRadius: "var(--lh-radius-md)",
                  border: "var(--lh-card-border-w) solid var(--lh-border-subtle)",
                  background: `var(${cssVar})`,
                }}
              />
              <span
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "var(--lh-type-caption2-size)",
                  fontWeight: "var(--lh-type-caption2-weight)",
                  color: "var(--lh-text-primary)",
                }}
              >
                {label}
              </span>
              <span
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "var(--lh-type-caption3-size)",
                  color: "var(--lh-text-secondary)",
                }}
              >
                {cssVar}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function ColorsPalette() {
  return (
    <div
      style={{
        display: "grid",
        gap: "var(--lh-page-pad)",
        maxWidth: "var(--lh-page-max)",
        margin: "0 auto",
      }}
    >
      <header style={{ display: "grid", gap: "var(--lh-card-border-w)" }}>
        <h1
          style={{
            margin: 0,
            fontFamily: "var(--font-display)",
            fontSize: "var(--lh-h2)",
            fontWeight: "var(--lh-heading-wt)",
            lineHeight: "var(--lh-type-h2-leading)",
            letterSpacing: "var(--lh-type-h2-tracking)",
            color: "var(--lh-text-primary)",
          }}
        >
          Colors
        </h1>
        <p
          style={{
            margin: 0,
            fontSize: "var(--lh-type-body2-size)",
            lineHeight: "var(--lh-type-body2-leading)",
            color: "var(--lh-text-secondary)",
          }}
        >
          Tone tokens and surface variables for the active skin and color scheme.
        </p>
      </header>

      <div style={{ display: "grid", gap: "var(--lh-page-pad)" }}>
        {TONES.map((tone) => (
          <ToneRow key={tone} tone={tone} />
        ))}
      </div>

      <section
        style={{
          display: "grid",
          gap: "var(--lh-page-pad)",
          padding: "var(--lh-page-pad)",
          background: "var(--lh-surface-card)",
          border: "var(--lh-card-border-w) solid var(--lh-card-border-c)",
          borderRadius: "var(--lh-radius-lg)",
          boxShadow: "var(--lh-card-shadow)",
        }}
      >
        <h2
          style={{
            margin: 0,
            fontFamily: "var(--font-body)",
            fontSize: "var(--lh-type-h5-size)",
            fontWeight: "var(--lh-type-h5-weight)",
            color: "var(--lh-text-primary)",
          }}
        >
          Surfaces &amp; Lines
        </h2>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
            gap: "var(--lh-page-pad)",
          }}
        >
          {SURFACES.map(({ name, label }) => (
            <div key={name} style={{ display: "grid", gap: "var(--lh-card-border-w)" }}>
              <div
                aria-hidden="true"
                style={{
                  height: "var(--lh-topbar-h)",
                  borderRadius: "var(--lh-radius-md)",
                  border: "var(--lh-card-border-w) solid var(--lh-border-subtle)",
                  background: `var(${name})`,
                }}
              />
              <span
                style={{
                  fontSize: "var(--lh-type-caption-size)",
                  fontWeight: "var(--lh-type-caption-weight)",
                  color: "var(--lh-text-primary)",
                }}
              >
                {label}
              </span>
              <span
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "var(--lh-type-caption3-size)",
                  color: "var(--lh-text-secondary)",
                }}
              >
                {name}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

const meta: Meta = {
  title: "Tokens/Colors",
  component: ColorsPalette,
};

export default meta;

type Story = StoryObj;

export const Palette: Story = {};
