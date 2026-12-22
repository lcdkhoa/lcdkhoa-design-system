// Typography scale variables for body and utility text roles.
// Headings h1-h4 are emitted by shapeCssVars so they respond to typeRatio.

interface TypeRoleSpec {
  size: string;
  weight: string;
  leading: string;
  tracking: string;
}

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

/** Emits `--lh-type-<role>-{size,weight,leading,tracking}` for all 12 non-display text roles. */
export function typeCssVars(): Record<string, string> {
  const vars: Record<string, string> = {};
  for (const [role, spec] of Object.entries(TYPE_ROLES)) {
    vars[`--lh-type-${role}-size`] = spec.size;
    vars[`--lh-type-${role}-weight`] = spec.weight;
    vars[`--lh-type-${role}-leading`] = spec.leading;
    vars[`--lh-type-${role}-tracking`] = spec.tracking;
  }
  return vars;
}
