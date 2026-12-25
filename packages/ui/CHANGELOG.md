# @lcdkhoa/ui

## 0.3.0

### Minor Changes

- b25754b: `ModernChip` can be a link: pass `href`, with `target` and `rel` when needed. It uses the `LinkComponent` of the provider. A chip with `href` cannot have `onDelete`, and `selected` only changes how it looks. `ModernChipProps` is now a union type, so an `interface` can no longer extend it; use `type X = ModernChipProps & { … }`. `Omit`, `Pick` and `Partial` of it no longer fit the component when they keep `onClick`, or `href` together with `onDelete`; wrap the whole type instead, or list the props your wrapper takes.

  `ModernDialog` has `fullScreen`, which covers the screen at every width, and `hideHeader`, which removes the header bar. The title still names the dialog, and the content must have its own visible close button.

  `ModernEmptyState` has `headingLevel` (2 to 6), which renders the title as a heading. Without it the title stays a paragraph.

  New icons: `MailIcon`, `ShareIcon`, `LinkIcon`, `UnlockIcon`, `ShieldIcon`, `RewindIcon`, `FastForwardIcon`, `InboxIcon`.

- 1a74843: `ModernPopover` takes `anchor`, a ref to the element the panel is placed against instead of the trigger. `width="anchor"` makes the panel as wide as that element. Without these props nothing changes.
- 59b12cb: Let a skin declare its own type scale through the optional `Skin.type` (new types `SkinTypeScale`, `TypeRole`, and `TypeRoleSpec`). A valid `typeRatio` in a shape patch still wins over the skin's heading sizes and weights.

  `ink-mist` now declares its scale: larger headings (`h1` 3rem down to `h6` 1.25rem) with `h2` to `h4` now at weight 700, and slightly smaller body text (`body1` 1.0625rem to 1rem, `body3` 0.8125rem to 0.75rem; `body2` keeps its size). Line height and letter spacing change for most of these roles too, so text on `ink-mist` may wrap differently. The other six skins keep every existing value.

  Add the `overline` role (`--lh-type-overline-*`), and the `overline` and `button` variants to `ModernText`.

  Add one entry per skin, such as `@lcdkhoa/design-tokens/skins/ink-mist`, so an app can import a single skin without the other six.

### Patch Changes

- Updated dependencies [59b12cb]
  - @lcdkhoa/design-tokens@0.3.0

## 0.2.0

### Minor Changes

- c62487d: Add `ModernTooltip`, `ModernAccordion`, `ModernAvatar`, `ModernSpinner`, `ModernProgressBar`, and eight icons (`SunIcon`, `MoonIcon`, `PhoneIcon`, `MapPinIcon`, `PrinterIcon`, `SaveIcon`, `VolumeIcon`, `VolumeOffIcon`).

  Support wrapping a `ModernMenu` or `ModernPopover` trigger button in `ModernTooltip`.

  Add the required `progress` message key ("Tiến độ" / "Progress") to `ModernMessages`. Apps passing a full `messages` object must add this key.

- Add `ModernToggleGroup`, `ModernSlider` and `ModernDrawer`.

  `ModernSlider` calls `onCommit` when the pointer is released after any change, and after each keyboard change. It always runs after `onChange`.

### Patch Changes

- @lcdkhoa/design-tokens@0.2.0

## 0.1.1

### Patch Changes

- A `ModernPopover` or `ModernMenu` that is open when its dialog or drawer mounts is now painted above it.
- Focus set with `focus()` in a child's `useEffect` now stays there when a dialog or drawer opens on top of another.
- The next press outside a `ModernPopover` is no longer ignored after a menu or select inside it closes.
- @lcdkhoa/design-tokens@0.1.1

## 0.1.0

First release of the shared React 19 component library for the `lcdkhoa` ecosystem, styled with CSS custom properties from `@lcdkhoa/design-tokens`.

### Components

- **Provider & icons:** `ModernUIProvider`, separate icon entry `@lcdkhoa/ui/icons`.
- **Actions & status:** `ModernButton`, `ModernIconButton`, `ModernChip`, `ModernNumberBadge`, `ModernAlert`, `ModernEmptyState`, `ModernSaveStatus`, `ModernCopyButton`, `ModernShareButton`, `ModernHelpTooltip`.
- **Form controls:** `ModernField`, `ModernTextField`, `ModernCheckbox`, `ModernRadio`, `ModernRadioGroup`, `ModernToggle`, `ModernSearchBar`, `ModernDropzone`, `ModernSelect`, `ModernDateTimePicker`.
- **Overlays & menus:** `ModernMenu`, `ModernImportButton`, `ModernPopover`, `ModernSnackbar`, `ModernLoadingOverlay`, `ModernDialog`, `ModernFormDrawer`, `ModernDrawerSection`.
- **Typography, surfaces & layout:** `ModernText`, `ModernSkeleton`, `ModernPanel`, `ModernGroupCard`, `ModernMarginRow`, `ModernStubCard`, `ModernStatStrip`, `ModernStat`, `ModernBreadcrumb`, `ModernPageHeader`, `ModernPageContainer`, `ModernAppPage`, `ModernLazyBoundary`.
- **Data display & filtering:** `ModernTabs`, `ModernPagination`, `ModernTable`, `ModernFilter`.

### Getting started

- **Peer dependencies:** `react` `^19` and `react-dom` `^19`. Install `@lcdkhoa/design-tokens` alongside `@lcdkhoa/ui`.
- **Stylesheets:** import `@lcdkhoa/design-tokens/css/all.css` (or a single skin file) and either `@lcdkhoa/ui/styles.css` (unlayered) or `@lcdkhoa/ui/styles.layer.css` (`@layer lcdkhoa` for Tailwind CSS v4).
- **Provider:** wrap your app in `ModernUIProvider` to configure `locale` (`"vi"` | `"en"`, default `"vi"`), `messages` (including optional `pagination`, `filter`, and `dateTimePicker` overrides), `LinkComponent`, `navigate`, and `portalContainer`. In Next.js App Router, render `ModernUIProvider` inside a `"use client"` wrapper when passing `LinkComponent`.
- **Package imports:** every component is exported from both `@lcdkhoa/ui` and its own subpath (for example `@lcdkhoa/ui/ModernButton`), except `ModernDrawerSection` (exported from `@lcdkhoa/ui/ModernFormDrawer`) and `ModernStat` (exported from `@lcdkhoa/ui/ModernStatStrip`). Icons live only in `@lcdkhoa/ui/icons`.
