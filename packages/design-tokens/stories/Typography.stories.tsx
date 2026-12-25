import type { Meta, StoryObj } from "@storybook/react-vite";

const SAMPLE = "Ngôi nhà nhỏ dưới tán cây, ầm ĩ tiếng ve";

const HEADINGS = [
  {
    role: "h1",
    size: "--lh-h1",
    weight: "--lh-heading-wt-1",
    leading: "--lh-type-h1-leading",
    tracking: "--lh-type-h1-tracking",
  },
  {
    role: "h2",
    size: "--lh-h2",
    weight: "--lh-heading-wt",
    leading: "--lh-type-h2-leading",
    tracking: "--lh-type-h2-tracking",
  },
  {
    role: "h3",
    size: "--lh-h3",
    weight: "--lh-heading-wt",
    leading: "--lh-type-h3-leading",
    tracking: "--lh-type-h3-tracking",
  },
  {
    role: "h4",
    size: "--lh-h4",
    weight: "--lh-heading-wt",
    leading: "--lh-type-h4-leading",
    tracking: "--lh-type-h4-tracking",
  },
] as const;

const TYPE_ROLES = [
  "h5",
  "h6",
  "body1",
  "body2",
  "body3",
  "subtitle1",
  "subtitle2",
  "button",
  "overline",
  "caption",
  "caption1",
  "caption2",
  "caption3",
] as const;

function TypographyScale() {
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
          Typography
        </h1>
        <p
          style={{
            margin: 0,
            fontSize: "var(--lh-type-body2-size)",
            lineHeight: "var(--lh-type-body2-leading)",
            color: "var(--lh-text-secondary)",
          }}
        >
          Display headings and body/utility roles using the active skin font stacks.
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
        {HEADINGS.map(({ role, size, weight, leading, tracking }) => (
          <div
            key={role}
            style={{
              display: "grid",
              gap: "var(--lh-card-border-w)",
              paddingBottom: "var(--lh-page-pad)",
              borderBottom: "var(--lh-card-border-w) solid var(--lh-border-subtle)",
            }}
          >
            <span
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: "var(--lh-type-caption2-size)",
                color: "var(--lh-text-secondary)",
              }}
            >
              {role} ({size})
            </span>
            <p
              style={{
                margin: 0,
                fontFamily: "var(--font-display)",
                fontSize: `var(${size})`,
                fontWeight: `var(${weight})`,
                lineHeight: `var(${leading})`,
                letterSpacing: `var(${tracking})`,
                color: "var(--lh-text-primary)",
              }}
            >
              {SAMPLE}
            </p>
          </div>
        ))}

        {TYPE_ROLES.map((role) => (
          <div
            key={role}
            style={{
              display: "grid",
              gap: "var(--lh-card-border-w)",
              paddingBottom: "var(--lh-page-pad)",
              borderBottom: "var(--lh-card-border-w) solid var(--lh-border-subtle)",
            }}
          >
            <span
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: "var(--lh-type-caption2-size)",
                color: "var(--lh-text-secondary)",
              }}
            >
              {role} (--lh-type-{role}-*)
            </span>
            <p
              style={{
                margin: 0,
                fontFamily:
                  role === "caption3"
                    ? "var(--font-mono)"
                    : role === "h5" || role === "h6"
                      ? "var(--font-display)"
                      : "var(--font-body)",
                fontSize: `var(--lh-type-${role}-size)`,
                fontWeight: `var(--lh-type-${role}-weight)`,
                lineHeight: `var(--lh-type-${role}-leading)`,
                letterSpacing: `var(--lh-type-${role}-tracking)`,
                textTransform: role === "overline" ? "uppercase" : undefined,
                color: "var(--lh-text-primary)",
              }}
            >
              {SAMPLE}
            </p>
          </div>
        ))}

        <div style={{ display: "grid", gap: "var(--lh-card-border-w)" }}>
          <span
            style={{
              fontFamily: "var(--font-mono)",
              fontSize: "var(--lh-type-caption2-size)",
              color: "var(--lh-text-secondary)",
            }}
          >
            mono (--font-mono)
          </span>
          <p
            style={{
              margin: 0,
              fontFamily: "var(--font-mono)",
              fontSize: "var(--lh-type-body2-size)",
              lineHeight: "var(--lh-type-body2-leading)",
              color: "var(--lh-text-primary)",
            }}
          >
            {SAMPLE}
          </p>
        </div>
      </section>
    </div>
  );
}

const meta: Meta = {
  title: "Tokens/Typography",
  component: TypographyScale,
};

export default meta;

type Story = StoryObj;

export const Scale: Story = {};
