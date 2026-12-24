# lcdkhoa-design-system — thiết kế

Ngày: 2026-12-22. Trạng thái: **owner đã duyệt (2026-12-22)**.
Nguồn: `littlehouse-project` (LH), `mayguy_onethreefive_nextgen_nextjs` (MG). Quy trình tham khảo: `360f-design-system`.

Ký hiệu: **[Owner]** = owner đã chốt. **[Đề xuất]** = người viết spec tự quyết, owner có thể đổi.

## 1. Mục đích

LH và MG thuộc cùng hệ sinh thái lcdkhoa nhưng mỗi app tự làm component. Repo này gom thiết kế của LH thành
thư viện dùng chung, để app hiện tại và app sau này chỉ cần cài rồi import.

**Mục tiêu**

- Một bộ `Modern*` có hành vi giống nhau ở mọi app, khác nhau chỉ ở skin. **[Owner]**
- LH giữ nguyên giao diện hiện tại sau khi chuyển.
- MG giữ bản sắc "Ink & Mist", có nền sáng và nền tối. **[Owner]**
- Không buộc app dùng MUI, Tailwind hay thư viện form nào.

**Ngoài phạm vi**

- Component nghiệp vụ của LH (mục 5.3), AppShell, Header, BlockEditor, quiz.
- Gỡ hết MUI khỏi LH hoặc MG. 321 file của LH ngoài `Modern*` vẫn import MUI; việc đó làm sau, nếu cần.
- Nâng MG từ MUI 7 lên 9. Lib không cần việc này.
- Nền tối cho LH (LH chỉ có nền sáng, D-157).

**Coi là thất bại nếu**

- Props công khai để lộ kiểu của Radix hoặc MUI, khiến đổi thư viện bên trong làm vỡ app.
- LH đổi giao diện mà không ai chủ ý.
- Một component có hai bản cùng sống: một trong app, một trong lib.

## 2. Các hướng đã cân nhắc

| Hướng                          | Được                                                       | Mất                                                               | Kết quả          |
| ------------------------------ | ---------------------------------------------------------- | ----------------------------------------------------------------- | ---------------- |
| Bọc MUI 9                      | Chuyển code gần như nguyên vẹn                             | App và lib nâng MUI cùng nhau; web Tailwind phải kéo theo Emotion | Loại **[Owner]** |
| Tự viết toàn bộ                | Ít phụ thuộc nhất                                          | Tự làm focus, bàn phím, ARIA cho dialog, select, menu             | Loại             |
| HTML gốc + Radix + CSS Modules | Không dính phiên bản MUI, CSS tĩnh, dùng được với Tailwind | Phải viết lại phần nhìn của 35 component                          | **Chọn**         |

Owner bỏ bước làm thử, làm bộ đầy đủ ngay. **[Owner]**

Số đo JS sau gzip, không tính React (esbuild, 2026-12-22):

| Nhóm                          | MUI + Emotion | Base UI 1.10 | Radix 1.9 |
| ----------------------------- | ------------- | ------------ | --------- |
| Dialog, tooltip, select, menu | 72,3 KB       | 81,9 KB      | 45,3 KB   |

## 3. Cấu trúc repo

Monorepo npm workspaces, Node 24, TypeScript strict.

- `packages/design-tokens` → `@lcdkhoa/design-tokens`
- `packages/ui` → `@lcdkhoa/ui`
- `.storybook` → một Storybook cho cả hai, có nút chọn skin, sáng/tối, vi/en.

`react` và `react-dom` là peer dependency `^19`. `design-tokens` không phụ thuộc React.

**Đầu ra của `ui`:** ESM + CJS + file kiểu; import từ gốc (`@lcdkhoa/ui`) hoặc từng component
(`@lcdkhoa/ui/ModernButton`). File nào dùng hook hoặc sự kiện phải còn `"use client"` sau khi build.

**CSS có hai bản, nội dung như nhau:**

- `styles.css` — không bọc layer.
- `styles.layer.css` — bọc trong `@layer lcdkhoa`. LH và app Tailwind v4 dùng bản này, để CSS của app luôn thắng.

## 4. Token và skin

### 4.1 Tên biến

