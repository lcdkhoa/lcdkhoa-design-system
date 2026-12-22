# @lcdkhoa/design-tokens

Design tokens, color ramps, typography scale, shape presets, and multi-skin CSS variables shared across the lcdkhoa ecosystem. Zero runtime dependencies and zero peer dependencies.

## Installation

```bash
npm install @lcdkhoa/design-tokens
```

## Available skins

- `nha-nho` (default, light only)
- `hoc-vui` (light only)
- `hop-mau` (light only)
- `muc-tim` (light only)
- `bang-xanh` (light only)
- `tia-sang` (light only)
- `ink-mist` (light and dark)

## Usage

Import either a single skin stylesheet or all skins:

```css
@import "@lcdkhoa/design-tokens/css/nha-nho.css";
/* or */
@import "@lcdkhoa/design-tokens/css/all.css";
```

Activate a skin by setting `data-lh-skin` on `<html>` (or on any subtree wrapper):

```html
<html data-lh-skin="nha-nho">
  ...
</html>
```

### Dark mode

Skins that define a dark scheme (currently `ink-mist`) switch when `data-lh-scheme="dark"` is set alongside `data-lh-skin`:

```html
<html data-lh-skin="ink-mist" data-lh-scheme="dark">
  ...
</html>
```

Light-only skins stay light even when `data-lh-scheme="dark"` is present.

### Tailwind CSS v4

Import the preset after Tailwind to map `--lh-*` tokens into `@theme inline` utilities:

```css
@import "tailwindcss";
@import "@lcdkhoa/design-tokens/css/all.css";
@import "@lcdkhoa/design-tokens/tailwind.css";
```

### Fonts

This package does not bundle or fetch webfonts. It references CSS variables such as `--font-bricolage`, `--font-bevn`, `--font-plex-mono`, `--font-playfair`, `--font-montserrat`, and `--font-jetbrains-mono`, with `:where(:root)` fallbacks to each font family name. Load the fonts you need in your app (for example via `next/font` or `@fontsource/*`).

### JavaScript / TypeScript API

```ts
import { getSkin, resolveScheme, skinCss, skinCssVars, SKIN_IDS } from "@lcdkhoa/design-tokens";

const skin = getSkin("ink-mist");
const scheme = resolveScheme(skin, "dark");
const vars = skinCssVars(skin, { scheme });
const css = skinCss(skin);
```

## License

MIT
