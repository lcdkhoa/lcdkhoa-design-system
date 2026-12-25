---
"@lcdkhoa/design-tokens": minor
"@lcdkhoa/ui": minor
---

Let a skin declare its own type scale through the optional `Skin.type` (new types `SkinTypeScale`, `TypeRole`, and `TypeRoleSpec`). A valid `typeRatio` in a shape patch still wins over the skin's heading sizes and weights.

`ink-mist` now declares its scale: larger headings (`h1` 3rem down to `h6` 1.25rem) with `h2` to `h4` now at weight 700, and slightly smaller body text (`body1` 1.0625rem to 1rem, `body3` 0.8125rem to 0.75rem; `body2` keeps its size). Line height and letter spacing change for most of these roles too, so text on `ink-mist` may wrap differently. The other six skins keep every existing value.

Add the `overline` role (`--lh-type-overline-*`), and the `overline` and `button` variants to `ModernText`.

Add one entry per skin, such as `@lcdkhoa/design-tokens/skins/ink-mist`, so an app can import a single skin without the other six.