Giữ tiền tố `--lh-*` và `--font-display|body|mono` như LH. **[Đề xuất]** LH cho người dùng đổi hình khối bằng cách
ghi đè `--lh-*` trên `<html>`, và cho khoá học mang skin của chủ khoá qua một thẻ bọc. Nếu lib đặt tên mới rồi nối
bí danh ở `:root`, bí danh được tính ngay tại `:root` và không theo giá trị ghi đè trong thẻ bọc.

### 4.2 Nội dung chuyển từ LH

`src/styles/{shape,default-shape,page-pattern,oklch,chrome}.ts`, phần chung của `semantic.ts`, các bậc spacing/layout
trong `color.ts`, 6 skin (`nha-nho`, `hoc-vui`, `hop-mau`, `muc-tim`, `bang-xanh`, `tia-sang`). Id skin giữ nguyên vì
`User.themePreset` lưu chuỗi đó. `theme.ts` đang phát các biến khung trang (`--lh-topbar-h`, `--lh-page-max`, …) mà
`ModernAppPage` cần; phần đó chuyển sang gói token.

Ở lại LH: `theme.ts` (theme MUI, đọc giá trị từ gói token), màu loại bài học, bảng màu BlockEditor, thông tin brand
(tên, logo, email, cờ tính năng).

### 4.3 Biến bổ sung

`Modern*` đang lấy một số giá trị từ `theme.palette`, chưa có biến `--lh-*` tương ứng. Gói token phải phát thêm:

- cặp nền/chữ/hover cho sáu màu (primary, accent, success, warning, error, info);
- màu chữ trạng thái đọc được trên nền thẻ (`--lh-tone-<tông>-text`), tách khỏi màu nền;
- hover, selected, focus; màu bảng; màn che sau dialog;
- cỡ chữ, độ đậm và chiều cao dòng của thang typography.

Chỉ thêm. Không đổi tên hoặc giá trị biến đang có.

### 4.4 Sáng và tối

Mỗi skin có `light` bắt buộc và `dark` tuỳ chọn. Skin không có `dark` luôn hiện sáng. Gói token xuất:

- hàm tạo bộ biến CSS từ skin, chế độ sáng/tối và phần ghi đè hình khối;
- file CSS dựng sẵn cho từng skin, áp bằng `data-lh-skin` và `data-lh-scheme`;
- preset cho Tailwind v4, trỏ tới các biến trên.

App tự nạp font. Gói token chỉ tham chiếu biến font.

### 4.5 Skin `ink-mist`

Màu và chữ lấy từ `src/styles/color.ts` và `theme.ts` của MG, bo góc lấy từ `docs/design_philosophy.md`. MG không có dải
màu 50→900 mà gói token cần, nên phải dựng thêm từ các màu gốc.

Nhiều cặp màu chưa đạt 4,5:1, ví dụ ở nền sáng:

| Chỗ                               | Hiện tại  | Tỉ lệ | Xử lý **[Owner]**             |
| --------------------------------- | --------- | ----- | ----------------------------- |
| Chữ trắng trên nút primary        | `#1E88E5` | 3,68  | Nền nút dùng `#1565C0` (5,75) |
| Primary dùng làm chữ trên thẻ     | `#1E88E5` | 3,34  | Chữ dùng `#1565C0` (5,22)     |
| Màu warning dùng làm chữ trên thẻ | `#EAA800` | 1,89  | Biến chữ riêng, đậm hơn       |
| Màu info dùng làm chữ trên thẻ    | `#227C9D` | 4,30  | Biến chữ riêng, đậm hơn       |

`#1E88E5` giữ cho điểm nhấn và viền focus. Khi bật skin này, theme MUI của MG đổi theo ngay, để không có hai màu xanh
cùng lúc.

Màu chữ và nền gốc ở nền tối đạt, nhưng cặp mà `ModernChip` dùng (sắc `dark` trên nền pha loãng) thì không: sắc `dark`
của error và info quá tối trên thẻ tối. Vì vậy test tương phản phải chạy trên **cặp màu component thật sự dùng**, ở mọi
skin và cả hai chế độ.

## 5. Component

### 5.1 Chuyển sang: 35 `Modern*`

- **Hành động, trạng thái:** Button, Chip, CopyButton, ShareButton, Alert, Snackbar, LoadingOverlay, SaveStatus,
  EmptyState, HelpTooltip, NumberBadge
