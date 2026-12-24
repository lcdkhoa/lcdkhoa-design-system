# Bước 6, PR 2: Tooltip, Accordion, Avatar, Spinner, ProgressBar và icon — Implementation Plan

> **For agentic workers:** làm lần lượt từng task, mỗi task một commit. Đọc `AGENTS.md` và `docs/agent-handbook/ANTIGRAVITY.md` trước.

**Trạng thái:** owner đã duyệt ngày 2026-12-24 (D-33).

**Goal:** 5 component và 8 icon của PR 2 có trong `@lcdkhoa/ui`, đủ story và test, sẵn sàng để PR 3 gộp vào bản `0.2.0`.

**Architecture:** `ModernTooltip` là vỏ của `src/internal/Tooltip.tsx`, chuyển mọi thuộc tính nhận từ menu hoặc popover xuống nút bằng `Slot` của Radix. Bốn component còn lại là HTML và CSS Modules, không dùng Radix.

**Tech Stack:** không thêm gói nào. `@radix-ui/react-slot` và `@radix-ui/react-tooltip` đã có sẵn.

**Spec:** `docs/superpowers/specs/2026-12-24-step-6-more-components-design.md` mục 4.1 đến 4.5, 5, 7, 8. Kiểu prop của từng component lấy nguyên từ đó, plan không chép lại.

**Cách làm:** implementer theo CLAUDE.md (OrcaRouter, không được thì agy); controller chạy cổng và kiểm; một reviewer Opus độc lập, tối đa 3 vòng. Nhánh `feat/step-6b-display`, có sẵn commit của plan này.

## Đã đo và đã đọc (2026-12-24, token `0.1.1`)

| Điều thấy                                                                                                                                                            | Quyết định trong plan                                                                                                 |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `--lh-tone-warning-fill` trên `--lh-track` chỉ đạt 1,69 đến 2,85:1 ở mọi skin sáng. Ba tone kia thấp nhất 4,20:1. `--lh-tone-warning-text` thấp nhất 5,48:1.         | Thanh tiến độ tone `warning` tô bằng `--lh-tone-warning-text`, ba tone kia dùng `-fill`.                              |
| Radix Tooltip mở ở mọi lần focus, trừ khi con trỏ đang giữ. Chạm thì focus đến sau `pointerup`, và `ModernMenu` gọi `preventDefault()` khi chạm nên Radix bỏ sót nó. | Focus chỉ mở tooltip khi nút khớp `:focus-visible` (Task 5).                                                          |
| `useTriggerId` đọc `id` từ `trigger.props`, nên không thấy `id` của nút nằm trong `ModernTooltip`.                                                                   | Đọc lại `id` thật từ DOM sau khi dựng (Task 6). Không import `ModernTooltip` vào menu: thêm khoảng 28 KB cho mọi app. |
| Trong 19 chỗ `Avatar` ở LH, `ProfileTicket`, `CoursesIndexClient` và `DiscussionThread` tự đặt nền `primary.main` cho chữ hoặc icon.                                 | Chữ thay thế: nền `--lh-tone-primary-fill`, chữ `--lh-tone-primary-on`.                                               |

Hướng làm ở Task 5 và 6 đọc từ mã nguồn Radix, **chưa chạy thử**. Test trình duyệt là chỗ dựa; hướng nào không đạt test thì đổi hướng, không đổi test.

## Global Constraints

- Không thêm gói. Không kiểu hay tên prop nào của Radix trong `.d.ts`.
- Không component nào có lề ngoài. `className`, `style` vào thẻ ngoài cùng.
- Không màu, cỡ chữ, bo góc, bóng viết cứng: dùng `--lh-*`. Mỗi trạng thái chỉ vẽ bằng nền phải có viền hoặc `Highlight` ở forced-colors.
- Trên foil của `ModernStubCard`, control không có nền riêng đọc `--lcd-on-foil` trước token tone (D-25).
- Chuỗi hiển thị có `vi` và `en`.
- `ModernHelpTooltip`, `ModernCopyButton`, `ModernShareButton` giữ nguyên hành vi. Không ảnh mẫu cũ nào đổi.
- Test viết trước, chạy và **thấy đỏ đúng lý do**, rồi mới sửa. Test trình duyệt tìm phần tử theo role và tên.

