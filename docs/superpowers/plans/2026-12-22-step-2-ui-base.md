# Bước 2: gói `@lcdkhoa/ui`, bộ icon và 9 component — Implementation Plan

> **For agentic workers:** làm lần lượt từng task, mỗi task một commit. Đọc `AGENTS.md` và `docs/agent-handbook/ANTIGRAVITY.md` trước.

**Goal:** gói `@lcdkhoa/ui` có 124 icon và 9 component không có lớp phủ, chạy ở mọi skin, mỗi component kèm story.

**Architecture:** thẻ HTML gốc + CSS Modules, đọc biến `--lh-*` của `@lcdkhoa/design-tokens`. Gói phát ESM, CJS, kiểu và hai file CSS tĩnh. File nào cần trình duyệt giữ `"use client"`; phần còn lại dùng được trong Server Component.

**Tech Stack:** React 19, TypeScript, CSS Modules, `@radix-ui/react-slot`, Storybook 11, Vitest 5, Testing Library.

**Spec:** `docs/superpowers/specs/2026-12-22-design-system-design.md` mục 3, 5, 6, 9.

**Nguồn gốc để đối chiếu (chỉ đọc):** `.superpowers/source/lh/src/components/`, `.superpowers/source/lh/src/styles/theme.ts`, số đo bằng trình duyệt ở `.superpowers/source/lh/baseline-nha-nho.json`, giấy phép `.superpowers/source/lucide/LICENSE`.

## Global Constraints

- Không MUI, Emotion, Tailwind trong `packages/ui/src`. Phụ thuộc khi chạy: `@lcdkhoa/design-tokens` và `@radix-ui/react-slot`. `react`, `react-dom` là peer `^19`.
- Phụ thuộc dev được thêm: `@testing-library/react`, `@testing-library/user-event`, `jsdom`, và `rollup-preserve-directives` nếu cách build cần. Cần thêm gói khác thì dừng và hỏi.
- CSS của component không có màu, cỡ chữ, bo góc, bóng viết cứng. Màu lấy từ `--lh-tone-*`, `--lh-text-*`, `--lh-surface-*`, `--lh-state-*`; cỡ chữ từ `--lh-type-*`, `--lh-text-*`. Pha loãng màu bằng `color-mix(in srgb, var(...) N%, transparent)`. Khoảng cách trong component được viết px theo số ở từng task.
- Tông: `son` → `accent`, `straw` và `ultra` → `warning`, `danger` → `error`, `brand` → `primary`.
- Mọi component nhận `className`, `style`, `id`, `ref` (prop thường của React 19), `data-*` và chuyển thuộc tính gốc còn lại xuống thẻ ngoài cùng. `className` của người dùng đứng sau lớp của component.
- Không để lộ kiểu của Radix trong `.d.ts`. Không gọi mạng, router, `localStorage`.
- Chữ có sẵn đủ `vi` và `en`. Mọi điều khiển có tên, dùng được bằng bàn phím, hiện `:focus-visible` bằng `outline: 2px solid var(--lh-focus-ring); outline-offset: 2px`.
- Story nằm cạnh component, cùng commit, đủ biến thể và trạng thái, không có màu hay cỡ viết cứng.
- Test vừa đủ (D-10): mọi story render được, cộng các test nêu tên trong task. Không snapshot, không ngưỡng coverage.

## Review Focus

- Bấm hai lần khi nút đang tải: chỉ một lần `onClick`, form không gửi lần hai.
- Nút dạng link đang khoá: không có `href`, bấm không chuyển trang, đọc là đang khoá.
- `navigator.clipboard` không tồn tại (trang `http`): gọi `onCopyError`, không văng lỗi.
- Gỡ component khi hẹn giờ "đã chép" còn chạy: không cập nhật state, không cảnh báo.
- Chip có cả `onClick` và `onDelete`: bấm xoá không kích hoạt `onClick`; không có nút lồng nút.

## Cấu trúc file

