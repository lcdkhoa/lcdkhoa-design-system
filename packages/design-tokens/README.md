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

Setting `data-lh-skin` only defines CSS custom properties — it does not paint the surface, text color, or base font. Apply them in your app stylesheet:

```css
[data-lh-skin] {
  background: var(--lh-surface-page);
  color: var(--lh-text-primary);
  font-family: var(--font-body);
}
```

Set `--lh-*` tokens from one source only (either the shipped CSS file or `skinCssVars()`), because `[data-lh-skin]` and `:root` have equal specificity.

### Dark mode

Skins that define a dark scheme (currently `ink-mist`) switch when `data-lh-scheme="dark"` is set on the same element as `data-lh-skin`:

```html
<html data-lh-skin="ink-mist" data-lh-scheme="dark">
  ...
</html>
```

Light-only skins stay light even when `data-lh-scheme="dark"` is present. A nested element that sets `data-lh-skin` without `data-lh-scheme` is light.

### Tailwind CSS v4

Import the preset after Tailwind to map `--lh-*` tokens into `@theme inline` utilities:

```css
@import "tailwindcss";
@import "@lcdkhoa/design-tokens/css/all.css";
@import "@lcdkhoa/design-tokens/tailwind.css";
```

Note that this package's `--font-mono` replaces Tailwind's default `--font-mono`.

### Fonts

This package does not bundle or fetch webfonts. It references the following CSS variables with `:where(:root)` fallbacks to each family name. Load the fonts you need in your app (for example via `next/font` or `@fontsource/*`). When using `next/font`, place the generated font variable classes on the element that has `data-lh-skin` or on an ancestor of it.

| CSS variable            | Font family         |
| ----------------------- | ------------------- |
| `--font-bricolage`      | Bricolage Grotesque |
| `--font-bevn`           | Be Vietnam Pro      |
| `--font-plex-mono`      | IBM Plex Mono       |
| `--font-comfortaa`      | Comfortaa           |
| `--font-baloo2`         | Baloo 2             |
| `--font-nunito`         | Nunito              |
| `--font-literata`       | Literata            |
| `--font-roboto-slab`    | Roboto Slab         |
| `--font-space-grotesk`  | Space Grotesk       |
| `--font-playfair`       | Playfair Display    |
| `--font-montserrat`     | Montserrat          |
| `--font-jetbrains-mono` | JetBrains Mono      |

### Typography font mapping

| Role                                                                                       | Font variable         | Heading weight variable |
| ------------------------------------------------------------------------------------------ | --------------------- | ----------------------- |
| `h1`                                                                                       | `var(--font-display)` | `--lh-heading-wt-1`     |
| `h2`–`h4`                                                                                  | `var(--font-display)` | `--lh-heading-wt`       |
| `h5`, `h6`                                                                                 | `var(--font-display)` | —                       |
| `caption3`                                                                                 | `var(--font-mono)`    | —                       |
| `body1`–`body3`, `subtitle1`, `subtitle2`, `button`, `overline`, `caption`, `caption1`–`2` | `var(--font-body)`    | —                       |

### JavaScript / TypeScript API

```ts
import { getSkin, resolveScheme, skinCss, skinCssVars, SKIN_IDS } from "@lcdkhoa/design-tokens";

const skin = getSkin("ink-mist");
const scheme = resolveScheme(skin, "dark");
const vars = skinCssVars(skin, { scheme });
const css = skinCss(skin);
```

To import a single skin without pulling in the other six:

```ts
import inkMist from "@lcdkhoa/design-tokens/skins/ink-mist";
```

## License

MIT