## Review Focus

- **Chạm vào nút có tooltip:** nút chạy, tooltip không lóe lên (Task 5).
- **Popover đóng vì người dùng bấm sang nút khác:** sau đó Tab quay lại nút thì tooltip vẫn hiện, không bị khoá vĩnh viễn (Task 6).
- **Mở lại accordion khi nó đang đóng dở với `keepMounted={false}`:** nội dung không biến mất sau đó (Task 4).
- **Ô nhập sát mép trong accordion:** viền focus không bị cắt sau khi mở xong (Task 4).
- **`value` lẻ như 33,333:** trình đọc nghe "33", không nghe cả dãy số (Task 2).

## Đăng ký một component

Mỗi component mới thêm vào đủ các chỗ sau, trong commit của chính nó:

- `packages/ui/src/index.ts`: component và kiểu prop.
- `packages/ui/package.json`: `exports` và `typesVersions`. `packages/ui/vite.config.ts`: entry.
- `packages/ui/tests/build-output.test.ts`: `MUST_BE_CLIENT`, cả `.js` và `.cjs`. Cả 5 component đều là client.
- Script `check:package` ở `package.json` gốc, `scripts/size-ui.mjs`, `scripts/smoke-ui.mjs`.
- `packages/ui/size-budget.json`: số đo đầu tiên cộng 10%.
- `packages/ui/README.md`: danh sách component.
- Story có tag `visual`. Không có control nào trong story đó thì thêm tiêu đề vào `STORIES_WITHOUT_CONTROLS` của `tests/browser/keyboard.spec.ts`.

Test đơn vị ở `packages/ui/tests/`. Test trình duyệt cần `npm run build && npm run build-storybook` trước; chạy riêng một file bằng `npx playwright test tests/browser/<file>`.

---

### Task 1: icon

**Files:** tạo `packages/ui/src/icons/{Sun,Moon,Phone,MapPin,Printer,Save,Volume,VolumeOff}Icon.tsx`; sửa `icons/index.ts`, `icons/Icons.stories.tsx`, `THIRD_PARTY_NOTICES.md`, `size-budget.json` (`AllIcons`).

**Interfaces:** mỗi file `export default function XIcon(props: IconProps)`, dựng trên `IconBase` như `EyeOffIcon.tsx`.

- [ ] **Step 1: Test** `icons.test.tsx`: với từng tên trong 8 tên, import từ `src/icons`; dựng không có `title` thì `svg` có `aria-hidden="true"`; có `title="Tên"` thì tìm được bằng `getByRole("img", { name: "Tên" })`. Chạy, thấy đỏ vì thiếu export.
- [ ] **Step 2:** Vẽ icon trong khung 24×24, cùng độ dày nét với icon sẵn có. `VolumeOffIcon` cùng loa với `VolumeIcon`.
- [ ] **Step 3:** Hình lấy từ lucide thì thêm tên icon vào danh sách trong `THIRD_PARTY_NOTICES.md`.
- [ ] **Step 4:** Thêm vào story, chạy lại test. Commit `feat(ui): add eight icons`.

### Task 2: `ModernSpinner` và `ModernProgressBar`

**Files:** tạo hai thư mục component và `packages/ui/tests/progress.test.tsx`; sửa `src/provider/messages.ts`, `packages/design-tokens/tests/contrast-matrix.test.ts`.

**Interfaces:** `ModernMessages` có thêm khoá bắt buộc `progress: string`, "Tiến độ" và "Progress".

- [ ] **Step 1: Test spinner:**
  - mặc định: `getByRole("progressbar", { name: "Đang xử lý…" })`; provider `en` thì tên là "Processing…"; `label` ghi đè;
  - `decorative`: không có role `progressbar`, `aria-hidden="true"`;
  - `size={40}`: rộng và cao `40px`.