```
packages/ui/
  package.json  tsconfig.json  README.md  THIRD_PARTY_NOTICES.md
  scripts/                      # build CSS, đo dung lượng
  src/index.ts                  # component + provider, không có icon
  src/icons/{IconBase.tsx,IconBase.module.css,types.ts,<Tên>Icon.tsx,index.ts,Icons.stories.tsx}
  src/provider/{ModernUIProvider.tsx,messages.ts}
  src/components/Modern<Tên>/{index.tsx,Modern<Tên>.module.css,Modern<Tên>.stories.tsx}
  tests/{stories.test.tsx,actions.test.tsx,build-output.test.ts}
```

### Task 1: Khung gói `ui`

**Interfaces — Produces:** cách build, `npm run build` ở `packages/ui`, các export dưới đây.

- [ ] Tạo gói `@lcdkhoa/ui`, `version` `0.0.0`, MIT, `sideEffects: ["*.css"]`, `files: ["dist","THIRD_PARTY_NOTICES.md"]`, `publishConfig` như gói token.
- [ ] `exports`: `.`, `./icons`, `./ModernUIProvider`, từng `./Modern<Tên>` (ESM + CJS, kiểu riêng cho từng bên), `./styles.css`, `./styles.layer.css` (có `types` như gói token), `./package.json`.
- [ ] `styles.css` gộp CSS của mọi component theo thứ tự cố định. `styles.layer.css` là đúng nội dung đó, bọc trong `@layer lcdkhoa { … }`. JS không tự import CSS.
- [ ] Tên lớp sau build: `lcd-<Component>-<lớp>`, giống nhau giữa các lần build và giữa ESM, CJS, CSS.
- [ ] `"use client"` là dòng đầu ở file của component dùng hook hoặc sự kiện. `IconBase`, từng icon, `ModernNumberBadge`, `ModernEmptyState` và file gốc `dist/index` không có dòng này. Import icon không kéo theo component client.
- [ ] Công cụ build tự chọn giữa `tsup` và Vite library mode, miễn đạt các điều trên. Ghi lý do vào ledger.
- [ ] `tests/build-output.test.ts` kiểm trên `dist` (bỏ qua khi chưa có `dist`, CI chạy lại sau build qua `check:package`): dòng `"use client"` đúng chỗ, hai file CSS cùng nội dung, mọi lớp mà JS dùng đều có trong CSS, không có `@radix-ui` trong `.d.ts` và `.d.cts`.
- [ ] Nối `packages/ui` vào `tsconfig.json`, `tsconfig.storybook.json`, `vitest.config.ts` (`.test.tsx`, môi trường `jsdom` cho gói `ui`), Storybook (`packages/ui/src/**/*.stories.tsx`), `check:package`, changeset `minor`.
- [ ] Commit `build(ui): scaffold the component package`.

### Task 2: `ModernUIProvider`

**Interfaces — Produces:**

```ts
type ModernLocale = "vi" | "en";
interface ModernMessages {
  close: string; copy: string; copied: string; share: string; linkCopied: string;
  remove: string; loading: string; unsaved: string; savedAt: string; synced: string;
}
interface ModernUIProviderProps {
  locale?: ModernLocale;
  messages?: Partial<ModernMessages>;
  LinkComponent?: ComponentType<AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; ref?: Ref<HTMLAnchorElement> }>;
  children: ReactNode;
}
function useModernUI(): { locale: ModernLocale; messages: ModernMessages; LinkComponent: … | "a" }; // nội bộ, không export
```

- [ ] Giá trị vi / en: `close` Đóng / Close · `copy` Sao chép / Copy · `copied` Đã chép! / Copied! · `share` Chia sẻ / Share · `linkCopied` Đã chép liên kết / Link copied · `remove` Xoá {label} / Remove {label} · `loading` Đang xử lý… / Processing… · `unsaved` Cảnh báo: Có thay đổi chưa lưu / Unsaved changes · `savedAt` Đã lưu lúc {time} / Saved at {time} · `synced` Dữ liệu đã đồng bộ / Synced.
- [ ] Không có provider: `vi`, thẻ `<a>`. Provider lồng nhau kế thừa phần không khai. `locale` lạ về `vi`.
- [ ] Storybook: decorator bọc `ModernUIProvider locale={locale}`, nạp `dist/styles.css` hoặc CSS nguồn của `ui`.
- [ ] Commit `feat(ui): provider for locale, messages and links`.

