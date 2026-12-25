---
"@lcdkhoa/ui": minor
---

`ModernChip` can be a link: pass `href`, with `target` and `rel` when needed. It uses the `LinkComponent` of the provider. A chip with `href` cannot have `onDelete`, and `selected` only changes how it looks. `ModernChipProps` is now a union type, so an `interface` can no longer extend it; use `type X = ModernChipProps & { … }`. `Omit`, `Pick` and `Partial` of it no longer fit the component when they keep `onClick`, or `href` together with `onDelete`; wrap the whole type instead, or list the props your wrapper takes.

`ModernDialog` has `fullScreen`, which covers the screen at every width, and `hideHeader`, which removes the header bar. The title still names the dialog, and the content must have its own visible close button.

`ModernEmptyState` has `headingLevel` (2 to 6), which renders the title as a heading. Without it the title stays a paragraph.

New icons: `MailIcon`, `ShareIcon`, `LinkIcon`, `UnlockIcon`, `ShieldIcon`, `RewindIcon`, `FastForwardIcon`, `InboxIcon`.
