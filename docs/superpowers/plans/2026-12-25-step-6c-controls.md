# Bước 6, PR 3: ToggleGroup, Slider, Drawer và bản `0.2.0` — Implementation Plan

> **For agentic workers:** làm lần lượt từng task, mỗi task một commit. Đọc `AGENTS.md` và `docs/agent-handbook/ANTIGRAVITY.md` trước.

**Trạng thái:** owner đã duyệt ngày 2026-12-25 (D-34).

**Goal:** `ModernToggleGroup`, `ModernSlider`, `ModernDrawer` có trong `@lcdkhoa/ui`, đủ story và test; hai gói lên `0.2.0`, sẵn sàng để owner phát hành.

**Architecture:** ToggleGroup và Slider là thẻ `<input>` gốc với CSS Modules. Drawer là vỏ mỏng của `src/internal/ModalShell`; `ModalShell` chỉ đổi một chỗ, để khung trượt vào được từ bên trái.

**Tech Stack:** không thêm gói nào.

**Spec:** `docs/superpowers/specs/2026-12-24-step-6-more-components-design.md` mục 4.6 đến 4.8, 7, 8. Kiểu prop lấy nguyên từ đó, plan không chép lại.

**Cách làm:** implementer theo CLAUDE.md (OrcaRouter, không được thì agy); controller chạy cổng và kiểm; một reviewer Opus độc lập, tối đa 3 vòng. Nhánh `feat/step-6c-controls`, có sẵn commit của plan này.

## Đã đo (2026-12-25)

Sự kiện và bố cục: Chromium, Firefox và WebKit trong image Playwright 1.66.1. Màu: token hiện tại, mọi skin và chế độ.

| Điều thấy                                                                                                                                                                               | Quyết định trong plan                                                                                                                                |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Kéo slider đi rồi về chỗ cũ mới thả: cả ba trình duyệt không phát `change`. `AudioPlayer` của MG thoát trạng thái đang tua bằng sự kiện thả tay, nên sẽ kẹt.                            | `onCommit` không dựa vào `change`. Có `input` trong lúc giữ thì chạy khi thả (`pointerup`, `pointercancel`); có `input` lúc không giữ thì chạy ngay. |
| Khi kéo, mọi `input` đến trước `pointerup`. Chạm nhanh cũng vậy. Thả tay ngoài slider vẫn có `pointerup`.                                                                               | Nghe `pointerup` ở `document`, không cần hẹn giờ.                                                                                                    |
| Ô con có `height: 100%` trong khung cuộn `flex: 1` cao đúng bằng khung. `PlayerShell` của LH cần điều này.                                                                              | Nội dung `ModernDrawer` nằm trong `ModalShellBody` với `flex: 1; min-height: 0`.                                                                     |
| `--lh-tone-primary-text` trên `-soft` hoặc `--lh-state-selected` ở nền `raised` xuống 4,42:1. `-text` trên `--lh-surface-card` luôn trên 4,5:1. `-fill` trên `raised` thấp nhất 4,58:1. | Mục đang chọn: nền `--lh-surface-card`, chữ `--lh-tone-primary-text`, viền `--lh-tone-primary-fill`. Không tô nền nhạt.                              |
| `--lh-tone-primary-fill` trên `--lh-track` thấp nhất 4,11:1; trên nền trang và thẻ thấp nhất 4,89:1.                                                                                    | Phần đã kéo và núm của slider dùng `-fill`, đạt 3:1, không cần thêm viền.                                                                            |

## Ba điểm owner đã duyệt

Spec không nói rõ; owner đồng ý ngày 2026-12-25.

1. **Kiểu nhìn ToggleGroup:** một khay nền `raised`, mỗi mục là một ô bo góc, mục đang chọn nổi lên với viền màu chính. Giống nhóm chọn giới tính ở trang hồ sơ LH, không giống dải nút MUI liền viền ở các chỗ còn lại. Dải liền viền nhìn hỏng khi xuống dòng.
2. **Chọn nhiều:** mảng trả về chỉ gồm giá trị có trong `options`. App giữ giá trị lạ trong `value` thì nó mất ở lần bấm kế tiếp.
3. **Nút đóng ẩn của Drawer** là điểm dừng Tab đầu tiên, hiện ở góc trên phải khi focus tới.