### Task 3: Icon

**Interfaces — Produces:** `@lcdkhoa/ui/icons` xuất `IconBase`, 124 icon, kiểu `IconProps`, `IconAnimation`, `IconName`.

```ts
interface IconProps extends Omit<SVGAttributes<SVGSVGElement>, "width" | "height" | "children"> {
  size?: number; // 24
  title?: string; // có thì role="img" + <title>; không thì aria-hidden="true"
  animate?: "flicker" | "draw";
  ref?: Ref<SVGSVGElement>;
}
```

- [ ] Chép 124 icon, giữ nguyên hình từng nét. Không chép `brands/`, `subjectIcons`, `useReducedMotion`.
- [ ] `IconBase` không hook. `fill="none"`, `stroke="currentColor"`, `strokeWidth={2}`, đầu và góc nét `round`, `focusable="false"` là thuộc tính SVG. CSS giữ `display: inline-block; flex-shrink: 0; vertical-align: -0.125em` và luật `[data-dot]`.
- [ ] `flicker`, `draw` bằng CSS, cùng thông số với bản gốc, chỉ chạy trong `@media (prefers-reduced-motion: no-preference)`. Khi giảm chuyển động, nét `[data-draw]` hiện đủ. `data-animate` luôn phản ánh prop.
- [ ] `THIRD_PARTY_NOTICES.md`: `UndoIcon`, `RedoIcon`, `RotateLeftIcon`, `RotateRightIcon`, `RestoreIcon` lấy từ lucide, kèm nguyên văn LICENSE.
- [ ] Story `Icons`: lưới mọi icon có tên và ô lọc; `Sizes`; `Animated`.
- [ ] Commit `feat(ui): the Little House icon set`.

### Task 4: `ModernButton`, `ModernIconButton`

```ts
type ModernButtonVariant = "primary" | "secondary" | "ghost" | "son" | "straw" | "danger";
interface ModernButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "color"> {
  buttonVariant?: ModernButtonVariant; // "primary"
  size?: "small" | "medium" | "large"; // "medium"
  startIcon?: ReactNode;
  endIcon?: ReactNode;
  withArrow?: boolean;
  loading?: boolean;
  loadingPosition?: "start" | "center" | "end"; // "center"
  fullWidth?: boolean;
  href?: string;
  target?: string;
  rel?: string;
  asChild?: boolean;
  ref?: Ref<HTMLButtonElement | HTMLAnchorElement>;
}
interface ModernIconButtonProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "color" | "aria-label"
> {
  label: string; // thành aria-label
  children: ReactNode; // icon
  size?: "small" | "medium" | "large"; // "medium"
  tone?: "neutral" | "primary" | "error" | "inherit"; // "neutral"
  loading?: boolean;
  href?: string;
  target?: string;
  rel?: string;
  asChild?: boolean;
  ref?: Ref<HTMLButtonElement | HTMLAnchorElement>;
}
```