- [ ] **Step 2: Test progress bar:**

  | `value`     | `aria-valuenow` | bề rộng phần đầy |
  | ----------- | --------------- | ---------------- |
  | `40`        | `"40"`          | `40%`            |
  | `33.333`    | `"33"`          | `33.333%`        |
  | `-5`, `NaN` | `"0"`           | `0%`             |
  | `140`       | `"100"`         | `100%`           |
  | bỏ trống    | không có        | không đặt        |

  Có `value` thì `aria-valuemin="0"`, `aria-valuemax="100"`. Tên mặc định "Tiến độ". `decorative` như spinner.

- [ ] **Step 3: Test tương phản** trong `contrast-matrix.test.ts`: ở mọi skin và chế độ, màu phần đầy của bốn tone so với `--lh-track` trộn trên `--lh-surface-card` đạt 3:1. Dùng `warning-text` cho `warning`. Không thêm gì vào `KNOWN_LOW`. Thử đổi sang `warning-fill` và thấy test đỏ.
- [ ] **Step 4:** Chạy, thấy đỏ. Viết component.
  - Spinner: vòng `--lh-track`, cung `var(--lcd-on-foil, var(--lh-tone-primary-fill))`; `inherit` thì cung `currentColor`. Độ dày nét bằng `size / 9`, ít nhất 2px. Quay 1s, giảm chuyển động thì nhấp nháy 1,6s, forced-colors như `ModernLoadingOverlay`.
  - Progress bar: rãnh `--lh-track`, bo tròn hai đầu, rộng 100%. Chưa biết tiến độ: một đoạn 40% chạy qua lại; giảm chuyển động thì đứng yên và nhấp nháy. Khi mọi animation bị tắt, đoạn đó vẫn phải thấy được, vì test ảnh tắt animation. Forced-colors: rãnh có viền `CanvasText`, phần đầy `Highlight`.
- [ ] **Step 5: Story** `Feedback/ModernSpinner`, `Feedback/ModernProgressBar`: các cỡ, tone, trạng thái; một story đặt cả hai trên foil của `ModernStubCard`.
- [ ] **Step 6:** Test xanh. Commit `feat(ui): add ModernSpinner and ModernProgressBar`.

### Task 3: `ModernAvatar`

**Files:** tạo thư mục component và `packages/ui/tests/avatar.test.tsx`.

- [ ] **Step 1: Test chữ thay thế:**

  | `name`                        | hiện             |
  | ----------------------------- | ---------------- |
  | `"nguyễn An"`                 | `N`              |
  | `"ánh".normalize("NFD")`      | `Á` (một ký tự)  |
  | `"  đức"`                     | `Đ`              |
  | `""` hoặc chỉ có khoảng trắng | `UserCircleIcon` |

  Có `children` mà không có ảnh thì hiện `children`, không hiện chữ.

- [ ] **Step 2: Test ảnh:** `src=null` hoặc `""` thì không có `<img>`; bắn `error` trên `<img>` thì hiện chữ; sau đó đổi `src` thì `<img>` trở lại. Dựng bằng `renderToString`, đặt `complete = true`, `naturalWidth = 0` cho `<img>`, rồi `hydrateRoot`: hiện chữ, không có `console.error`.
- [ ] **Step 3: Test tên:** mặc định không có role `img` và chữ thay thế nằm trong `aria-hidden`. `alt="Ảnh của An"`: đúng một phần tử `getByRole("img", { name: "Ảnh của An" })`, cả khi có ảnh lẫn khi hiện chữ.
- [ ] **Step 4:** Chạy, thấy đỏ. Viết component: nhớ `src` bị lỗi thay vì cờ `true/false`, để đổi `src` là tự thử lại. Lấy ký tự đầu bằng `Array.from(name.trim().normalize("NFC"))[0]`, viết hoa theo `vi`. Cỡ chữ `size * 0.45`, icon `size * 0.6`. `rounded` bo `min(var(--lh-radius-xs), 25%)`, để avatar 20px không thành hình tròn. Ảnh `object-fit: cover`. Không co lại trong khung flex.
- [ ] **Step 5: Story** `Display/ModernAvatar`: ảnh (data URI, không gọi mạng), chữ, icon, ảnh lỗi, cỡ 20, 40 và 96, hai hình. Test xanh. Commit `feat(ui): add ModernAvatar`.

### Task 4: `ModernAccordion`

