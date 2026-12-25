---
"@lcdkhoa/design-tokens": minor
"@lcdkhoa/ui": minor
---

Let a skin declare its own type scale through the optional `Skin.type` (new types `SkinTypeScale`, `TypeRole`, and `TypeRoleSpec`). A valid `typeRatio` in a shape patch still wins over the skin's heading sizes and weights.

`ink-mist` now declares its scale: larger, bolder headings (`h1` 3rem down to `h6` 1.25rem) and slightly smaller body text (`body1` 1.0625rem to 1rem, `body3` 0.8125rem to 0.75rem; `body2` keeps its size). Apps on `ink-mist` will see text sizes change. The other six skins keep every existing value.

Add the `overline` role (`--lh-type-overline-*`), and the `overline` and `button` variants to `ModernText`.

Add one entry per skin, such as `@lcdkhoa/design-tokens/skins/ink-mist`, so an app can import a single skin without the other six.
