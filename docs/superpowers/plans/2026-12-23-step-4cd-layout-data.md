# Bước 4c và 4d: bố cục và dữ liệu — Implementation Plan

> **For agentic workers:** làm lần lượt từng task, mỗi task một commit. Đọc `AGENTS.md` và `docs/agent-handbook/ANTIGRAVITY.md` trước.

**Trạng thái:** owner đã duyệt ngày 2026-12-23 (D-24).

**Goal:** `@lcdkhoa/ui` có đủ 15 component còn lại của spec mục 5.1, để bộ component hoàn chỉnh trước khi bổ sung test và phát hành `0.1.0`.

**Architecture:** nhóm bố cục là thẻ HTML với CSS Modules. Nhóm dữ liệu ghép từ component đã có: Filter dùng `ModernPopover`, `ModernDateTimePicker`, `ModernTextField`; Pagination dùng `ModernSelect`; Table dùng Pagination. Tabs dùng Radix, giấu sau API của lib.

**Tech Stack:** như bước 4, thêm đúng một phụ thuộc: `@radix-ui/react-tabs` `^1.2.6` (MIT; mọi gói con của nó đã có sẵn trong cây phụ thuộc).

**Spec:** `docs/superpowers/specs/2026-12-22-design-system-design.md` mục 5, 6, 9, 10.

**Nguồn đối chiếu (chỉ đọc):** `.superpowers/source/lh/src/components/`, `.superpowers/source/lh/baseline-data-layout-nha-nho.json` (đo bằng Chromium ngày 2026-12-23, skin `nha-nho`, rộng 1000 và 390px).

**Cách làm:** implementer theo CLAUDE.md (OrcaRouter, không được thì agy); controller chạy cổng và kiểm trình duyệt; một reviewer Opus độc lập cho mỗi PR, tối đa 3 vòng.

## Chia hai PR

- **PR 4c, bố cục (Task 1–5):** Text, Skeleton, Panel, GroupCard, MarginRow, StubCard, StatStrip, Breadcrumb, PageHeader, PageContainer, AppPage, LazyBoundary. Gần như chỉ hiển thị.
- **PR 4d, dữ liệu (Task 6–10):** Tabs, Pagination, Table, Filter. Có logic, bàn phím và điều hướng. Nhánh riêng, từ `main` sau khi 4c merge.

## Nơi đang dùng ở LH (số chỗ gọi, ngày 2026-12-23)

AppPage 54, MarginRow 41, Panel 38, Filter 12, Table 11, PageContainer 11, Pagination 10, Tabs 10, GroupCard 10, PageHeader 7, StubCard 7, LazyBoundary 7, Breadcrumb 4, StatStrip 2, Text 1. MG chưa có component riêng nào tương ứng; nó dùng thẳng MUI: Typography 185, Skeleton 6, Table, Tabs và Breadcrumbs mỗi thứ 1.

## Owner đã quyết

Owner đồng ý cả bảy điểm (D-24).

1. **`ModernSkeleton` (mới).** Table lúc tải cần nó, nó thay `LazyPlaceholder` của LH và 6 chỗ `Skeleton` của MG.
2. **`ModernButton` thêm `collapseLabel`:** dưới 600px chỉ hiện `startIcon`, chữ vẫn đọc được bằng trình đọc màn hình. Thay class `lh-admin-btn-label` mà AppPage của LH đang soi vào MUI (3 nút).
3. **`ModernTabs` nhận nội dung tab qua `children`** và tự gắn `role="tabpanel"`. LH đang là nhóm nút bật tắt, trình đọc màn hình không biết đó là tab.
4. **`ModernTable` thêm `maxHeight`.** `stickyHeader` của LH không dính, vì khung cuộn của bảng không có chiều cao giới hạn.
5. **`ModernUIProvider` thêm `navigate`** như spec mục 6.7, cho ô chọn số dòng của Pagination.
6. **Bỏ những gì không nơi nào dùng:** Table `groupBy`, `renderGroupHeader`; Pagination `hideLabel`, `pageSizeParam`; Filter `label`, `presets`; MarginRow `marginWidth`; StubCard `tone="stamp"`, `stampColor`; PageContainer `component`.
7. **StubCard đổi `plan="premium|ultra"` thành `foilTone="primary|warning"`,** vì tên gói học là nghiệp vụ của LH. Nền foil xanh sẫm hơn LH một chút: chữ trắng trên đầu sáng của LH không đạt 4,5:1.

