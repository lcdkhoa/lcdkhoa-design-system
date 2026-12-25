# `@lcdkhoa/ui`

Shared React 19 UI components and icons for the `lcdkhoa` ecosystem. Styled strictly with CSS custom properties from `@lcdkhoa/design-tokens`, with zero runtime dependency on MUI, Emotion, or Tailwind.

## Install

```bash
npm install @lcdkhoa/ui @lcdkhoa/design-tokens react react-dom
```

## Enable a skin

Set `data-lh-skin` and `data-lh-scheme` on the root element (or any subtree):

```html
<html lang="vi" data-lh-skin="nha-nho" data-lh-scheme="light"></html>
```

Load the token stylesheet and the UI stylesheet:

- **`@lcdkhoa/ui/styles.css`** — unlayered styles (use this when your app does not use CSS cascade layers).
- **`@lcdkhoa/ui/styles.layer.css`** — identical rules wrapped inside `@layer lcdkhoa { ... }` (use this with Tailwind v4 or custom cascade layers).

### Tailwind v4 layer order

Declare the cascade layer order **before** importing Tailwind so utility classes can override component styles cleanly:

```css
@layer theme, base, lcdkhoa, components, utilities;
@import "tailwindcss";
@import "@lcdkhoa/design-tokens/css/all.css";
@import "@lcdkhoa/ui/styles.layer.css";
```

## `ModernUIProvider`

Wrap your app to configure `locale` (`"vi" | "en"`, default `"vi"`), message overrides (including the optional `messages.pagination` and `messages.filter` groups, merged key by key across nested providers), `LinkComponent`, and `navigate` (default `window.location.assign`, used by link-mode `ModernPagination` when changing page size):

```tsx
import { ModernUIProvider } from "@lcdkhoa/ui";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <ModernUIProvider
      locale="en"
      messages={{ close: "Dismiss", pagination: { next: "Next page" }, filter: { apply: "Done" } }}
    >
      {children}
    </ModernUIProvider>
  );
}
```

### Passing `next/link` in Next.js App Router

`ModernUIProvider` is a Client Component (it uses React context). In Next.js App Router, React Server Components **cannot pass a function prop (`LinkComponent={Link}`) directly** from a Server Component `app/layout.tsx` to a Client Component — doing so fails prerendering with:

> `Functions cannot be passed directly to Client Components unless you explicitly expose it by marking it with "use server".`

Instead, import `Link` from `"next/link"` inside a small `"use client"` wrapper and render that wrapper in `app/layout.tsx`:

```tsx
// app/providers.tsx
"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { ModernUIProvider } from "@lcdkhoa/ui";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ModernUIProvider locale="vi" LinkComponent={Link}>
      {children}
    </ModernUIProvider>
  );
}
```

```tsx
// app/layout.tsx (Server Component)
import type { ReactNode } from "react";
import { Providers } from "./providers";
import "./globals.css";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="vi" data-lh-skin="nha-nho" data-lh-scheme="light">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
```

### `portalContainer` (native modal `<dialog>`)

Floating layers (such as tooltips) render into `document.body` by default. Inside a native modal `<dialog>`, pass the dialog element via a **state callback ref** (not a `useRef` object, which is `null` on the first render and never triggers a re-render) and open it with `showModal()`.

The container must not create a containing block for `position: fixed` elements (no `transform`, `filter`, `perspective`, `backdrop-filter`, `contain`, or `will-change` on it or its ancestors); otherwise the overlay covers only the container and a click outside it will not close the dialog.

```tsx
"use client";

import { useEffect, useState } from "react";
import { ModernHelpTooltip, ModernUIProvider } from "@lcdkhoa/ui";

export function ModalExample() {
  const [dialog, setDialog] = useState<HTMLDialogElement | null>(null);

  useEffect(() => {
    if (dialog && !dialog.open) {
      dialog.showModal();
    }
  }, [dialog]);

  return (
    <dialog ref={setDialog}>
      <ModernUIProvider portalContainer={dialog}>
        <ModernHelpTooltip title="Visible inside the modal top layer." />
      </ModernUIProvider>
    </dialog>
  );
}
```

## Components

Every component is available from the root entry `@lcdkhoa/ui` and from its own subpath (named exports only), except `ModernDrawerSection` (in `@lcdkhoa/ui/ModernFormDrawer`) and `ModernStat` (in `@lcdkhoa/ui/ModernStatStrip`):