**Files:** tạo thư mục component và `packages/ui/tests/accordion.test.tsx`; sửa `ModernStubCard.module.css`, `build-output.test.ts`, `tests/browser/keyboard.spec.ts`; tạo `tests/browser/accordion.spec.ts`.

**Cấu trúc cố định:** `div.root > div.header > (h{n} > button) + div.actions`, rồi `div.panel`. Thẻ `panel` luôn có trong DOM để `aria-controls` luôn trỏ đúng; `keepMounted={false}` chỉ gỡ `children`.

- [ ] **Step 1: Test đơn vị:**
  - nút có `aria-expanded` đúng, `aria-controls` trỏ tới phần tử có thật cả khi đóng; `headingLevel={4}` cho `heading` cấp 4 chứa nút;
  - bấm nút trong `actions`: `onOpenChange` không chạy, nút đó không nằm trong nút đầu mục;
  - có `open` mà app không đổi: vẫn đóng, và mỗi lần bấm gọi `onOpenChange(true)`;
  - `keepMounted`: gõ vào ô bên trong, đóng, mở: chữ còn. `false`: đóng thì ô biến khỏi DOM, và trước lần mở đầu tiên con chưa từng được dựng;
  - `disabled` cùng `defaultOpen`: nội dung vẫn hiện, bấm không đổi;
  - lồng hai khối: đóng khối trong thì khối ngoài vẫn mở.
- [ ] **Step 2: Test trình duyệt** trong `accordion.spec.ts`:
  - đóng với `keepMounted`: Tab từ nút đầu mục đi thẳng ra control sau khối; `getByRole("textbox")` bên trong không thấy;
  - focus đang ở ô bên trong, app đóng khối: focus ở nút đầu mục, cho cả hai giá trị của `keepMounted`;
  - `keepMounted={false}`, bấm đóng rồi bấm mở lại ngay trong lúc chuyển động: sau 1 giây nội dung vẫn còn. `openStory` tắt animation, nên test này mở story bằng `page.goto` để chuyển động còn chạy;
  - `page.emulateMedia({ reducedMotion: "reduce" })`: đóng vẫn gỡ nội dung;
  - chiều cao đầu mục lúc mở bằng lúc đóng; khối có `margin` tính ra `0px`;
  - ô nhập sát mép: khung nội dung đã mở có `overflow` không cắt viền focus.
- [ ] **Step 3: Test bàn phím** trong `keyboard.spec.ts`: Enter và Space đều đóng mở một lần; Tab đi nút đầu mục, `actions`, rồi nội dung.
- [ ] **Step 4:** Chạy, thấy đỏ. Viết component.
  - Nền, viền, bóng và bo góc lấy như `ModernPanel`. `medium`: đệm đầu mục `12px 16px`, tiêu đề `--lh-type-body1-size` đậm 600, nội dung đệm 16px. `small`: `8px 12px`, `--lh-type-body2-size`, 12px. Đường kẻ dưới đầu mục chỉ hiện khi mở và không làm đổi chiều cao.
  - Mũi tên xuống khi đóng, lên khi mở, dùng `ChevronIcon`. Viền focus của nút vẽ vào trong, vì khối cắt phần tràn.
  - Nội dung đóng dùng `inert` cùng `visibility: hidden`. Chuyển động 160ms. Không dựa riêng vào `transitionend` để gỡ `children`: sự kiện này không tới khi chuyển động bị tắt, và nổi lên từ khối lồng bên trong.
  - CSS trạng thái dùng bộ chọn con `>`, không dùng bộ chọn hậu duệ, để khối ngoài không đổi kiểu khối trong.
- [ ] **Step 5: Foil.** Thêm `.lcd-ModernAccordion-root` vào danh sách reset đầu tiên của `ModernStubCard.module.css`, cho cả hai foil. `build-output.test.ts` kiểm `styles.css` có cả hai bộ chọn.
- [ ] **Step 6: Story** `Components/ModernAccordion`: hai cỡ, có icon và `actions`, mở và đóng, `disabled`, lồng nhau, tiêu đề dài không có khoảng trắng. Test xanh. Commit `feat(ui): add ModernAccordion`.

### Task 5: `ModernTooltip`