## Global Constraints

- Giữ mọi ràng buộc của plan bước 4.
- Component chỉ hiển thị, không cần `useModernUI` hay state, thì không gắn `"use client"`, như `ModernEmptyState`: Text, Skeleton, Panel, GroupCard, MarginRow, StubCard, StatStrip, PageHeader, PageContainer, AppPage. Breadcrumb, LazyBoundary và cả nhóm dữ liệu thì gắn.
- Component bố cục nhận thêm mọi thuộc tính HTML của thẻ ngoài cùng và `ref`, như `ModernEmptyState`; các interface dưới đây chỉ ghi prop riêng.
- `className` và `style` vào thẻ ngoài cùng của component. Bỏ `sx`, `component`.
- Điểm gãy: 600px (`sm`), 900px (`md`), 1200px (`lg`). Mọi component dùng được ở 320px, không làm trang cuộn ngang.
- Chuỗi mới có đủ `vi` và `en`. Hai nhóm `pagination` và `filter` là khoá tuỳ chọn, ghi đè từng phần, theo mẫu `dateTimePicker`. Bốn khoá phẳng bắt buộc: `breadcrumb` (Đường dẫn / Breadcrumb), `noData` (Chưa có dữ liệu / No data yet), `loadFailed` (Chưa tải được phần này. Hãy kiểm tra kết nối rồi tải lại trang. / This part could not be loaded. Check your connection, then reload the page.), `reloadPage` (Tải lại trang / Reload page).
- Số đo lấy từ baseline. Chỗ khác LH chỉ gồm những điểm ghi trong plan.

## Review Focus

- **Bấm nút, link hoặc menu nằm trong một hàng bảng bấm được:** hàng không chạy `onRowClick`, kể cả Enter và Space. LH phải tự chặn ở từng ô.
- **Phân trang phía client:** bấm một số trang, hoặc bấm "Sau" tới trang cuối, focus vẫn ở trong thanh phân trang, không rơi về `body`.
- **Dữ liệu lệch:** `page` lớn hơn số trang, `total` bằng 0, `pageSize` không nằm trong `pageSizeOptions`; bảng rỗng vẫn đủ đầu bảng.
- **Popup lọc dài ở màn hình thấp (844×390):** phần nhóm cuộn, hai nút Đặt lại và Áp dụng luôn thấy. Lịch mở trong popup chọn được ngày mà popup không đóng.
- **Tiêu đề, nhãn và mục đường dẫn rất dài, không có khoảng trắng:** xuống dòng hoặc cắt trong khung, không đẩy nút hành động ra ngoài màn hình.

---

## PR 4c — bố cục

### Task 1: Token, chuỗi, `ModernText`, `ModernSkeleton`

```ts
type ModernTextVariant =
  | "h1"
  | "h2"
  | "h3"
  | "h4"
  | "h5"
  | "h6"
  | "subtitle1"
  | "subtitle2"
  | "body1"
  | "body2"
  | "body3"
  | "caption"
  | "caption1"
  | "caption2"
  | "caption3";
interface ModernTextProps extends HTMLAttributes<HTMLElement> {
  variant?: ModernTextVariant; // "body1"
  as?: "p" | "span" | "div" | "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "label" | "li";
  tone?: "inherit" | "primary" | "secondary" | "disabled"; // "inherit"
  noWrap?: boolean;
}
interface ModernSkeletonProps {
  variant?: "rounded" | "circular"; // "rounded"
  width?: number | string; // "100%"
  height?: number | string; // 20
  className?: string;
  style?: CSSProperties;
}
```