## Global Constraints

- Không thêm gói. Không kiểu hay tên prop nào của Radix trong `.d.ts`.
- Không component nào có lề ngoài. `className`, `style` vào thẻ ngoài cùng; `ref` và thuộc tính gốc còn lại của Slider vào `<input>`.
- Không màu, cỡ chữ, bo góc, bóng viết cứng: dùng `--lh-*`. Mỗi trạng thái chỉ vẽ bằng nền phải có viền hoặc `Highlight` ở forced-colors.
- Trên foil của `ModernStubCard`, control không có nền riêng đọc `--lcd-on-foil` trước token tone; component có nền riêng vào danh sách reset (D-25).
- Chữ 4,5:1; phần đã đầy, núm slider, viền mục đang chọn 3:1. Không thêm gì vào `KNOWN_LOW`.
- `ModernDialog`, `ModernFormDrawer`, `ModernRadioGroup` giữ nguyên hành vi. Không ảnh mẫu cũ nào đổi.
- Test viết trước, chạy và **thấy đỏ đúng lý do**, rồi mới sửa. Test trình duyệt tìm phần tử theo role và tên.

## Review Focus

- **Kéo slider đi rồi về chỗ cũ:** `onCommit` vẫn chạy đúng một lần (Task 2).
- **`value` của slider do app đổi liên tục, hoặc lệch `step`, hoặc ngoài khoảng:** phần tô màu và số khớp với vị trí núm (Task 2).
- **Nhiều mục, chữ dài, màn hẹp:** nhóm xuống dòng, không cắt chữ giữa từ khi còn chỗ, không tràn ngang (Task 1).
- **Kiểu chọn nhiều không điều khiển, sau khi form reset:** lần bấm kế tiếp trả về mảng tính từ trạng thái đã reset (Task 1).
- **Drawer mở từ trái có nội dung ngắn, dài, hoặc `height: 100%`:** cuộn trong khung, nút đóng ẩn không trôi theo (Task 3).

## Đăng ký một component

Mỗi component mới thêm vào đủ các chỗ sau, trong commit của chính nó:

- `packages/ui/src/index.ts`: component và kiểu prop.
- `packages/ui/package.json`: `exports` và `typesVersions`. `packages/ui/vite.config.ts`: entry.
- `packages/ui/tests/build-output.test.ts`: `MUST_BE_CLIENT`, cả `.js` và `.cjs`.
- Script `check:package` ở `package.json` gốc, `scripts/size-ui.mjs`, `scripts/smoke-ui.mjs`.
- `packages/ui/size-budget.json`: số đo đầu tiên cộng 10%.
- `packages/ui/README.md`: danh sách component.
- Một story có tag `visual`.

Test đơn vị ở `packages/ui/tests/`. Test trình duyệt cần `npm run build && npm run build-storybook` trước; chạy riêng một file bằng `npx playwright test tests/browser/<file>`.

---

### Task 1: `ModernToggleGroup`

**Files:** tạo thư mục component, `packages/ui/tests/toggle-group.test.tsx`, `tests/browser/toggle-group.spec.ts`; sửa `ModernStubCard.module.css`, `build-output.test.ts`, `tests/browser/keyboard.spec.ts`.

**Cấu trúc cố định:** `div.root[role] > label.option > (input + span.content)`. `input` phủ kín `label` (`position: absolute; inset: 0; margin: 0; appearance: none`), **không** ẩn bằng `opacity` hay `srOnly`: chính nó vẽ nền, viền của mục đang chọn và viền focus. `span.content` nằm trên với `pointer-events: none`.

- [ ] **Step 1: Test chọn một:**
  - `radiogroup` có tên từ `aria-label`; các mục là `radio`; `aria-label` của một mục thay cho chữ của nó;
  - bấm mục khác: `onChange("b")` một lần. Bấm lại mục đang chọn: không gọi;
  - có `value` mà app không đổi: `onChange` chạy, mục cũ vẫn được chọn;
  - `value=""`: không mục nào được chọn;
  - hai nhóm không truyền `name` trên cùng trang không ảnh hưởng nhau;
  - `name` và `required`: `FormData` có đúng giá trị; chưa chọn thì `form.checkValidity()` là `false`; nhóm có `aria-required="true"`;
  - `ref`: mục đang chọn; chưa chọn thì mục bật đầu tiên.
