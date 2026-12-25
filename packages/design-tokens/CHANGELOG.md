# @lcdkhoa/design-tokens

## 0.3.0

### Minor Changes

- 59b12cb: Let a skin declare its own type scale through the optional `Skin.type` (new types `SkinTypeScale`, `TypeRole`, and `TypeRoleSpec`). A valid `typeRatio` in a shape patch still wins over the skin's heading sizes and weights.

  `ink-mist` now declares its scale: larger headings (`h1` 3rem down to `h6` 1.25rem) with `h2` to `h4` now at weight 700, and slightly smaller body text (`body1` 1.0625rem to 1rem, `body3` 0.8125rem to 0.75rem; `body2` keeps its size). Line height and letter spacing change for most of these roles too, so text on `ink-mist` may wrap differently. The other six skins keep every existing value.

  Add the `overline` role (`--lh-type-overline-*`), and the `overline` and `button` variants to `ModernText`.

  Add one entry per skin, such as `@lcdkhoa/design-tokens/skins/ink-mist`, so an app can import a single skin without the other six.

## 0.2.0

No changes in this release.

## 0.1.1

No changes in this release.

## 0.1.0

First release of the shared design tokens, skins, CSS variables, and Tailwind CSS v4 preset for the `lcdkhoa` ecosystem.

### What's included

- **Skins:** `nha-nho` (default, light), `hoc-vui` (light), `hop-mau` (light), `muc-tim` (light), `bang-xanh` (light), `tia-sang` (light), and `ink-mist` (light and dark).
- **CSS outputs:** `@lcdkhoa/design-tokens/css/all.css`, per-skin files under `@lcdkhoa/design-tokens/css/<id>.css`, and the Tailwind CSS v4 preset `@lcdkhoa/design-tokens/tailwind.css`.
- **Variables:** semantic color tones (`--lh-tone-<tone>-*`), surface and text roles, typography scale, shape presets, foil gradients (`--lh-foil-primary`, `--lh-foil-warning`), elevation and shadow tokens (`--lh-elevation-3`, `--lh-elevation-6`, `--lh-elevation-8`, `--lh-elevation-16`, `--lh-shadow-dialog`, `--lh-shadow-toast`), input borders (`--lh-input-border`), and z-index layers (`--lh-z-drawer`, `--lh-z-popup`, `--lh-z-overlay`, `--lh-z-toast`, `--lh-z-tooltip`).
- **JavaScript / TypeScript API:** `SKIN_IDS`, `SKINS`, `DEFAULT_SKIN_ID`, `getSkin`, `isSkinId`, `resolveScheme`, `skinCssVars`, `skinCss`, `shapeCssVars`, `frameCssVars`, `typeCssVars`, `resolveShape`, `buildPagePattern`, and OKLCH color helpers.

### Getting started

- Zero runtime dependencies and zero peer dependencies.
- Import `@lcdkhoa/design-tokens/css/all.css` (or a single skin file) and set `data-lh-skin` (and `data-lh-scheme="dark"` for `ink-mist`) on `<html>` or any subtree wrapper.
- See the package README for font variable setup and Tailwind CSS v4 usage.