- `ModernUIProvider` — `@lcdkhoa/ui/ModernUIProvider`
- `ModernButton` — `@lcdkhoa/ui/ModernButton`
- `ModernIconButton` — `@lcdkhoa/ui/ModernIconButton`
- `ModernChip` — `@lcdkhoa/ui/ModernChip`
- `ModernNumberBadge` — `@lcdkhoa/ui/ModernNumberBadge` (Server Component safe)
- `ModernAlert` — `@lcdkhoa/ui/ModernAlert`
- `ModernEmptyState` — `@lcdkhoa/ui/ModernEmptyState` (Server Component safe)
- `ModernSaveStatus` — `@lcdkhoa/ui/ModernSaveStatus`
- `ModernCopyButton` — `@lcdkhoa/ui/ModernCopyButton`
- `ModernShareButton` — `@lcdkhoa/ui/ModernShareButton`
- `ModernHelpTooltip` — `@lcdkhoa/ui/ModernHelpTooltip`
- `ModernField` — `@lcdkhoa/ui/ModernField`
- `ModernTextField` — `@lcdkhoa/ui/ModernTextField`
- `ModernCheckbox` — `@lcdkhoa/ui/ModernCheckbox`
- `ModernRadio` — `@lcdkhoa/ui/ModernRadio`
- `ModernRadioGroup` — `@lcdkhoa/ui/ModernRadioGroup`
- `ModernToggle` — `@lcdkhoa/ui/ModernToggle`
- `ModernSearchBar` — `@lcdkhoa/ui/ModernSearchBar`
- `ModernDropzone` — `@lcdkhoa/ui/ModernDropzone`
- `ModernSelect` — `@lcdkhoa/ui/ModernSelect`
- `ModernDateTimePicker` — `@lcdkhoa/ui/ModernDateTimePicker`
- `ModernMenu` — `@lcdkhoa/ui/ModernMenu`
- `ModernImportButton` — `@lcdkhoa/ui/ModernImportButton`
- `ModernPopover` — `@lcdkhoa/ui/ModernPopover`
- `ModernSnackbar` — `@lcdkhoa/ui/ModernSnackbar`
- `ModernLoadingOverlay` — `@lcdkhoa/ui/ModernLoadingOverlay`
- `ModernDialog` — `@lcdkhoa/ui/ModernDialog`
- `ModernFormDrawer` — `@lcdkhoa/ui/ModernFormDrawer`
- `ModernText` — `@lcdkhoa/ui/ModernText` (Server Component safe)
- `ModernSkeleton` — `@lcdkhoa/ui/ModernSkeleton` (Server Component safe)
- `ModernPanel` — `@lcdkhoa/ui/ModernPanel` (Server Component safe)
- `ModernGroupCard` — `@lcdkhoa/ui/ModernGroupCard` (Server Component safe)
- `ModernMarginRow` — `@lcdkhoa/ui/ModernMarginRow` (Server Component safe)
- `ModernStubCard` — `@lcdkhoa/ui/ModernStubCard` (Server Component safe)
- `ModernStatStrip` — `@lcdkhoa/ui/ModernStatStrip` (Server Component safe; also exports `ModernStat`)
- `ModernBreadcrumb` — `@lcdkhoa/ui/ModernBreadcrumb` (also exports `ModernCrumb`)
- `ModernPageHeader` — `@lcdkhoa/ui/ModernPageHeader` (Server Component safe)
- `ModernPageContainer` — `@lcdkhoa/ui/ModernPageContainer` (Server Component safe)
- `ModernAppPage` — `@lcdkhoa/ui/ModernAppPage` (Server Component safe)
- `ModernLazyBoundary` — `@lcdkhoa/ui/ModernLazyBoundary`
- `ModernTabs` — `@lcdkhoa/ui/ModernTabs`
- `ModernPagination` — `@lcdkhoa/ui/ModernPagination`
- `ModernTable` — `@lcdkhoa/ui/ModernTable`
- `ModernFilter` — `@lcdkhoa/ui/ModernFilter`
- `ModernSpinner` — `@lcdkhoa/ui/ModernSpinner`
- `ModernProgressBar` — `@lcdkhoa/ui/ModernProgressBar`
- `ModernAvatar` — `@lcdkhoa/ui/ModernAvatar`
- `ModernAccordion` — `@lcdkhoa/ui/ModernAccordion`
- `ModernTooltip` — `@lcdkhoa/ui/ModernTooltip`
- `ModernToggleGroup` — `@lcdkhoa/ui/ModernToggleGroup`
- `ModernSlider` — `@lcdkhoa/ui/ModernSlider`
- `ModernDrawer` — `@lcdkhoa/ui/ModernDrawer`