- [ ] **Step 2: Test chọn nhiều:**
  - nhóm có role `group`, các mục là `checkbox`;
  - `options` là a, b, c, `value={["c"]}`, bấm `a`: `onChange(["a", "c"])`. Bỏ mục cuối cùng: `onChange([])`;
  - mục `disabled` đang chọn vẫn còn trong mảng khi bấm mục khác;
  - `value={["x", "a"]}`, `x` không có trong `options`, bấm `b`: `onChange(["a", "b"])`;
  - không điều khiển, `defaultValue={["a"]}`: bấm `b`, `form.reset()`, bấm `c`: lần gọi cuối là `["a", "c"]`;
  - `required` không đặt lên checkbox nào.
- [ ] **Step 3: Test chung:** `onBlur` không chạy khi focus chuyển giữa hai mục, chạy một lần khi ra ngoài nhóm. `disabled` khoá mọi mục.
- [ ] **Step 4: Test trình duyệt** trong `toggle-group.spec.ts`:
  - khung 200px, năm mục, thử cả hai giá trị của `fullWidth`: `scrollWidth <= clientWidth`, có ít nhất hai dòng, và mục "Thoải mái" không bị ngắt giữa từ;
  - một mục dài hơn khung, không có khoảng trắng: vẫn không tràn;
  - `fullWidth` đủ chỗ: các mục rộng bằng nhau, lệch dưới 1px;
  - chọn mục khác không làm mục nào đổi bề rộng;
  - mỗi mục cao ít nhất 24px ở cỡ `small`;
  - trang cuộn dài, bấm một mục: `scrollY` không đổi.
- [ ] **Step 5: Test bàn phím** trong `keyboard.spec.ts`. Chọn một: một điểm dừng Tab, mũi tên đổi lựa chọn và bỏ qua mục khoá. Chọn nhiều: mỗi mục một điểm dừng, Space bật tắt.
- [ ] **Step 6:** Chạy, thấy đỏ. Viết component.
  - Khay: nền `--lh-surface-raised`, viền `--lh-border-subtle`, bo `--lh-radius-sm`, đệm 3px, khoảng cách 2px, `flex-wrap: wrap`. Không `fullWidth` thì khay ôm nội dung, `max-width: 100%`.
  - Mục: bo `--lh-radius-xs`, chữ đậm 600 ở mọi trạng thái. `small`: `--lh-type-body2-size`, đệm `4px 12px`, cao ít nhất 28px. `medium`: `--lh-type-body1-size`, đệm `6px 18px`, cao ít nhất 36px. `icon` đứng trước chữ, cách 6px.
  - `fullWidth`: mục `flex: 1 1 0`. Mọi mục `max-width: 100%` và `overflow-wrap: break-word`; `anywhere` làm bề rộng nhỏ nhất còn một ký tự nên mục không xuống dòng.
  - Chưa chọn: chữ `--lh-text-secondary`; rê chuột: nền `--lh-state-hover`, chữ `--lh-text-primary`. Đang chọn: nền `--lh-surface-card`, viền 1px `--lh-tone-primary-fill`, chữ `--lh-tone-primary-text`. Viền trong suốt có sẵn ở mục chưa chọn. Khoá: `--lh-text-disabled`, viền mục đang chọn pha 50%.
  - Forced-colors: mục đang chọn nền `Highlight`, chữ `HighlightText`.
  - Kiểu chọn nhiều không điều khiển: đọc `checked` của các ô trong nhóm lúc `onChange`, không giữ state riêng.
- [ ] **Step 7: Foil.** Thêm `.lcd-ModernToggleGroup-root` vào danh sách reset đầu tiên của `ModernStubCard.module.css`, cả hai foil. `build-output.test.ts` kiểm `styles.css` có cả hai bộ chọn.
- [ ] **Step 8: Story** `UI/ModernToggleGroup`: hai cỡ, có icon, `fullWidth`, chọn nhiều, mục khoá, nhóm khoá, trong `ModernField`, trên foil, khung 200px, `label` có `ModernChip`. Test xanh. Commit `feat(ui): add ModernToggleGroup`.