- [ ] Gói token phát thêm ở mọi skin và cả hai chế độ: `--lh-foil-primary`, `--lh-foil-warning` = `linear-gradient(160deg, <đầu>, <fill>)`. `<đầu>` là màu `light` của tone, pha dần về `fill` cho tới khi chữ `on` đạt 4,5:1. Ở `nha-nho` sáng, `warning` giữ nguyên số của LH: `#E1B966` tới `#C99339`.
- [ ] Test tương phản: chữ `on` trên cả hai đầu của hai foil đạt 4,5:1 ở mọi skin. Không thêm dòng nào vào `KNOWN_LOW`; `littlehouse-css-vars.json` không đổi.
- [ ] Bốn khoá phẳng ở Global Constraints.
- [ ] `ModernText`: cỡ, độ đậm, giãn dòng, giãn chữ đọc từ `--lh-type-*` và `--lh-h1..h4`; `h1..h6` dùng `--font-display`. Thẻ mặc định: `h1..h6` theo tên, `caption*` là `span`, còn lại là `p`. `white-space: pre-line`, trừ khi `noWrap` (cắt bằng dấu ba chấm). Không có lề.
- [ ] `ModernSkeleton`: nền là chữ chính ở 11%, bo `--lh-radius-md`, `aria-hidden`; nhấp nháy chỉ khi `prefers-reduced-motion: no-preference`; thấy được ở `forced-colors`.
- [ ] Commit `feat(ui): ModernText and ModernSkeleton`.

### Task 2: Khung nội dung

```ts
interface ModernPanelProps {
  title?: ReactNode;
  count?: ReactNode;
  action?: ReactNode;
  description?: ReactNode;
  toolbar?: ReactNode;
  bodyPadding?: boolean; // true
  as?: "section" | "div" | "article" | "li"; // "section"
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}
interface ModernGroupCardProps {
  label: string;
  hint?: ReactNode;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}
interface ModernMarginRowProps {
  margin: ReactNode;
  children: ReactNode;
  action?: ReactNode;
  as?: "div" | "li"; // "div"
  tone?: "default" | "warning"; // "default"
  className?: string;
  style?: CSSProperties;
}
```

- [ ] Panel: nền, viền, bóng từ `--lh-card-*`, bo `--lh-radius-md`. Đầu khung nền `--lh-surface-raised`, đệm 14/20 (16 ngang dưới 600px), tiêu đề `h2` 1,05rem/600/1,3. Thân đệm `--lh-density` × 20px (16px dưới 600px). `overflow: clip` thay cho `hidden`, để thanh dính bên trong vẫn dính được (LH phải ghi đè ở một chỗ).
- [ ] Panel có tiêu đề thì `section` lấy tên từ tiêu đề đó qua `aria-labelledby`.
- [ ] GroupCard: bo `--lh-radius-sm`, đệm 14, nhãn 10,5px/700/0,1em viết hoa, màu `--lh-tone-primary-text`.
- [ ] MarginRow: lưới 150px (104px dưới 600px), vạch phải 2px là `--lh-tone-error-fill` pha 62% với nền thẻ, chữ lề căn phải. Dưới 600px `action` xuống dòng ở cột hai.
- [ ] Commit `feat(ui): ModernPanel, ModernGroupCard and ModernMarginRow`.

### Task 3: `ModernStubCard`, `ModernStatStrip`

```ts
interface ModernStubCardProps {
  children: ReactNode;
  stub: ReactNode;
  tone: "foil" | "plain";
  foilTone?: "primary" | "warning"; // "primary"
  stubWidth?: number; // 280
  "aria-label"?: string;
  className?: string;
  style?: CSSProperties;
}
interface ModernStatStripProps {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}
interface ModernStatProps {
  icon: ReactNode;
  value: ReactNode;
  label: ReactNode;
  tone?: "primary" | "accent" | "success" | "error" | "warning" | "info"; // "primary"
}
```