- **Form:** TextField, Field, Toggle, DateTimePicker, Dropzone, ImportButton, SearchBar
- **Lớp phủ:** Dialog, FormDrawer
- **Dữ liệu:** Table, Pagination, Tabs, Filter, StatStrip
- **Bố cục:** AppPage, PageContainer, PageHeader, Breadcrumb, Panel, GroupCard, MarginRow, StubCard, Text, LazyBoundary

Kèm bộ icon của LH (một nguồn hình học duy nhất). Logo Google, Facebook, Messenger và bảng icon môn học ở lại LH. **[Owner]**

### 5.2 Làm mới: 7 `Modern*` **[Owner]**

Cả hai app đang dùng thẳng MUI cho các control này, nên thiếu chúng thì lib chưa phủ được form:
`ModernSelect`, `ModernCheckbox`, `ModernRadio`, `ModernRadioGroup`, `ModernMenu`, `ModernIconButton`. `ModernRadio` đứng riêng dành cho
chỗ mỗi lựa chọn có bố cục của app. `ModernPopover` thêm ở bước 4 (D-21) cho khung nổi không phải menu.

`ModernSelect` nhận `options`, thay cho `ModernTextField select` + `MenuItem` (31 chỗ ở LH).

Bước 6 thêm 8 component nữa: `2026-12-24-step-6-more-components-design.md` (D-30).

### 5.3 Không chuyển

- **Nghiệp vụ, ở lại LH:** FavoriteButton, LessonTypeIcon, OrderStatusChip, PlanIcon, PremiumFeature, UpgradeModal,
  CampaignBadge.
- **Không còn nơi dùng:** InformationCard, SectionNav.

### 5.4 Nền tảng của từng control

- Nút, ô nhập, checkbox, radio, công tắc: thẻ HTML gốc + CSS.
- Dialog, drawer, select, menu, popover, tooltip, tabs, toast: Radix.
- Lịch: giữ logic tự viết của `ModernDateTimePicker`, thay phần khung bằng Radix Popover.

## 6. Quy ước API

1. **Giữ tên và nghĩa của prop đang dùng** (`buttonVariant`, `tone`, `kind`, `labelPlacement`, `severity`, …). Giữ cả
   nhãn nổi (mặc định) lẫn nhãn phía trên của `ModernTextField`.
2. **Bỏ `sx`, `slotProps`, `component`.** Thay bằng `className`, `style`, và prop có tên rõ: `startAdornment`,
   `endAdornment`. Ở control form, `className` và `style` vào thẻ ngoài cùng, mọi thuộc tính gốc còn lại và `ref` vào chính control. Nhãn đóng vai nút dùng `asChild`. `ModernMarginRow` và `ModernPanel` có prop `as` để đổi
   thẻ gốc (ví dụ `li`).
3. **Link:** component có `href` thì render `LinkComponent` do app cung cấp, mặc định là `<a>`.
4. **Control form** nhận `name`, `value`, `defaultValue`, `onChange`, `onBlur`, `ref`, `disabled`, `required`, `id`,
   `error`, `helperText`, và gửi được giá trị trong `<form>` gốc. Ô nhập gốc trả sự kiện DOM; Select, RadioGroup và
   DateTimePicker trả giá trị.
5. **Lib không kèm thư viện form hay kiểm tra dữ liệu.** `useFormErrors` ở lại LH. Bộ test phải có một form chạy bằng
   state thường và cùng form đó chạy bằng `react-hook-form` (chỉ là devDependency).
6. **Không để lộ kiểu của Radix** trong file kiểu công khai; CI kiểm việc này.
7. **`ModernUIProvider`** (tuỳ chọn) nhận `locale`, `messages`, `LinkComponent`, `navigate`, `portalContainer`. Không có
   provider thì component vẫn chạy: tiếng Việt, thẻ `<a>`.
8. **Chữ có sẵn** vi và en trong lib. Component nhận callback thay vì tự gọi toast hay router của app.
9. Lib không gọi mạng, không đọc cookie hay `localStorage`.

## 7. Đưa vào LH