### Task 2: `ModernSlider`

**Files:** tạo thư mục component, `packages/ui/tests/slider.test.tsx`, `tests/browser/slider.spec.ts`; sửa `tests/browser/keyboard.spec.ts`, `packages/design-tokens/tests/contrast-matrix.test.ts`.

**Cấu trúc cố định:** `span.root > (span.track > span.fill) + marks + input + span.value[aria-hidden]`. Tỉ lệ đã kéo nằm ở biến `--lcd-slider-ratio` (0 đến 1) trên `root`. Tâm núm ở `ratio * (100% - núm) + núm / 2`; phần tô, vạch và số đều dùng công thức này, nếu không sẽ lệch núm ở hai đầu.

- [ ] **Step 1: Test giá trị:**

  | prop                                                  | `--lcd-slider-ratio` |
  | ----------------------------------------------------- | -------------------- |
  | `value={25}`                                          | `0.25`               |
  | không `value`, không `defaultValue`                   | `0.5`                |
  | `min={-50} max={50} value={0}`                        | `0.5`                |
  | `min={10} max={10} value={10}`                        | `0`                  |
  | `value={140}`                                         | `1`                  |
  | `min={0} max={100} step={5} value={33}`               | `0.35`               |
  | `value={25}`, đổi sang `value={60}`                   | `0.6`                |
  | `defaultValue={20}`, đổi thành 80, rồi `form.reset()` | `0.2`                |

  `renderToString` với `value={25}` đã có `0.25`, để trang dựng từ server không nhảy. Có `value` mà app không đổi: sau `input`, tỉ lệ về như cũ.

- [ ] **Step 2: Test tên và chữ:** `formatValue={(v) => v + "%"}` cho `aria-valuetext="25%"`, và số hiện là "25%"; không có `formatValue` thì không có `aria-valuetext`, số là "25". `aria-valuetext` do app truyền được giữ. `showValue={false}`: không có `span.value`.
- [ ] **Step 3: Test vạch:** `min={0} max={100} step={10}`: 11 vạch. `min={0.02} max={0.25} step={0.005}`: 47 vạch. `step={2}` trên 0–100 (51 vạch), `step="any"`, và mặc định: không vạch nào.
- [ ] **Step 4: Test trình duyệt** trong `slider.spec.ts`, story đếm số lần `onChange` và `onCommit`:

  | thao tác                            | `onCommit`                               |
  | ----------------------------------- | ---------------------------------------- |
  | kéo từ 50 tới 80, thả               | một lần, 80, không lần nào trước khi thả |
  | kéo từ 50 tới 80, về 50, thả        | một lần, 50                              |
  | kéo rồi thả ngoài slider            | một lần                                  |
  | bấm đúng vào núm, không đổi giá trị | không                                    |
  | mũi tên phải hai lần                | hai lần                                  |
  | mũi tên phải khi đã ở `max`         | không                                    |
  | chạm (`hasTouch`, `tap`) chỗ khác   | một lần                                  |

  Thêm: ở `min`, giữa và `max`, tâm số hiện ra lệch tâm núm dưới 1px (tâm núm tính theo công thức trên; controller xem lại bằng mắt); số hiện khi rê, khi focus bằng bàn phím và khi kéo, ẩn khi rời đi; vùng chạm cao ít nhất 24px ở cả hai cỡ; `margin` là `0px`.

