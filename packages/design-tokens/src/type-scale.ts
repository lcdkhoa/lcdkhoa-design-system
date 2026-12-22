// Typography scale variables for body, utility, and heading text roles.
// Headings h1-h4 keep size and weight in shapeCssVars so they respond to typeRatio;
// this module emits their leading and tracking alongside the 12 non-display roles.
//
// Font and weight mapping per role:
//   h1           var(--font-display), weight var(--lh-heading-wt-1)
//   h2-h4        var(--font-display), weight var(--lh-heading-wt)
//   caption3     var(--font-mono)
//   h5, h6,
//   body1-body3,
//   subtitle1-2,
//   button,
//   caption,
//   caption1-2   var(--font-body)

interface TypeRoleSpec {
  size: string;
  weight: string;
  leading: string;
  tracking: string;
}

const HEADING_METRICS: Record<string, Pick<TypeRoleSpec, "leading" | "tracking">> = {
  h1: { leading: "1.15", tracking: "-0.015em" },
  h2: { leading: "1.2", tracking: "-0.01em" },
  h3: { leading: "1.25", tracking: "-0.005em" },
  h4: { leading: "1.3", tracking: "normal" },
};

const TYPE_ROLES: Record<string, TypeRoleSpec> = {
  h5: { size: "1.125rem", weight: "700", leading: "1.4", tracking: "normal" },
  h6: { size: "1rem", weight: "700", leading: "1.5", tracking: "normal" },
  body1: { size: "1.0625rem", weight: "400", leading: "1.75", tracking: "0em" },
  body2: { size: "0.9375rem", weight: "400", leading: "1.7", tracking: "0em" },
  body3: { size: "0.8125rem", weight: "400", leading: "1.6", tracking: "normal" },
  subtitle1: { size: "1.0625rem", weight: "600", leading: "1.6", tracking: "normal" },
  subtitle2: { size: "0.875rem", weight: "600", leading: "1.5", tracking: "normal" },
  button: { size: "0.9375rem", weight: "700", leading: "1.4", tracking: "0.01em" },
  caption: { size: "0.8125rem", weight: "600", leading: "1.4", tracking: "normal" },
  caption1: { size: "0.8125rem", weight: "700", leading: "1.4", tracking: "0.02em" },
  caption2: { size: "0.6875rem", weight: "600", leading: "1.4", tracking: "0.04em" },
  caption3: { size: "0.625rem", weight: "500", leading: "1.4", tracking: "0.06em" },
};

/**
 * Emits `--lh-type-<role>-{leading,tracking}` for h1-h4 and
 * `--lh-type-<role>-{size,weight,leading,tracking}` for all 12 non-display text roles.
 */
export function typeCssVars(): Record<string, string> {
  const vars: Record<string, string> = {};
  for (const [role, spec] of Object.entries(HEADING_METRICS)) {
    vars[`--lh-type-${role}-leading`] = spec.leading;
    vars[`--lh-type-${role}-tracking`] = spec.tracking;
  }
  for (const [role, spec] of Object.entries(TYPE_ROLES)) {
    vars[`--lh-type-${role}-size`] = spec.size;
    vars[`--lh-type-${role}-weight`] = spec.weight;
    vars[`--lh-type-${role}-leading`] = spec.leading;
    vars[`--lh-type-${role}-tracking`] = spec.tracking;
  }
  return vars;
}