- **Lớp chuyển tiếp tại chỗ cũ.** `src/components/ModernX/index.tsx` thành file mỏng: bọc component của lib bằng
  `styled()` của MUI để giữ `sx`, nối `LinkComponent`, i18n, snackbar. Nhờ vậy 237 file import và 284 chỗ truyền `sx`
  phần lớn không phải sửa. Cách này chưa chạy thử. File mỏng không chứa giao diện hay logic riêng, nên không phải bản sao.
  Dự án kết thúc khi các file này còn đó; gỡ chúng là việc riêng, không chặn `1.0.0`. **[Đề xuất]**
- **Phải sửa ở nơi gọi:** 41 chỗ dùng `slotProps`, 48 chỗ dùng `component` trên nút, khoảng 11 chỗ trên `ModernMarginRow`
  và `ModernPanel`, 31 chỗ dùng `select`.
- **Mức giống bản cũ:** ảnh tĩnh so bằng `playwright.visual.config.ts` có sẵn của LH. Mỗi điểm khác phải được owner chấp
  nhận trước khi cập nhật ảnh chuẩn. Chuyển động không cần giống hệt: bỏ gợn sóng khi bấm của MUI, hiệu ứng mở/đóng làm
  lại bằng CSS. **[Đề xuất]**
- **Một nguồn biến `--lh-*`:** `[data-lh-skin]` và `:root` cùng độ đặc hiệu, nên cái nào nạp sau thì thắng. LH đang phát
  `--lh-*` ở `:root` qua theme, vì vậy chỉ dùng một trong hai: file CSS của gói, hoặc `skinCssVars()` trong theme.
- **Danh sách skin:** `SKIN_IDS` của gói có cả `ink-mist`. LH giữ danh sách cho phép riêng 6 skin.
- **Thứ tự CSS:** Emotion của LH không nằm trong layer, nên `sx` luôn thắng `styles.layer.css`.
- **Popup MUI trong dialog Radix:** dialog Radix chặn chuột và giữ focus, nên menu MUI mở ra ngoài `body` sẽ không bấm
  được. Quét thấy 4 file vừa có dialog `Modern*` vừa có popup MUI: `CourseFileHub.tsx`, `QuizEditor.tsx`,
  `HeaderAuth.tsx`, `ClassBar.tsx`. Popup nằm ở component con chưa đếm được. Trước khi đổi Dialog và FormDrawer phải rà
  hết 77 chỗ dùng và chuyển popup bên trong sang lib cùng lúc.
- **Skin theo khu vực:** popup đưa ra `body` không nhận biến của thẻ bọc skin. LH hôm nay cũng vậy; giữ nguyên hành vi,
  chỗ nào cần thì truyền `portalContainer`.
- **Ngân sách JS:** bốn route được canh chỉ còn dư 13 đến 20 KB, trong khi MUI vẫn nằm trên các trang đó và nhóm lớp phủ
  Radix nặng 45 KB. Lớp phủ phải tải khi cần, hoặc gỡ popup MUI khỏi các route đó trong cùng đợt. Vẫn vượt thì dừng và hỏi
  owner; không tự nâng ngân sách. **[Đề xuất]**
- **Test `Modern*` hiện có:** nhiều test soi class của MUI hoặc đọc style tính toán, nên không thể giữ nguyên. Ý kiểm tra
  phải được giữ: viết lại theo hành vi trong lib; phần còn lại ở LH chỉ kiểm lớp chuyển tiếp. Mỗi test bị bỏ phải nêu lý do.
- **Cổng phải xanh:** `test:layout`, `test:visual`, `test:bundle`, `test:style-literals`, `test:input-labels`, story.
- Bắt đầu sau khi epic hiệu năng và bảo mật của LH đóng, vì thay đổi này chạm nhiều file.

## 8. Đưa vào MG

- Giữ MUI 7. Thêm hai gói, bật skin `ink-mist`, nối `ThemeContext` hiện có với `data-lh-scheme`.
- `color.ts` và theme MUI của MG đọc giá trị từ gói token.
- Thay dần: nút, ô nhập, dialog, tooltip, empty state, thanh tìm kiếm. Card, landing, resume và phần in PDF giữ nguyên.
- Control đã thay mang **hình dáng của `Modern*` với màu và font Ink & Mist**. Nút hiện tại của MG (viền mực 2px, viền cầu
  vồng khi rê chuột) không có trong lib và sẽ mất. **[Owner]**
- MG không có test, nên chụp ảnh từng trang ở sáng/tối, máy tính/điện thoại trước và sau để so.