- [ ] StubCard: cuống bên phải, dưới 600px nằm trên cùng; vạch xé 2px nét đứt theo màu chữ. Bóng baseline là bậc 4, dùng `--lh-elevation-3`. Chữ trên foil dùng `--lh-tone-<tone>-on`. Ở `forced-colors` vạch xé vẫn thấy.
- [ ] `Stat` đổi tên thành `ModernStat`, `palette` thành `tone`. Ô icon dùng cặp `soft` và `text` của tone. StatStrip không tự có lề dưới 24px như LH; app đặt.
- [ ] Commit `feat(ui): ModernStubCard and ModernStatStrip`.

### Task 4: Đầu trang và khung trang

```ts
interface ModernCrumb {
  label: string;
  href?: string;
  onClick?: () => void; // ưu tiên hơn href
}
interface ModernBreadcrumbProps {
  items: ModernCrumb[];
  className?: string;
  style?: CSSProperties;
}
interface ModernPageHeaderProps {
  title: string;
  subtitle?: ReactNode;
  count?: number | string;
  titleAdornment?: ReactNode;
  meta?: ReactNode;
  titleMaxLines?: number;
  eyebrow?: string;
  breadcrumbs?: ModernCrumb[];
  action?: ReactNode;
  actionAlign?: "end" | "start"; // "end"
  icon?: ReactNode;
  className?: string;
  style?: CSSProperties;
}
interface ModernPageContainerProps {
  tier?: "reading" | "content" | "wide"; // "content": 720, 1080, 1280
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}
interface ModernAppPageProps {
  variant?: "list" | "form" | "workbench"; // "list"
  title?: string;
  description?: ReactNode;
  count?: number | string;
  titleAdornment?: ReactNode;
  meta?: ReactNode;
  titleMaxLines?: number;
  actions?: ReactNode;
  toolbar?: ReactNode;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}
```

- [ ] Breadcrumb: `nav` có tên từ `messages.breadcrumb`, bên trong là `ol`. `href` render `LinkComponent`; mục cuối là chữ thường, `aria-current="page"`; dấu `/` ẩn với trình đọc màn hình.
- [ ] PageHeader theo baseline: `h1` cỡ `h3`, `count` 13px, `subtitle` tối đa 68ch. `titleMaxLines` chỉ cắt chữ; `count` và `titleAdornment` luôn đủ; chuỗi đầy đủ nằm ở thuộc tính `title`.
- [ ] PageContainer và AppPage là thẻ `main`. AppPage dùng `--lh-page-max`, `--lh-page-pad`; đệm trên 28, dưới 48; `form` giới hạn thân 720px; `workbench` cao `calc(100dvh - var(--lh-topbar-h))`, chỉ vẽ `toolbar` và `children`.
- [ ] `ModernButton` nhận `collapseLabel?: boolean`: dưới 600px chữ ẩn theo kiểu `srOnly` (không phải `display: none`), nút rộng tối thiểu 36px. Không có `startIcon` thì prop không có tác dụng.
- [ ] Commit `feat(ui): ModernBreadcrumb, ModernPageHeader, ModernPageContainer and ModernAppPage`.

### Task 5: `ModernLazyBoundary` và cổng của PR 4c

```ts
interface ModernLazyBoundaryProps {
  children: ReactNode;
  onReload?: () => void; // window.location.reload()
}
```

- [ ] Chỉ bắt lỗi tải chunk, nhận diện như LH (`ChunkLoadError` và ba mẫu câu của trình duyệt); lỗi khác ném tiếp. Màn thay thế: `ModernAlert` `error` với `loadFailed` và nút `reloadPage`.
- [ ] Test: lỗi chunk hiện nút tải lại, lỗi thường đi tiếp lên boundary ngoài.
- [ ] Story mẫu một trang đầy đủ: AppPage, Panel, MarginRow, StatStrip. Dung lượng, smoke, README, changeset `minor`.
- [ ] Commit `feat(ui): ModernLazyBoundary` và `test(ui): page layout pattern`.

---

## PR 4d — dữ liệu

### Task 6: `navigate` và chuỗi