- [ ] **Step 5: Test bàn phím** trong `keyboard.spec.ts`: Home, End, mũi tên, PageUp đổi giá trị; slider khoá bị bỏ qua khi Tab.
- [ ] **Step 6: Test tương phản** trong `contrast-matrix.test.ts`: `--lh-tone-primary-fill` trên `--lh-surface-page`, `-card`, `-raised` và trên `--lh-track` trộn với từng nền đó, đạt 3:1.
- [ ] **Step 7:** Chạy, thấy đỏ. Viết component.
  - Tỉ lệ đầu tiên tính từ prop khi dựng. Sau mỗi lần dựng, layout effect đọc lại `input.value`, `min`, `max` thật, vì trình duyệt tự làm tròn theo `step` và kẹp khoảng. Form reset: đọc lại sau `setTimeout(0)`, như `ModernTextField`.
  - `onCommit`: theo bảng đo ở đầu plan; truyền giá trị của `input` cuối cùng, kể cả khi app không nhận giá trị đó. Gỡ listener trên `document` khi component bị gỡ. `onChange`, `onPointerDown` của app vẫn chạy.
  - `medium`: cao 32px, núm 20px, rãnh 6px. `small`: cao 24px, núm 14px, rãnh 4px. Rộng 100%. `touch-action: pan-y`.
  - Rãnh gốc trong suốt; kiểu núm viết riêng cho `::-webkit-slider-thumb` và `::-moz-range-thumb`, không gộp bộ chọn.
  - Phần tô và núm: `var(--lcd-on-foil, var(--lh-tone-primary-fill))`. Rãnh: `--lh-track`. Vạch: `--lh-tone-primary-on` trên phần đã kéo, `--lh-text-secondary` trên phần còn lại. Khoá: `--lh-text-disabled`. Số: `--lh-tooltip-bg`, `--lh-tooltip-text`, `--lh-tooltip-border`.
  - Viền focus vẽ trên `<input>`. Forced-colors: rãnh có viền `CanvasText`, phần tô và núm `Highlight`.
- [ ] **Step 8: Story** `UI/ModernSlider`: hai cỡ, `marks`, `showValue` với `formatValue`, khoá, đổi màu bằng `style={{ "--lh-tone-primary-fill": "var(--lh-tone-success-fill)" }}`, trên foil, trong form có nút reset, đếm sự kiện. README ghi `onCommit` và cách đổi màu. Test xanh. Commit `feat(ui): add ModernSlider`.

### Task 3: `ModernDrawer`

**Files:** tạo thư mục component, `packages/ui/tests/drawer.test.tsx`, `tests/browser/drawer.spec.ts`; sửa `src/internal/ModalShell/ModalShell.module.css`, `tests/browser/stories.ts` (`OPEN_LAYERS`), `tests/browser/keyboard.spec.ts`.

- [ ] **Step 1: Test đơn vị:**
  - `getByRole("dialog", { name: "Menu chính" })`; không có `console.error` nào (Radix báo lỗi khi thiếu tiêu đề);
  - `className`, `style` vào khung; `--lh-*` trong `style` có trên khung (`PlayerShell` của LH truyền màu theo cách này);
  - nút đóng tên "Đóng", provider `en` là "Close"; bấm thì `onClose` chạy một lần;
  - bấm link trong nội dung: `onClose` không chạy;
  - `open={false}`: không có gì trong DOM.
- [ ] **Step 2: Test trình duyệt** trong `drawer.spec.ts`:
  - `side="left"`: mép trái khung ở 0; `"right"`: mép phải ở mép màn hình; cao bằng màn hình;
  - màn 1280px, `width={280}`: rộng 280px. Màn 320px, `width={320}`: rộng 86% màn hình, và chạm phần nền còn lại thì đóng;
  - nội dung dài cuộn trong khung, trang phía sau không cuộn; con có `height: 100%` cao bằng khung;
  - chưa focus: nút đóng không thấy. Tab lần đầu: nút đóng hiện trọn trong khung, cả khi nội dung đã cuộn xuống;
  - Escape đóng và trả focus về nút mở;
  - mở `ModernDialog` từ trong drawer: Escape đầu đóng dialog, Escape sau đóng drawer;
  - chuyển động: `getAnimations()` ngay sau khi mở có khung đầu `translateX(-100%)` với `left`, `translateX(100%)` với `right` và với `ModernFormDrawer`. Mở story bằng `page.goto`, vì `openStory` tắt animation.
