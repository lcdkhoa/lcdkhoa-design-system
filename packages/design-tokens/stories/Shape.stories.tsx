import type { Meta, StoryObj } from "@storybook/react-vite";

const RADII = [
  { name: "--lh-radius-xs", label: "xs" },
  { name: "--lh-radius-sm", label: "sm" },
  { name: "--lh-radius-md", label: "md" },
  { name: "--lh-radius-lg", label: "lg" },
  { name: "--lh-radius-xl", label: "xl" },
  { name: "--lh-radius-pill", label: "pill" },
  { name: "--lh-radius-btn", label: "btn" },
  { name: "--lh-radius-chip", label: "chip" },
] as const;

function ShapeTokensView() {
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
          Shape
        </h1>
        <p
          style={{
            margin: 0,
            fontSize: "var(--lh-type-body2-size)",
            lineHeight: "var(--lh-type-body2-leading)",
            color: "var(--lh-text-secondary)",
          }}
        >
          Border radius, border stroke, card elevation, and button shadow for the active skin.
        </p>
      </header>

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
          Radii
        </h2>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
            gap: "var(--lh-page-pad)",
          }}
        >
          {RADII.map(({ name, label }) => (
            <div key={name} style={{ display: "grid", gap: "var(--lh-card-border-w)" }}>
              <div
                aria-hidden="true"
                style={{
                  height: "var(--lh-topbar-h)",
                  borderRadius: `var(${name})`,
                  border: "var(--lh-card-border-w) solid var(--lh-card-border-c)",
                  background: "var(--lh-surface-raised)",
                }}
              />
              <span
                style={{
                  fontFamily: "var(--font-mono)",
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

      <section
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "var(--lh-page-pad)",
        }}
      >
        <div
          style={{
            padding: "var(--lh-page-pad)",
            background: "var(--lh-card-bg)",
            border: "var(--lh-card-border-w) solid var(--lh-card-border-c)",
            borderRadius: "var(--lh-radius-lg)",
            boxShadow: "var(--lh-card-shadow)",
            display: "grid",
            gap: "var(--lh-card-border-w)",
          }}
        >
          <span
            style={{
              fontFamily: "var(--font-body)",
              fontSize: "var(--lh-type-h6-size)",
              fontWeight: "var(--lh-type-h6-weight)",
              color: "var(--lh-text-primary)",
            }}
          >
            Card surface
          </span>
          <span
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "var(--lh-type-caption3-size)",
              color: "var(--lh-text-secondary)",
            }}
          >
            --lh-card-bg / --lh-card-border-w / --lh-card-shadow
          </span>
        </div>

        <div
          style={{
            padding: "var(--lh-page-pad)",
            background: "var(--lh-surface-card)",
            border: "var(--lh-card-border-w) solid var(--lh-card-border-c)",
            borderRadius: "var(--lh-radius-lg)",
            display: "grid",
            gap: "var(--lh-page-pad)",
            alignContent: "start",
          }}
        >
          <span
            style={{
              fontFamily: "var(--font-body)",
              fontSize: "var(--lh-type-h6-size)",
              fontWeight: "var(--lh-type-h6-weight)",
              color: "var(--lh-text-primary)",
            }}
          >
            Button shadow
          </span>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              minHeight: "var(--lh-control-h)",
              paddingInline: "var(--lh-page-pad)",
              background: "var(--lh-tone-primary-fill)",
              color: "var(--lh-tone-primary-on)",
              borderRadius: "var(--lh-radius-btn)",
              boxShadow: "var(--lh-shadow-btn)",
              fontSize: "var(--lh-type-button-size)",
              fontWeight: "var(--lh-type-button-weight)",
              justifySelf: "start",
            }}
          >
            Primary action
          </div>
        </div>
      </section>
    </div>
  );
}

const meta: Meta = {
  title: "Tokens/Shape",
  component: ShapeTokensView,
};

export default meta;

type Story = StoryObj;

export const Overview: Story = {};