- [ ] `ModernUIProvider` nhận `navigate?: (href: string) => void`, mặc định `window.location.assign`. Provider lồng nhau kế thừa như `LinkComponent`.
- [ ] `messages.pagination` và `messages.filter` theo đúng câu chữ vi, en của LH (`common.pagination`, `common.rowsPerPage`, `filter` trong `src/i18n/messages/`), kèm bốn tên khoảng ngày: Hôm nay, Hôm qua, 7 ngày qua, 30 ngày qua.
- [ ] Commit `feat(ui): navigate in the provider, texts for pagination and filter`.

### Task 7: `ModernTabs`

```ts
interface ModernTabItem<T extends string | number> {
  value: T;
  label: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
}
interface ModernTabsProps<T extends string | number> {
  items: ModernTabItem<T>[];
  value: T;
  onChange: (value: T) => void;
  children?: ReactNode; // nội dung của tab đang chọn
  fullWidth?: boolean;
  size?: "small" | "medium"; // "small"
  "aria-label"?: string;
  className?: string; // thanh tab
  style?: CSSProperties;
}
```

- [ ] Vẻ ngoài theo baseline: thanh đệm 4px, bo `--lh-radius-sm`; nút 14px/700, đệm 8/16 (13px, 6/10 dưới 600px); nút đang chọn nền thẻ, bóng `--lh-elevation-1`, chữ `--lh-tone-primary-text`.
- [ ] Mũi tên, Home, End chỉ dời focus; Enter hoặc Space mới chọn, như LH, vì có tab đổi là xoá file đang chọn hoặc tải dữ liệu. Bấm tab đang chọn không gọi `onChange`. `value` số trả về đúng số.
- [ ] Có `children` thì bọc trong `role="tabpanel"` gắn với tab đang chọn; không có thì không để lại `aria-controls` trỏ vào chỗ trống.
- [ ] Nhiều tab hơn bề rộng: thanh tab cuộn ngang và cuộn tới tab đang chọn; trang không cuộn. Ở `forced-colors` tab đang chọn vẫn phân biệt được.
- [ ] Test: phím mũi tên không gọi `onChange`, Enter gọi với đúng kiểu giá trị, tab khoá bị bỏ qua.
- [ ] Commit `feat(ui): ModernTabs`.

### Task 8: `ModernPagination`

```ts
interface ModernPaginationProps {
  page: number;
  pageSize: number;
  total: number;
  basePath?: string;
  params?: Record<string, string>;
  pageParam?: string; // "page"
  pageSizeOptions?: readonly number[];
  defaultPageSize?: number;
  onPageChange?: (page: number) => void; // có thì chạy phía client
  onPageSizeChange?: (size: number) => void;
  className?: string;
  style?: CSSProperties;
}
```

- [ ] Chế độ link: mỗi trang là một `LinkComponent`; trang 1 không có tham số; đổi số dòng thì về trang 1 và gọi `navigate`. Tham số số dòng tên `pageSize`, bỏ đi khi bằng `defaultPageSize`.
- [ ] Danh sách số trang giữ thuật toán `pageItems` của LH. `total` bằng 0 thì không vẽ gì. `page` vượt quá thì kẹp về trang cuối.
- [ ] Chế độ client: mọi mục luôn là `button`, trang hiện tại có `aria-current="page"`, nút hết đường dùng `aria-disabled` chứ không đổi thẻ, để focus không mất.
- [ ] Ô chọn số dòng là `ModernSelect` cao 30px. `pageSize` lạ được thêm vào danh sách thay vì để ô trống.
- [ ] Dưới 600px: "Trang 5 / 20" thay cho dãy số. Prop `scroll` của LH không chuyển; README chỉ cách bọc `ModernUIProvider` với một `LinkComponent` đặt `scroll={false}` (1 chỗ dùng).
- [ ] Test: `href` giữ `params`, trang 1 sạch, focus còn trong `nav` sau khi bấm trang cuối.
- [ ] Commit `feat(ui): ModernPagination`.

### Task 9: `ModernTable`