- [ ] Cỡ nút: đệm dọc `small` 4px, `medium` `calc(var(--lh-density, 1) * 6px)`, `large` 8px; đệm ngang 18px; rộng tối thiểu 64px; chữ `small` `--lh-type-caption-size`, còn lại `--lh-type-button-size`; các thuộc tính chữ khác theo `--lh-type-button-*`; bo `--lh-radius-btn`. Icon đầu cách chữ 8px, lùi ra ngoài 4px (`small` 2px); icon cuối đối xứng. `withArrow` vẽ `ArrowIcon` 18 và thay `endIcon`.
- [ ] Màu: bốn biến thể đặc dùng `fill`, `on`, `fill-hover`, bóng `--lh-shadow-btn`. `secondary` nền trong suốt, chữ và viền 1.5px `--lh-tone-primary-fill`, rê chuột thì nền `--lh-state-hover`, viền `--lh-tone-primary-fill-hover`. `ghost` chữ `--lh-text-primary`, rê chuột nền `--lh-state-hover`.
- [ ] Rê chuột: nhấc lên 1px, mũi tên trượt 3px, 0.15s, chỉ trong `@media (hover: hover)`; tắt chuyển động khi `prefers-reduced-motion`.
- [ ] Khoá: biến thể đặc giữ màu, `opacity: 0.5`; `secondary`, `ghost` chữ `--lh-text-disabled`.
- [ ] `loading`: thẻ `button` nhận `disabled` và `aria-busy="true"`. `center` ẩn chữ và icon bằng `color: transparent`, giữ nguyên bề rộng; `start`, `end` thay icon ở vị trí đó. Vòng quay màu `currentColor` của biến thể (LH đang vẽ gần như không thấy trên nền đặc). Tên nút không đổi.
- [ ] Mặc định `type="button"`. Có `href` thì vẽ `LinkComponent` của provider. `asChild` vẽ lên phần tử con duy nhất (label, link của app) và vẫn có icon, vòng quay. Link hoặc `asChild` khi `disabled`/`loading`: `aria-disabled="true"`, `tabIndex={-1}`, bỏ `href`, chặn click. `target="_blank"` không có `rel` thì thêm `noopener noreferrer`.
- [ ] `ModernIconButton`: tròn, đệm `small` 5px, `medium` 8px, `large` 12px; `neutral` chữ `--lh-text-secondary`, `primary`, `error` dùng `fill` của tông, `inherit` giữ màu cha; rê chuột nền `--lh-state-hover`; vòng quay thay icon, giữ kích thước.
- [ ] Test `actions.test.tsx`: mặc định không gửi form, `type="submit"` thì gửi; `loading` chặn click và gửi form; link khoá không có `href` và không gọi `onClick`; `LinkComponent` của provider được dùng; `asChild` với `<label>` không sinh nút lồng; `ref` trỏ đúng thẻ; bấm bằng Enter và Space.
- [ ] Commit `feat(ui): ModernButton and ModernIconButton`.

### Task 5: `ModernChip`, `ModernNumberBadge`

```ts
type ChipTone = "neutral" | "success" | "warning" | "error" | "info" | "son" | "ultra" | "brand";
interface ModernChipProps extends Omit<HTMLAttributes<HTMLElement>, "children" | "onClick"> {
  label: ReactNode;
  tone?: ChipTone;
  size?: "small" | "medium"; // "neutral", "small"
  icon?: ReactNode;
  selected?: boolean;
  disabled?: boolean;
  onClick?: MouseEventHandler<HTMLButtonElement>;
  onDelete?: () => void;
  deleteLabel?: string;
  ref?: Ref<HTMLElement>;
}
interface ModernNumberBadgeProps extends HTMLAttributes<HTMLSpanElement> {
  n: number;
  size?: number;
} // 26
```

- [ ] Chip cao 24px (`medium` 32px), đệm chữ 8px (`medium` 12px), chữ `--lh-text-sm` 600, bo `--lh-radius-chip`. Icon cách mép 4px. Chữ dài thì cắt bằng dấu ba chấm, không đẩy vỡ khung cha.
- [ ] `neutral`: nền `--lh-state-hover`, chữ `--lh-text-secondary`. `success`, `warning`, `error`, `info`, `son`: nền `soft`, chữ `text` của tông. `brand`, `ultra`: nền `fill`, chữ `on`; `ultra` có `SparkleIcon` 15 khi không truyền `icon`.
- [ ] `selected`: nền primary 9%, viền 1px `--lh-tone-primary-fill`, chữ `--lh-tone-primary-text` 700; rê chuột nền 12%. (LH dùng sắc `main`, chỉ đạt 4,34:1 ở `hoc-vui`.)
- [ ] Không `onClick`: thẻ `span`. Có `onClick`: `button`, và `aria-pressed` khi `selected` khác `undefined`. Có cả `onDelete`: vỏ `span` chứa hai `button` cạnh nhau. Nút xoá có tên `deleteLabel`, mặc định `messages.remove` với `label` khi `label` là chuỗi; khi không phải chuỗi thì `{label}` thành rỗng và bỏ khoảng trắng thừa.
- [ ] `ModernNumberBadge`: `aria-hidden`, tròn, nền primary `fill`, chữ `on`, font display 700, cỡ chữ bằng nửa `size`. Không `"use client"`.
- [ ] Test: bấm xoá không gọi `onClick`; `aria-pressed` đúng ba trường hợp; không có `button` lồng nhau; `disabled` chặn cả hai.
- [ ] Commit `feat(ui): ModernChip and ModernNumberBadge`.

