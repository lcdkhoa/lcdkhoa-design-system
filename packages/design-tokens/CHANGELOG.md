# @lcdkhoa/design-tokens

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