```ts
interface ModernTableColumn<T> {
  key: string;
  title: string;
  width?: string;
  align?: "left" | "center" | "right"; // "left"
  renderFn?: (row: T) => ReactNode;
}
interface ModernTableProps<T> {
  columns: ModernTableColumn<T>[];
  data: T[];
  rowKey: keyof T | ((row: T) => string);
  paginated?: boolean; // true, chỉ hiện khi có basePath
  page?: number;
  total?: number;
  pageSize?: number; // 10
  basePath?: string;
  params?: Record<string, string>;
  pageSizeOptions?: readonly number[]; // 10, 20, 50, 100
  loading?: boolean;
  emptyMessage?: ReactNode; // messages.noData
  onRowClick?: (row: T) => void;
  stickyHeader?: boolean;
  maxHeight?: number | string;
  flush?: boolean;
  "aria-label"?: string;
  className?: string;
  style?: CSSProperties;
}
```

- [ ] Theo baseline: hàng cao 65px, ô đệm 6/16, đầu bảng 0,72rem/700/viết hoa với `--lh-table-header-*`, hàng cuối không có viền dưới. Khung bo `--lh-radius-md` (18px); LH ra 27px do phép nhân của MUI, chính LH đã ghi đó là lỗi ở Filter. Ô không có giá trị hiện "—".
- [ ] Đầu bảng lúc tải và lúc rỗng giống hệt lúc có dữ liệu (LH đổi cỡ chữ nên bị nháy). Lúc tải có `aria-busy` và 5 hàng `ModernSkeleton`.
- [ ] `onRowClick`: hàng nhận focus, Enter và Space kích hoạt. Bỏ qua khi sự kiện bắt đầu từ `a`, `button`, `input`, `select`, `textarea`, `label`, `[role="button"]`, `[role="menuitem"]` hay phần tử có `tabindex` nằm trong hàng, và khi người dùng vừa bôi đen chữ.
- [ ] Bảng rộng cuộn ngang trong khung. Khung cuộn được mà bên trong không có gì nhận focus thì khung nhận focus. `useScrollableTabStop` hiện chỉ xét chiều dọc: mở rộng cho chiều ngang, dialog không đổi hành vi.
- [ ] `stickyHeader` dính trong khung khi có `maxHeight`. Không có `maxHeight` thì `stickyHeader` không có tác dụng; README nói rõ.
- [ ] Test: bấm nút trong hàng không gọi `onRowClick`; Enter trên hàng gọi đúng một lần; bảng rỗng hiện `noData`.
- [ ] Commit `feat(ui): ModernTable`.

### Task 10: `ModernFilter` và cổng của PR 4d

```ts
interface ModernFilterOption {
  value: string;
  label: string;
  searchText?: string;
}
type ModernFilterGroup =
  | {
      name: string;
      label: string;
      type: "multiselect";
      options: ModernFilterOption[];
      searchable?: boolean;
    }
  | { name: string; label: string; type: "single"; options: ModernFilterOption[] }
  | { name: string; label: string; type: "dateRange" };
type ModernFilterValues = Record<string, string[] | undefined>;
interface ModernFilterProps {
  config: ModernFilterGroup[];
  value: ModernFilterValues;
  onApply: (next: ModernFilterValues) => void;
  className?: string; // nút mở
  style?: CSSProperties;
}
```

- [ ] Giữ nghĩa của LH: chọn trong popup là bản nháp, Áp dụng mới gọi `onApply`; Đặt lại gọi `onApply({})` ngay; đóng popup thì bỏ bản nháp; số trên nút đếm theo `value`. Nhóm không lọc gì thì không có khoá trong kết quả, không bao giờ là mảng rỗng.
- [ ] Định dạng khoảng ngày không đổi, vì LH đọc nó từ URL: `["today"]`, `["yesterday"]`, `["7days"]`, `["30days"]`, `["custom", "YYYY-MM-DD", "YYYY-MM-DD"]`. Ngày tính theo giờ máy.
- [ ] Hàm dịch URL và API (`filter-params.ts`) và cờ `closedSet` ở lại LH; app nối thêm trường vào `ModernFilterGroup` khi cần.
- [ ] Popup rộng 400px, dưới 600px là `100vw - 32px`. Hàng nút dính đáy popup. Chip đang chọn luôn hiện kể cả khi không khớp từ khoá.
- [ ] Test: huỷ rồi mở lại không còn bản nháp; bỏ chọn hết thì khoá biến mất; chọn "7 ngày qua" trả về `["7days"]`.
- [ ] Story mẫu: AppPage có Filter và SearchBar ở `toolbar`, Table trong Panel, Tabs. Dung lượng, smoke, README, changeset `minor`.
- [ ] Commit `feat(ui): ModernFilter` và `test(ui): list page pattern`.