**Files:** tạo thư mục component và `packages/ui/tests/modern-tooltip.test.tsx`; sửa `src/internal/Tooltip.tsx`, `tests/browser/stories.ts` (`OPEN_LAYERS`), `tests/browser/keyboard.spec.ts`; tạo `tests/browser/tooltip.spec.ts`.

**Interfaces:** `Tooltip` nội bộ có thêm hai prop. Không truyền thì hành vi y như cũ:

```ts
/** Khi true, tooltip đóng và không mở được; cây phần tử giữ nguyên. */
disabled?: boolean; // false
/** "keyboard": focus chỉ mở tooltip khi nút khớp :focus-visible. */
openOnFocus?: "always" | "keyboard"; // "always"
```

`describeByTooltip` nhận thêm `"auto"`: bỏ `aria-describedby` khi chữ của tooltip trùng tên của nút. `ModernTooltip` export lại kiểu `ModernTooltipPlacement`; export cũ ở `ModernHelpTooltip` giữ nguyên.

- [ ] **Step 1: Test đơn vị:**
  - focus nút: `getByRole("tooltip")` có chữ của `title`, nút có `aria-describedby`; Escape đóng, focus ở lại nút;
  - lần lượt `null`, `undefined`, `""`, `false`: focus không hiện gì. Đổi `title` từ `""` sang chữ rồi về `""`: phần tử nút là cùng một node DOM và component con không bị gỡ;
  - `title` trùng `aria-label`, trùng chữ trong nút, hoặc trùng chữ mà `aria-labelledby` trỏ tới: không có `aria-describedby`; khác thì có;
  - nút có sẵn `aria-describedby="hint"`: giữ `hint` và thêm id của tooltip;
  - `ref` và `onClick` riêng của nút vẫn chạy.
- [ ] **Step 2: Test trình duyệt** trong `tooltip.spec.ts`, cho story mặc định:
  - rê chuột thì hiện, rời đi thì ẩn;
  - context có `hasTouch: true`, `tap()`: bộ đếm trong story tăng 1. Theo dõi bằng `MutationObserver` từ trước lúc chạm tới 500ms sau: chưa từng có `[role="tooltip"]` nào vào DOM;
  - nút `disabled` bọc trong `<span>`: rê chuột vẫn hiện.
- [ ] **Step 3:** Chạy, thấy đỏ. Viết component: `<Tooltip …><Slot {...forwarded} ref={ref}>{children}</Slot></Tooltip>`, trong đó `forwarded` là mọi prop ngoài `title`, `placement`, `children`. Các prop này không có trong kiểu công khai.
- [ ] **Step 4: Bàn phím và ảnh.** Thêm `ui-moderntooltip--default` vào `OPEN_LAYERS` với `waitRole: "tooltip"`. Test bàn phím như của `ModernHelpTooltip`.
- [ ] **Step 5: Story** `UI/ModernTooltip`: bốn hướng, chữ dài, nút khoá bọc `<span>`, đổi `title` rỗng. README ghi cách bọc nút khoá và việc tooltip không đặt tên cho nút.
- [ ] **Step 6:** Test mới và `tooltip.test.tsx` cũ đều xanh. Commit `feat(ui): add ModernTooltip`.

### Task 6: tooltip trên nút mở menu và popover

**Files:** sửa `ModernTooltip/index.tsx`, `src/internal/useTriggerId.ts`, `ModernMenu/index.tsx`, `src/internal/PopoverShell.tsx`, `patterns/Overlays.stories.tsx`, `tests/browser/tooltip.spec.ts`, `packages/ui/tests/{menu,popover}.test.tsx`, README.

**Interfaces:** `useTriggerId(trigger: ReactElement, triggerRef: RefObject<HTMLElement | null>): string`. Lần dựng đầu trả về như cũ; sau layout effect trả về `id` thật của phần tử trong `triggerRef` nếu nó khác.

