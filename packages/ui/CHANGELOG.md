# @lcdkhoa/ui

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