## Kiểm bằng trình duyệt (controller, trước khi mở mỗi PR)

- So với baseline ở `nha-nho`; nhìn thêm `muc-tim` và `ink-mist` sáng, tối.
- Rộng 320, 390, 600, 1000, 1280px và ngang 844×390; `forced-colors`; axe.
- 4d: từng điểm của Review Focus bằng chuột, bàn phím và chạm; Filter, Table, Tabs đặt trong `ModernDialog`; một lượt bấm phím ngẫu nhiên.
- Trang mẫu dựng từ Server Component trong app Next.js của `smoke`.

## Khác LH ngoài bảy điểm trên

- `Stat`, `palette`, `Crumb` đổi thành `ModernStat`, `tone`, `ModernCrumb`; `ariaLabel` của Tabs thành `aria-label`; `component` thành `as`.
- Icon của Stat dùng màu chữ của tone, đậm hơn LH một bậc, đúng luật cặp màu của token.
- StatStrip không tự có lề dưới. Bóng StubCard dùng bậc 3 đã có, thay cho bậc 4.
- MarginRow dưới 600px: hàng nút có thêm 10px phía dưới, để nút không dính vào đường kẻ.
- Nhãn GroupCard dùng màu chữ của tone chính, đậm hơn LH một bậc.
- Bảng: góc bo 18px thay cho 27px; đầu bảng không đổi cỡ khi đang tải.
- Bảng có `basePath` luôn vẽ thanh phân trang khi `total` lớn hơn 0, kể cả lúc tải và lúc trang không có hàng nào. LH ẩn nó, nên người ở trang quá số không có đường quay lại.
- Bảng bỏ qua cả sự kiện từ menu hoặc dialog mở trong hàng: React chuyển nó về hàng qua portal.
- Pagination có ô chọn số dòng mà không có `defaultPageSize` thì link luôn mang `pageSize`. Ở LH, link của trang sau làm mất số dòng vừa chọn.
- Tabs `size="medium"` lớn hơn `small` một bậc (15px, đệm 10/20). Ở LH prop này không đổi gì, và không nơi nào truyền `medium`.
- Ô tìm trong nhóm của bộ lọc bỏ qua dấu: gõ "dai so" ra "Đại số". LH chỉ bỏ qua hoa thường.
- Đầu bảng dính (`stickyHeader`) giữ tiêu đề trên một dòng, để hàng đang focus không bị che khi lùi bằng Shift+Tab.
- Mốc khoảng ngày ("7 ngày qua"…) của `ModernDateTimePicker` không bị `minDateTime`/`maxDateTime` khoá, giống LH. Bản ở bước 3 có khoá, làm bộ lọc không đổi được từ "Hôm qua" sang "7 ngày qua".

## Chưa làm ở bước này

- Nhóm nút chọn một (`ToggleButtonGroup`, 10 chỗ ở LH; và 1 chỗ LH đang mượn Tabs để chọn thứ tự), vòng xoay và thanh tiến độ (`CircularProgress` 77, `LinearProgress` 23 ở LH). Spec chưa có chúng. LH vẫn cần MUI cho tới khi có; bàn khi lập plan đưa lib vào LH.
- Sắp xếp cột, chọn nhiều hàng, cột cố định.
- Sửa LH và MG; bổ sung coverage; phát hành.