### Task 6: `ModernAlert`, `ModernEmptyState`, `ModernSaveStatus`

```ts
interface ModernAlertProps extends HTMLAttributes<HTMLDivElement> {
  severity?: "success" | "error" | "warning" | "info"; // "info"
  onClose?: () => void;
  hideIcon?: boolean;
}
interface ModernEmptyStateProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  icon: ReactNode;
  title?: ReactNode;
  description: ReactNode;
  action?: ReactNode;
}
interface ModernSaveStatusProps extends HTMLAttributes<HTMLDivElement> {
  dirty: boolean;
  savedAt?: string | null;
}
```

- [ ] Alert: `role="alert"`, đệm 8px 12px, khoảng cách 8px, bo `--lh-radius-sm`, chữ `--lh-text-md` cao dòng 1.5; nền `fill` 10%, viền `fill` 30%, chữ `text`, icon 18 màu `fill` (`CheckCircleIcon`, `XIcon`, `AlertIcon`, `InfoIcon`). Nút đóng là `ModernIconButton` `small`, `tone="inherit"`, icon 16, lề âm 4px. Từ dài phải xuống dòng.
- [ ] EmptyState: nền `--lh-surface-card`, viền 1px `--lh-border-subtle`, bo `--lh-radius-md`, đệm 24px, trong thêm 32px trên dưới, bóng `--lh-elevation-1`. Ô icon 76px, nền primary 10%, chữ primary `fill`, lề dưới 16px. Tiêu đề là `p` kiểu `subtitle1` 700, lề dưới 6px. Mô tả kiểu `body2`, tối đa 380px, màu `--lh-text-primary` như LH đang hiển thị. `action` cách trên 20px. Không `"use client"`.
- [ ] Gói token phát thêm `--lh-elevation-1` theo công thức `buildShadows(shadowStrength)` bậc 1 của `theme.ts`. Các bậc khác chốt ở bước 3.
- [ ] SaveStatus: `dirty` có chấm 9px màu warning `fill` và chữ warning `text`; còn lại `CheckCircleIcon` 16 và chữ success `fill`. Chữ kiểu `caption` 600, khoảng cách 6px. `savedAt` có giá trị thì dùng `messages.savedAt`, không thì `messages.synced`.
- [ ] Commit `feat(ui): ModernAlert, ModernEmptyState and ModernSaveStatus`.

### Task 7: `ModernCopyButton`, `ModernShareButton`

```ts
interface ModernCopyButtonProps {
  value: string;
  label?: string;
  tooltipText?: string;
  size?: "small" | "medium" | "large"; // "small"
  onCopied?: (value: string) => void;
  onCopyError?: (error: unknown) => void;
  className?: string;
  style?: CSSProperties;
  id?: string;
  disabled?: boolean;
  ref?: Ref<HTMLButtonElement>;
}
interface ModernShareButtonProps {
  title?: string;
  url?: string;
  size?: "small" | "medium"; // url mặc định: địa chỉ trang hiện tại
  onShared?: (method: "share" | "copy") => void;
  onShareError?: (error: unknown) => void;
  className?: string;
  style?: CSSProperties;
  id?: string;
  disabled?: boolean;
  ref?: Ref<HTMLButtonElement>;
}
```