Icons are exported separately from `@lcdkhoa/ui/icons` so importing components never pulls the icon set.

## Form controls

On form controls (`ModernTextField`, `ModernCheckbox`, `ModernRadio`, `ModernRadioGroup`, `ModernToggle`, `ModernSearchBar`, `ModernDropzone`, `ModernSelect`, `ModernDateTimePicker`), **`className` and `style` apply to the outer element** while **`ref`, `id`, `name`, `data-*`, `aria-*`, and other native attributes go directly to the underlying control** (`<input>`, `<textarea>`, `<button>`, or `role="radiogroup"`). There are no `inputRef` or `inputProps` wrappers.

### Native `<form>` and `react-hook-form`

Named form controls (`ModernTextField`, `ModernCheckbox`, `ModernRadio`, `ModernRadioGroup`, `ModernToggle`, `ModernSelect`, `ModernDateTimePicker`) work uncontrolled in a native `<form>` (including `FormData` submission and native `reset()`) and with `react-hook-form`. `ModernDateTimePicker` submits local time strings (`yyyy-MM-dd`, `yyyy-MM-ddTHH:mm`, `HH:mm`), and `range` mode submits two hidden inputs with the same `name`. Override picker labels via `messages.dateTimePicker` on `ModernUIProvider`. `ModernSearchBar` is controlled-only (`value`/`onChange`) and `ModernDropzone` has no `name` prop. `ModernRadioGroup`'s `ref` follows `value`/`defaultValue` when enabled, otherwise the first enabled option.

```tsx
import { Controller, useForm } from "react-hook-form";
import { ModernCheckbox, ModernRadioGroup, ModernTextField, ModernToggle } from "@lcdkhoa/ui";

const { register, control, handleSubmit } = useForm({
  defaultValues: { title: "", visibility: "public", notify: false, agree: false },
});

<form onSubmit={handleSubmit(onSubmit)}>
  <ModernTextField label="Title" {...register("title", { required: true })} />
  <Controller
    name="visibility"
    control={control}
    render={({ field }) => (
      <ModernRadioGroup
        ref={field.ref}
        name={field.name}
        value={field.value}
        onChange={field.onChange}
        onBlur={field.onBlur}
        options={[
          { value: "public", label: "Public" },
          { value: "private", label: "Private" },
        ]}
      />
    )}
  />
  <ModernToggle label="Notify" {...register("notify")} />
  <ModernCheckbox label="Agree" {...register("agree")} />
</form>;
```

## Collapsed button labels

`ModernButton` accepts `collapseLabel`: below 600px, when `startIcon` is present, the label is visually hidden with screen-reader-only styles while keeping the button's accessible name, a 36px minimum width, and the full line height of its size.

- A tooltip does not name its button: give the button its own text or `aria-label`. For a disabled button (which emits no pointer events), wrap it in a `<span>`: `<ModernTooltip title="…"><span tabIndex={0}><ModernButton disabled>…</ModernButton></span></ModernTooltip>`.
- Combining a tooltip with a menu or popover: pass the tooltip inside `trigger` (`<ModernMenu trigger={<ModernTooltip title="…"><ModernIconButton … /></ModernTooltip>} />`). Wrapping `ModernMenu` inside `ModernTooltip` is not supported.

## Layout notes

- Inside a foil `ModernStubCard`, unfilled buttons (`secondary`, `ghost`), icon buttons, `ModernCopyButton`, and the focus ring adopt the foil's text colour. Nesting a `ModernStubCard` inside another `ModernStubCard` is not supported.
- Pass multiple actions to `ModernPanel` or `ModernPageHeader` as a fragment (`<>...</>`) so individual controls can wrap on narrow widths.

## `ModernChip` as a link

Pass `href` (with `target` and `rel` when needed) and the chip renders through the provider's `LinkComponent`. `target="_blank"` gets `rel="noopener noreferrer"` unless you set `rel`. A link chip cannot have `onDelete`, and `selected` only changes how it looks: a link is not a toggle, so it gets no `aria-pressed`.

## `asChild`