## 9. Chất lượng, bảo mật, phát hành

- **Story:** mỗi component xong phải có story đi kèm trong cùng commit, đủ biến thể và trạng thái; thiếu story là chưa
  xong. **[Owner]**
- **Test khi đang làm component:** vừa đủ để bắt lỗi thật: mọi story render được, thêm vài test hành vi cho component có
  logic (bàn phím, callback, gửi form). Không đặt ngưỡng coverage. **[Owner]**
- **Test khi đã đủ component (bước 5):** axe cho mọi story; thao tác bàn phím cho mọi control; so ảnh trên Linux với
  `nha-nho` sáng, `ink-mist` sáng và tối; coverage từ 90%.
- **CI:** typecheck, lint, test, build, kiểm gói (`publint`, `attw`), dung lượng từng component, cài thử vào một app
  Next 16 và một app Tailwind v4.
- **Bảo mật:** không có script lúc cài; không `dangerouslySetInnerHTML`; lockfile và `npm audit` trong CI; phát hành từ
  GitHub Actions bằng OIDC, không lưu token npm.
- **Nhánh phát hành:** `release/publish` là nhánh duy nhất được publish. Trước khi phát hành, owner merge `main` vào nhánh
  này rồi gắn tag trên đó; tag kích hoạt workflow publish. **[Owner]** Tag của Git không thuộc nhánh nào, nên workflow phải
  tự kiểm commit được gắn tag có nằm trong `origin/release/publish`, không có thì dừng.
- **Phiên bản:** SemVer + changesets. `0.x` cho tới khi cả hai app chạy production, sau đó `1.0.0`.
- **Nơi phát hành:** npm công khai, giấy phép MIT, ai cũng dùng được. **[Owner]** GitHub Packages bắt có token kể cả khi cài gói public, kéo theo việc
  giữ token ở Docker, CI và Vercel.
- **Bản quyền:** không chép code từ `360f-design-system` (`UNLICENSED`, của công ty), chỉ tham khảo quy trình. Một số
  icon của LH port từ lucide, nên gói phải kèm ghi chú bản quyền của lucide.

## 10. Thứ tự làm

1. Dựng repo, CI, Storybook; gói token với 6 skin + `ink-mist`.
2. Icon và component không có lớp phủ: Button, IconButton, Chip, NumberBadge, Alert, EmptyState, SaveStatus, CopyButton,
   ShareButton.
3. HelpTooltip, vì Field và TextField cần nó, rồi control form. Hai PR: ô nhập trước, Select và DateTimePicker sau.
4. Menu, ImportButton, Popover, Snackbar, LoadingOverlay (PR 4a), Dialog, FormDrawer (PR 4b), rồi dữ liệu và bố cục theo plan riêng. Trước bước 3 phải chốt biến bóng cho lớp nổi: gói mới có `--lh-card-shadow`, còn LH
   dựng bóng tooltip và menu từ `shadowStrength` trong theme MUI.
5. Bổ sung test cho đủ mức ở mục 9, rồi phát hành `0.1.0`. Quy trình phát hành phải build trước
   khi đóng gói và theo luật nhánh `release/publish` ở mục 9.
6. Đưa vào LH.
7. Đưa vào MG. Hai app chạy ổn trên production thì phát hành `1.0.0`.

Mỗi bước một PR, owner bấm Merge. Vai làm việc theo quy ước của LH: Claude viết spec, plan, brief và kiểm tra;
OrcaRouter hoặc agy viết code; một reviewer độc lập.

## 11. Việc chỉ owner làm được

Cần trước bước 1, vì tên gói nằm trong mọi câu import và cấu hình CI:

- Tạo tài khoản hoặc tổ chức npm giữ scope `@lcdkhoa`. Chưa kiểm tra scope còn trống. Nếu đã có người lấy thì đổi tên.
- ~~Tạo repo GitHub công khai~~: xong, `https://github.com/lcdkhoa/lcdkhoa-design-system`.

Cần trước bước 5: bật quyền phát hành OIDC trên npm.

## 12. Để người làm tự quyết

Công cụ build, cách chia file CSS, công cụ so ảnh, tên biến bổ sung ở 4.3, cách chuyển `sx` trên icon của LH (đếm trước
khi chọn), ngưỡng dung lượng (đo bản đầu rồi chốt +10%).