- [ ] **Step 1: Story** `Patterns/Overlays` → `TooltipOnTrigger`: nút "Tài khoản" (tooltip "Mở menu tài khoản") mở `ModernMenu`; nút "Bộ lọc" (tooltip "Lọc danh sách") mở `ModernPopover`; nút "Nút khác" đứng cạnh.
- [ ] **Step 2: Test đơn vị**, cho cả menu và popover với `trigger={<ModernTooltip …><ModernIconButton id="my-button" … /></ModernTooltip>}`: lớp mở ra có `aria-labelledby="my-button"` và tên đúng bằng tên nút. Nút không có `id` cũng đúng tên. `onClick` riêng của nút vẫn chạy.
- [ ] **Step 3: Test trình duyệt:**
  - rê chuột: tooltip hiện. Bấm: menu mở, tooltip mất và không hiện lại khi menu còn mở;
  - đóng menu bằng Escape, bằng chọn một mục, bằng bấm ra ngoài: mỗi cách, focus ở nút và 500ms sau vẫn không có tooltip;
  - sau đó Tab đi rồi Shift+Tab về: tooltip hiện;
  - popover đang mở, bấm "Nút khác": popover đóng. Shift+Tab về "Bộ lọc": tooltip hiện;
  - bàn phím: Enter và mũi tên xuống mở menu như khi không có tooltip;
  - chạm nút: menu mở, chưa từng có tooltip.
- [ ] **Step 4:** Chạy, thấy đỏ. Sửa.
  - `ModernTooltip` truyền `disabled` khi `aria-expanded` nhận từ lớp ngoài là `true`.
  - Khi `aria-expanded` đổi từ `true` sang `false`, bỏ qua lần focus trả về nút. Hết khoá khi nút mất focus, hoặc khi lớp nổi đã trả focus xong mà focus không nằm ở nút. Rê chuột vào nút vẫn mở như thường.
- [ ] **Step 5:** README: mẫu `trigger={<ModernTooltip>…</ModernTooltip>}`, và bọc ngược lại không được hỗ trợ.
- [ ] **Step 6:** Test mới, `npx vitest run --project ui menu popover tooltip dialog` và `npx playwright test tests/browser/layers.spec.ts tests/browser/keyboard.spec.ts` đều xanh. Commit `feat(ui): support a tooltip on a menu or popover trigger`.

### Task 7: changeset và ảnh

- [ ] **Step 1:** `.changeset/step-6b.md`, mức `minor` cho `@lcdkhoa/ui`, tiếng Anh: 5 component, 8 icon, khoá `progress` mới trong `ModernMessages` (app khai đủ bộ chuỗi phải thêm). **Không** chạy `changeset version`: PR 3 làm việc đó cho `0.2.0`, và trong lúc chờ, changeset này chặn việc phát hành nhầm.
- [ ] **Step 2:** `npm run visual:update`. Mong đợi: chỉ có ảnh mới, không ảnh cũ nào đổi.
- [ ] **Step 3: Commit** `test(ui): add screenshots for the step 6b components`.

## Cổng

Chạy theo nhóm; các lệnh trong một nhóm không phụ thuộc nhau nên chạy cùng lúc.

1. `npm run build`
2. `npm run check` · `npm run check:package` · `npm run size` · `npm run build-storybook` · `npm audit --audit-level=high`
3. `npm run smoke`
4. `npm run test:browser`, chạy riêng: chạy cùng `smoke` từng làm test hết giờ
5. `npm run visual:check`, chạy riêng, cần Docker

## Việc của controller

- Bẻ từng hành vi ở Review Focus và thấy đúng test đỏ. Xem Storybook ở ba giao diện, bề rộng điện thoại, chỉ bàn phím; chụp với forced-colors.
- Decision Log, sau khi owner duyệt plan: tone `warning` của thanh tiến độ dùng vai `text`; `useTriggerId` đọc `id` từ DOM; tooltip chỉ mở khi `:focus-visible`.
- `CLAUDE.md` (dòng Status) rồi sinh lại `AGENTS.md`; `PROJECT_MEMORY.md`: trạng thái và bẫy mới.
- Báo owner khi PR sẵn sàng, kèm ảnh. Owner merge. PR này không phát hành gì.

## Ngoài phạm vi

`ModernToggleGroup`, `ModernSlider`, `ModernDrawer` và bản `0.2.0` (PR 3). Thay vòng quay trong `ModernButton`, `ModernLoadingOverlay`, `ModernDropzone` bằng `ModernSpinner`. Sửa LH và MG.