`ModernButton` and `ModernIconButton` support `asChild` to merge button styles, icons, loading spinners, and inert-state guards onto a single child element (such as a `<label>` or custom router link) without nesting interactive elements:

```tsx
import { ModernButton } from "@lcdkhoa/ui/ModernButton";

<ModernButton asChild buttonVariant="secondary">
  <label htmlFor="avatar-input">Upload photo</label>
</ModernButton>;
```

When `disabled` or `loading` is set with `asChild`, `onClick` is always removed; `href` is removed only from HTML elements such as `<a>`, `aria-disabled="true"` and `tabIndex={-1}` are applied, and `<a>` children receive `role="link"`. Component children (such as `next/link`) keep `href` and receive `pointer-events: none` via CSS.

If you wrap a `<label>` containing a file `<input>` with `asChild`, hide the input visually with `position: absolute` (not `fixed` or `display: none`) so it stays reachable by keyboard and the page scrolls to the button on Tab; the button root displays the focus ring via `:has(:focus-visible)`.

## `ModernSlider`

`ModernSlider` wraps a native `<input type="range">`. `onChange` is the DOM event and always runs before `onCommit(value)`. `onCommit(value)` runs once when the pointer is released after any `change` (even if the value returned to where the drag started), and immediately after `onChange` on keyboard or programmatic changes. Inside `ModernField`, `ModernSlider` still needs its own `aria-label` or `aria-labelledby`. Keep `formatValue` output short, because a wide label near the end of the track can extend past a narrow container while shown. To change the fill and thumb colour, override `--lh-tone-primary-fill` via `style` (for example `style={{ "--lh-tone-primary-fill": "var(--lh-tone-success-fill)" }}`).

## `ModernToggleGroup`

A surrounding `ModernField` names its own outer group, not the `radiogroup`, so `ModernToggleGroup` still needs its own `aria-label` or `aria-labelledby`.

## `ModernDrawer`

Clicking a link inside `ModernDrawer` does not close it automatically; call `onClose` from your link handler. To hide the drawer at a breakpoint, toggle `open` rather than hiding the frame with CSS, because the backdrop overlay stays mounted.

## Overlays

Overlay layers follow a fixed z-index order: dialog, drawer, and popups share `--lh-z-popup` (`1300`) and stack in the order they open (`--lh-z-drawer` `1200` is no longer read by any component and remains only as a token for apps), followed by overlay `1301`, toast `1400`, tooltip `1500`.

Default strings for overlays live on `ModernMessages`: `messages.locked` ("Đã khoá" / "Locked") and `messages.notifications` ("Thông báo" / "Notifications").

- **`ModernMenu`** — takes `trigger` and `items`. Items with `href` render as real links (`LinkComponent` when set). React events inside the menu do not reach the opener's parents; inside a clickable `ModernTable` row, the table already ignores clicks on interactive descendants and portals, so you do not need to call `event.stopPropagation()`. An app may safely open a dialog from `onSelect`.

```tsx
<ModernMenu
  trigger={<ModernButton>Actions</ModernButton>}
  items={[
    { key: "edit", label: "Edit", onSelect: () => openEditDialog() },
    { key: "docs", label: "Docs", href: "/docs" },
  ]}
/>
```

- **`ModernPopover`** — non-modal floating panel anchored to a `trigger`, ideal for filters, pickers, and notifications. An outside click whose propagation is stopped does not close an open popover; inside a clickable `ModernTable` row, the table already ignores clicks on interactive descendants and portals, so avoid calling `stopPropagation()`.

```tsx
<ModernPopover trigger={<ModernButton>Filters</ModernButton>} width={300}>
  <FilterForm />
</ModernPopover>
```

To place the panel under another element, such as the field that contains the trigger, pass a ref to it as `anchor`. `width="anchor"` makes the panel as wide as that element (or as the trigger when there is no `anchor`). The trigger still names the panel and gets focus back; pressing the anchor counts as an outside press.

- **`ModernSnackbar`** — controlled toast notification (`open` + `onClose` owned by the app). Changing a string `message` or `severity` restarts the countdown and re-announces the toast. A click elsewhere does not close it, so with `autoHideDuration={null}` also set `showClose`.

```tsx
<ModernSnackbar open={saved} severity="success" message="Saved." onClose={() => setSaved(false)} />
```