- [ ] **Step 3:** Chạy, thấy đỏ. Viết component.
  - `ModalShell` với `layer="drawer"`. Trong đó lần lượt: `ModalShellTitle` ẩn bằng `srOnly.module.css` chứa `aria-label`, nút đóng, rồi `ModalShellBody` bọc `children` với `flex: 1; min-height: 0`.
  - Khung: nền `--lh-surface-card`, bóng `--lh-elevation-16`, rộng `min(width, 86vw)`, cao `100dvh` có dự phòng `100vh`. Đệm chỉ có `env(safe-area-inset-*)` ở cạnh trên, dưới và cạnh sát mép màn hình.
  - Nút đóng: `ModernIconButton`, neo góc trên phải của khung, ngoài vùng cuộn, có nền `--lh-surface-card`; ẩn kiểu `srOnly` cho tới khi `:focus`.
  - `ModalShell.module.css`: khung đầu của `lcdModalDrawerIn` thành `translateX(var(--lcd-drawer-from, 100%))`. Drawer bên trái đặt biến đó là `-100%`.
- [ ] **Step 4: Bàn phím và ảnh.** Thêm `ui-moderndrawer--default` vào `OPEN_LAYERS` với `waitRole: "dialog"`. Test bàn phím: Tab đi nút đóng, các link, rồi vòng lại nút đóng; Enter trên nút đóng thì đóng.
- [ ] **Step 5: Story** `UI/ModernDrawer`: menu bên trái, mục lục bên phải, nội dung dài, `height: 100%`, mở dialog từ trong. README: app tự gọi `onClose` khi bấm link; muốn ẩn theo bề rộng màn hình thì đổi `open`, đừng ẩn khung bằng CSS, vì lớp nền vẫn còn.
- [ ] **Step 6:** Test mới, `npx vitest run --project ui dialog` và `npx playwright test tests/browser/layers.spec.ts` đều xanh. Commit `feat(ui): add ModernDrawer`.

### Task 4: ảnh và bản `0.2.0`

- [ ] **Step 1:** `npm run visual:update`. Mong đợi: chỉ có ảnh mới, không ảnh cũ nào đổi. Commit `test(ui): add screenshots of the step 6c components`.
- [ ] **Step 2:** `.changeset/step-6c.md`, mức `minor` cho `@lcdkhoa/ui`, tiếng Anh, nêu ba component mới.
- [ ] **Step 3:** `npx changeset version`, rồi `npm install --package-lock-only --ignore-scripts`. Mong đợi: cả hai gói ở `0.2.0`, `ui` phụ thuộc `^0.2.0`, `.changeset/` chỉ còn `config.json`, changelog của `ui` có nội dung của `step-6b.md` và `step-6c.md`, lockfile không đổi gì khác.
- [ ] **Step 4: Commit** `chore: version 0.2.0`.

## Cổng

Chạy theo nhóm; các lệnh trong một nhóm không phụ thuộc nhau nên chạy cùng lúc.

1. `npm run build`
2. `npm run check` · `npm run check:package` · `npm run size` · `npm run build-storybook` · `npm audit --audit-level=high`
3. `npm run smoke`
4. `npm run test:browser`, chạy riêng: chạy cùng `smoke` từng làm test hết giờ
5. `npm run visual:check`, chạy riêng, cần Docker

## Việc của controller

- Bẻ từng hành vi ở Review Focus và thấy đúng test đỏ. Xem Storybook ở ba giao diện, bề rộng điện thoại, chỉ bàn phím; chụp với forced-colors.
- Bộ test chỉ chạy Chromium. Mở story của Slider và ToggleGroup bằng Firefox và WebKit trong image Playwright, chụp và xem núm, rãnh, vạch.
- Decision Log, sau khi owner duyệt plan: cách `onCommit` chạy; kiểu nhìn và mảng trả về của ToggleGroup; nút đóng ẩn của Drawer.
- `CLAUDE.md` (dòng Status) rồi sinh lại `AGENTS.md`; `PROJECT_MEMORY.md`: trạng thái và bẫy mới.
- Báo owner khi PR sẵn sàng, kèm ảnh. Owner merge, rồi gõ `/publish 0.2.0`.

## Ngoài phạm vi

Sửa LH và MG. Slider hai đầu hoặc dọc. Hiệu ứng lúc đóng drawer. Lỗi `id={undefined}` ở nút mở lớp nổi: PR này không đụng `useTriggerId`.