- [ ] Copy không `label`: `ModernIconButton`, tên `tooltipText ?? messages.copy`, icon 20, đang ở trạng thái đã chép thì `CheckIcon` màu success. Có `label`: nút viền 1px primary 50%, cỡ nhỏ, bo `--lh-radius-sm`, chữ 600, icon 14.
- [ ] Bấm chép thì chặn nổi bọt sự kiện. Trạng thái đã chép kéo dài 2 giây; bấm lại thì tính lại từ đầu; gỡ component thì huỷ hẹn giờ. Vùng `role="status"` ẩn mắt đọc `messages.copied`.
- [ ] Share: có `navigator.share` thì gọi; người dùng đóng bảng (`AbortError`) thì không báo gì. Không có thì chép liên kết, vùng `role="status"` đọc `messages.linkCopied`. Màu icon `--lh-text-secondary`.
- [ ] Hai nút không tự hiện toast và không `console`. Tooltip khi rê chuột thêm ở bước 3.
- [ ] Test: chép thành công; không có clipboard thì `onCopyError`; hẹn giờ khi gỡ; share bị đóng không gọi callback; share lùi về chép.
- [ ] Commit `feat(ui): ModernCopyButton and ModernShareButton`.

### Task 8: Tương phản, cài thử, dung lượng, CI

- [ ] `contrast-matrix.test.ts` thêm các cặp component dùng, trên `page` và `card`, tối thiểu 4,5: primary `fill`; primary `fill` trên `--lh-state-hover`; primary `text` trên primary 9% và 12%; success `fill`; `--lh-text-secondary` trên `--lh-state-hover`; `text` của bốn tông alert trên `fill` 10%; error `fill`. Không thêm vào `KNOWN_LOW`.
- [ ] `scripts/smoke-ui.mjs`: đóng gói cả hai gói, cài vào app Next 16 tạm (App Router, React 19, Tailwind v4, `--ignore-scripts`), rồi `next build`. App có một Server Component dùng icon, `ModernEmptyState`, `ModernButton`; một Client Component dùng `onClick`; `layout` có provider và `styles.layer.css`. CSS khai `@layer theme, base, lcdkhoa, components, utilities;` trước khi import Tailwind. Kiểm: build đạt, HTML dựng sẵn có nút và icon, kiểu đạt với `moduleResolution` `bundler` và `nodenext`, import từng component và `require` đều được.
- [ ] `npm run size`: gzip của từng component và của `Icon` đơn lẻ, không tính React, so với `packages/ui/size-budget.json` (số đo lần đầu + 10%). Vượt thì đỏ. Import một icon không được kéo cả bộ.
- [ ] CI thêm `smoke` cho `ui` và `size`. Các bước độc lập có thể chạy song song.
- [ ] README của `ui` bằng tiếng Anh: cài, bật skin, chọn `styles.css` hay `styles.layer.css`, khai thứ tự layer cho Tailwind v4, `ModernUIProvider`, dùng với Next `Link`, danh sách component, `asChild`.
- [ ] Commit `ci(ui): smoke app, size budget and contrast pairs`.

## Xong khi

- `npm run check`, `build`, `check:package`, `smoke`, `size`, `build-storybook`, `npm audit --audit-level=high` đều exit 0.
- Controller đo bằng trình duyệt: số đo ở `nha-nho` khớp `baseline-nha-nho.json`, trừ các khác biệt ghi trong plan này; không lỗi axe, không tràn ngang ở 390px, đủ 7 skin và nền tối.
- Reviewer độc lập 4 vai cho đạt.

## Khác LH có chủ ý

- Bỏ gợn sóng, thêm viền focus. Vòng quay của nút đọc được trên nền đặc.
- Chip đang chọn dùng sắc chữ đậm hơn. Nút xoá của chip bấm được bằng bàn phím và rõ hơn.
- Icon của nút chia sẻ theo màu chữ phụ của skin thay cho màu xám cố định của MUI.
- Tiêu đề của `ModernEmptyState` là `p`, không phải `h6`.

## Chưa làm ở bước này

Tooltip, toast, lớp phủ, form, bố cục, sửa LH và MG, phát hành npm, bổ sung coverage.