- **`ModernLoadingOverlay`** — blocks mouse and keyboard interaction behind it (`inert` plus capture-phase key handling) and restores focus when it closes.

```tsx
<ModernLoadingOverlay open={saving} label="Saving…" />
```

- **`ModernDialog`** — modal dialog using the shared modal shell. `onClose` only asks to close: if your app keeps `open={true}` (for example while saving), the dialog stays open unchanged. A child that calls `stopPropagation()` on an Escape `keydown` event keeps the dialog open (as `ModernSearchBar` does while it has text). Opening focuses the dialog frame unless a descendant has `autoFocus`, which receives initial focus instead. **Do not open MUI popups inside a library dialog** — the dialog blocks pointer events and holds focus, so move those popups to `@lcdkhoa/ui` first. Likewise, a library dialog opened next to an open MUI modal will not receive focus because MUI's focus trap wins: render it inside that MUI modal's children, or move the outer modal to `@lcdkhoa/ui` first.

```tsx
<ModernDialog
  open={open}
  onClose={() => {
    if (!saving) setOpen(false);
  }}
  title="Edit note"
  showClose
  footer={<ModernButton onClick={save}>Save</ModernButton>}
>
  <ModernTextField autoFocus label="Title" />
</ModernDialog>
```

`fullScreen` covers the screen at every width and wins over `maxWidth`, `width`, `height` and `fullScreenBelow`. `hideHeader` removes the header bar with its `icon` and `showClose` button; `title` still names the dialog for screen readers. With `hideHeader`, put your own visible close button in the content, because the library does not draw one.

- **`ModernFormDrawer`** — right-side drawer sharing the same modal rules as `ModernDialog` (`onClose` only asks, Escape respects `stopPropagation()`, `autoFocus` sets initial focus). Compose the body with `ModernDrawerSection`.

```tsx
<ModernFormDrawer
  open={open}
  onClose={() => setOpen(false)}
  title="Course details"
  footer={<ModernButton onClick={save}>Save</ModernButton>}
>
  <ModernDrawerSection title="Basic info">
    <ModernTextField label="Name" labelPlacement="above" />
  </ModernDrawerSection>
</ModernFormDrawer>
```

### `ModernTabs`

Passing `children` renders a single `role="tabpanel"` labelled by the active tab; omit `children` (or pass empty content) to render only the tab bar with no `aria-controls`. Keyboard navigation uses manual activation: Arrow keys, Home, and End move focus, and Enter or Space selects the tab.

### `ModernFilter`

Changes made inside the popup stay in a local draft until you click **Apply** (`onApply` receives active groups only; empty groups and blank `["custom", "", ""]` ranges are omitted). Closing the popup discards the draft. **Reset** calls `onApply({})` immediately and closes. Date range groups emit `["today"]`, `["yesterday"]`, `["7days"]`, `["30days"]`, or `["custom", "YYYY-MM-DD", "YYYY-MM-DD"]` in local time.

### `ModernTable`

`stickyHeader` only sticks inside the table scroll frame when `maxHeight` is also set; without `maxHeight` the table expands with the page and `stickyHeader` has no effect. Clickable rows (`onRowClick`) ignore events from interactive descendants, React portals (menus, popovers, dialogs opened from a cell), repeated key presses, and clicks while text intersecting the row is selected. The built-in pager renders whenever `paginated` is true, `basePath` is provided, and `total` (defaulting to `data.length`) is above `0` — including during loading and empty pages.

### `ModernPagination` with Next.js (`scroll={false}` and `navigate`)

`ModernPagination` does not expose a `scroll` prop. When a paged list sits below the top of a page and you want Next.js links to keep the scroll position, wrap that pager in a nested `ModernUIProvider` with a `LinkComponent` that sets `scroll={false}`:

```tsx
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ModernPagination, ModernUIProvider, type ModernLinkComponent } from "@lcdkhoa/ui";

const NoScrollLink: ModernLinkComponent = (props) => <Link scroll={false} {...props} />;

export function StudentsPager(props: { page: number; pageSize: number; total: number }) {
  const router = useRouter();
  return (
    <ModernUIProvider
      LinkComponent={NoScrollLink}
      navigate={(href) => router.push(href, { scroll: false })}
    >
      <ModernPagination
        {...props}
        basePath="/teach/students"
        pageSizeOptions={[10, 20, 50, 100]}
        defaultPageSize={10}
      />
    </ModernUIProvider>
  );
}
```
