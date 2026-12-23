# Bước 3: tooltip và control form — Implementation Plan

> **For agentic workers:** làm lần lượt từng task, mỗi task một commit. Đọc `AGENTS.md` và `docs/agent-handbook/ANTIGRAVITY.md` trước.

**Goal:** `@lcdkhoa/ui` có tooltip và đủ control để dựng một form, chạy được với state thường và với `react-hook-form`.

**Architecture:** ô nhập, checkbox, radio, công tắc là thẻ HTML gốc + CSS Modules. Tooltip, select và khung lịch dùng Radix, giấu sau API của lib. Mọi ô có viền (TextField, Select, DateTimePicker) dùng chung một vỏ nội bộ `FieldShell`.

**Tech Stack:** như bước 2, thêm `@radix-ui/react-tooltip`, `@radix-ui/react-select`, `@radix-ui/react-popover`, `date-fns` 4. Dev: `react-hook-form` 7.

**Spec:** `docs/superpowers/specs/2026-12-22-design-system-design.md` mục 5, 6, 9, 10.

**Nguồn đối chiếu (chỉ đọc):** `.superpowers/source/lh/src/components/`, `.superpowers/source/lh/baseline-form-nha-nho.json` (số đo bằng trình duyệt), `.superpowers/source/lh/src/styles/theme.ts`.

## Chia hai PR

- **PR 3a (Task 1–6):** token lớp nổi, HelpTooltip, Field, TextField, Checkbox, Radio, RadioGroup, Toggle, SearchBar, Dropzone.
- **PR 3b (Task 7–9):** Select, DateTimePicker. Nhánh riêng, từ `main` sau khi 3a merge.

`ModernImportButton` chuyển sang bước 4, vì nó là một nút mở `ModernMenu`.

## Global Constraints

- Giữ mọi ràng buộc của plan bước 2: không MUI, Emotion, Tailwind; không màu, cỡ chữ, bo góc, bóng viết cứng; không lộ kiểu Radix; đủ `vi` và `en`; story đi cùng component; test vừa đủ (D-10).
- Chỉ thêm các phụ thuộc nêu ở Tech Stack. `date-fns` import từng hàm và đúng hai locale `vi`, `enUS`.
- **Chỗ đặt prop của control:** `className`, `style` vào thẻ ngoài cùng. `ref`, `id`, `name`, `data-*`, `aria-*` và mọi thuộc tính gốc còn lại vào chính control (`input`, `textarea`, nút mở). Không có `inputRef`, `inputProps`.
- **Nối nhãn và lỗi:** không truyền `id` thì tự sinh bằng `useId`. `helperText` có id `<id>-helper-text` và nối bằng `aria-describedby`, ghép thêm giá trị của người gọi. `error` đặt `aria-invalid="true"`, chữ và viền theo tông error.
- Viền ô dùng `border-width: var(--lh-input-bw)`; skin `muc-tim` chỉ có gạch dưới (`0 0 1px 0`), nên cấm viết gộp `border: var(--lh-input-bw) solid`.
- Mọi control gửi được giá trị trong `<form>` gốc, và về giá trị ban đầu khi form `reset` ở chế độ không điều khiển.
- Portal gắn vào `portalContainer` của provider, mặc định `document.body`.

## Review Focus

- Gõ tiếng Việt bằng Telex: Escape hoặc phím tắt khi đang ghép chữ không được xoá ô hay cướp focus.
- Trình duyệt tự điền: nhãn nổi không đè lên chữ.
- Chạm trên điện thoại: tooltip mở được, đóng khi chạm ra ngoài.
- Select có lựa chọn giá trị rỗng ("Tất cả"): chọn được, gửi form ra chuỗi rỗng.
- Kéo thả file vào vùng đang khoá: trình duyệt không được rời trang để mở file.

---

### Task 1: Token lớp nổi, `portalContainer`

- [ ] Gói token phát thêm, ở mọi skin và cả hai chế độ:
  - `--lh-elevation-3` (tooltip) và `--lh-elevation-8` (popover, select), cùng công thức với `--lh-elevation-1`. Bước 4 thêm bậc cho toast, drawer, dialog.
  - `--lh-z-popup: 1300`, `--lh-z-tooltip: 1500`: trùng thang của MUI, để popup của lib mở được trên dialog MUI của app.
  - `--lh-input-border`: sáng `rgba(0,0,0,0.23)`, tối `rgba(255,255,255,0.23)`.
- [ ] Test chốt: ở `nha-nho`, bậc 3 và 8 bằng đúng `boxShadow` trong baseline (`tooltip open`, `popover …`). `littlehouse-css-vars.json` không đổi.
- [ ] `ModernUIProvider` nhận `portalContainer?: HTMLElement | null`. `ModernMessages` thêm: `moreInfo` Thông tin thêm / More information · `moreInfoAbout` Thông tin thêm về {field} / More information about {field} · `togglePassword` Hiện hoặc ẩn mật khẩu / Show or hide password · `clearSearch` Xoá nội dung tìm kiếm / Clear search.
- [ ] Commit `feat(tokens): floating layer variables` và `feat(ui): portal container and form messages`.

### Task 2: `ModernHelpTooltip`, tooltip cho Copy và Share

```ts
type ModernTooltipPlacement = "top" | "right" | "bottom" | "left";
interface ModernHelpTooltipProps {
  title: ReactNode;
  variant?: "help" | "info" | "warning" | "error"; // "help"
  size?: "small" | "medium"; // "small"
  bare?: boolean;
  placement?: ModernTooltipPlacement; // "top"
  ariaLabel?: string; // messages.moreInfo
  className?: string;
  style?: CSSProperties;
  id?: string;
  ref?: Ref<HTMLButtonElement>;
}
// nội bộ: src/internal/Tooltip.tsx, không export
```

- [ ] Nút tròn 24px (`medium` 32px), icon 16 (20); `bare` icon 14, đệm 2px, nền trong suốt. Màu `fill` của tông, nền `fill` 10%, rê chuột 18%; `help` dùng tông info; icon `warning` dùng `text` vì `fill` chỉ đạt 2,0 đến 3,0:1 ở nền sáng. Link trong `title` phải tới được bằng Tab khi khung đang giữ mở. Con trỏ `default`. Vùng bấm của `bare` tối thiểu 24px bằng phần tử giả.
- [ ] Khung: nền, viền, chữ từ `--lh-tooltip-*`; bo `--lh-radius-sm`; đệm 7px 10px; rộng tối đa 300px; chữ `--lh-text-xs` 500, cao dòng 1.5; bóng `--lh-elevation-3`; có mũi tên. Link trong khung màu `--lh-tone-info-text`, gạch chân.
- [ ] Mở khi rê chuột (trễ 100ms) và khi focus bằng bàn phím. Bấm hoặc chạm thì mở và giữ mở; chạm ra ngoài hoặc Escape thì đóng. Rê được vào khung để bấm link. Radix mặc định không mở khi chạm, nên phải tự điều khiển `open`.
- [ ] Không có prop `html`: lib không dùng `dangerouslySetInnerHTML`, `title` nhận node React.
- [ ] `ModernCopyButton` (dạng icon) và `ModernShareButton` hiện tooltip bằng tên nút, đổi thành `copied` / `linkCopied` sau khi chép và không tắt khi bấm. Tooltip trùng tên nút thì không thêm `aria-describedby`.
- [ ] Test: mở bằng focus, đóng bằng Escape; mở bằng chạm; Copy đổi chữ sau khi chép.
- [ ] Commit `feat(ui): ModernHelpTooltip and tooltips on copy and share`.

### Task 3: `ModernField`, `ModernTextField`

```ts
interface ModernFieldProps extends Omit<HTMLAttributes<HTMLDivElement>, "id"> {
  id?: string;
  label?: ReactNode;
  hint?: ReactNode;
  required?: boolean;
  error?: boolean;
  helperText?: ReactNode;
  children: ReactNode;
}
interface ModernTextFieldProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "size" | "onChange" | "color"
> {
  kind?: "text" | "textarea" | "password" | "search"; // "text"
  size?: "small" | "medium"; // "medium"
  label?: ReactNode;
  labelPlacement?: "floating" | "above"; // "floating"
  labelVariant?: "field" | "compact"; // "field"
  hint?: ReactNode;
  headerAction?: ReactNode; // chỉ với "above"
  error?: boolean;
  helperText?: ReactNode;
  fullWidth?: boolean;
  startAdornment?: ReactNode;
  endAdornment?: ReactNode;
  rows?: number;
  minRows?: number;
  maxRows?: number;
  resize?: "none" | "vertical" | "horizontal" | "both"; // "vertical"
  onClear?: () => void;
  onChange?: ChangeEventHandler<HTMLInputElement | HTMLTextAreaElement>;
  ref?: Ref<HTMLInputElement | HTMLTextAreaElement>;
}
```

- [ ] `ModernField`: nhãn `span` kiểu `subtitle2`, nhóm `role="group"` tên bằng `aria-labelledby`, dấu `*` ẩn với trình đọc, `hint` là `ModernHelpTooltip` `info` `bare` tên `moreInfoAbout`. Không đặt `aria-invalid` lên nhóm; lỗi đọc qua `aria-describedby`.
- [ ] Vỏ ô (`src/internal/FieldShell`): chữ `body1`; đệm input 16.5px 14px, `small` 8.5px 14px; bo `--lh-input-radius`; viền `--lh-input-border`, rê chuột `--lh-text-primary`, focus primary `fill` dày `--lh-input-bw-focus` mà không xê dịch nội dung, lỗi error `fill`. Khoá: chữ `--lh-text-disabled`.
- [ ] Nhãn nổi bằng CSS, không cần JS: đứng trong ô ở (14px, 16px), `small` (14px, 9px); lên (14px, -9px) cỡ 75% khi focus, có chữ, tự điền, hoặc có `startAdornment`. Viền hở đúng chỗ nhãn, nền phía sau vẫn trong suốt. `placeholder` chỉ hiện khi nhãn đã lên. `type` ngày giờ thì nhãn luôn ở trên.
- [ ] Nhãn `above`: `<label htmlFor>` kiểu `subtitle2`, cách ô 6px; `compact` kiểu `caption` 500 màu phụ. Dấu `*` màu error.
- [ ] `helperText` kiểu `caption`, lề 3px 14px 0.
- [ ] `textarea`: cao theo nội dung từ `minRows` (mặc định 1, như LH) tới `maxRows`; gõ chữ không làm trang hay dialog nhảy; có `rows` thì cố định; kéo giãn theo `resize`. Giá trị đổi từ ngoài cũng tính lại chiều cao.
- [ ] `password`: nút mắt `ModernIconButton` tên `togglePassword`, có `aria-pressed`. `search`: icon kính lúp; nút xoá khi có chữ và có `onClear`; bấm xoá thì trả focus về ô.
- [ ] Test: nhãn nối đúng ô ở cả hai kiểu; `aria-describedby` có cả giá trị người gọi; `ref` là thẻ `input`; ẩn hiện mật khẩu giữ nguyên chữ; gửi và reset form gốc.
- [ ] Commit `feat(ui): ModernField and ModernTextField`.

### Task 4: `ModernCheckbox`, `ModernRadio`, `ModernRadioGroup`, `ModernToggle`

```ts
type NativeCheck = Omit<InputHTMLAttributes<HTMLInputElement>, "size" | "type" | "children">;
interface ModernCheckboxProps extends NativeCheck {
  label?: ReactNode;
  size?: "small" | "medium";
  indeterminate?: boolean;
  error?: boolean;
  helperText?: ReactNode;
  ref?: Ref<HTMLInputElement>;
}
interface ModernRadioProps extends NativeCheck {
  label?: ReactNode;
  size?: "small" | "medium";
  ref?: Ref<HTMLInputElement>;
}
interface ModernRadioOption {
  value: string;
  label: ReactNode;
  description?: ReactNode;
  disabled?: boolean;
}
interface ModernRadioGroupProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "onChange" | "defaultValue"
> {
  options: ModernRadioOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  name?: string;
  label?: ReactNode;
  row?: boolean;
  size?: "small" | "medium";
  required?: boolean;
  disabled?: boolean;
  error?: boolean;
  helperText?: ReactNode;
  ref?: Ref<HTMLInputElement>; // lựa chọn theo value/defaultValue nếu còn bật, không thì lựa chọn đầu tiên còn bật
}
interface ModernToggleProps extends NativeCheck {
  label?: ReactNode;
  labelPlacement?: "start" | "end"; // "end"
  size?: "small" | "medium";
  width?: number | string;
  ref?: Ref<HTMLInputElement>;
}
```

- [ ] Cả ba là `input` gốc với `appearance: none`, bọc trong `<label>` khi có `label`. Bấm vào nhãn thì đổi trạng thái; vùng bấm tối thiểu 24px.
- [ ] Checkbox, radio: 18px (`small` 16px), viền 2px `--lh-text-secondary`; chọn thì nền primary `fill`, dấu màu `on`; checkbox bo `--lh-radius-xs` nhưng không quá 5px. Lỗi thì viền error `fill`. Nhãn cách 8px, kiểu `body1`, `small` `body2`.
- [ ] `ModernRadio` đứng riêng để dùng khi mỗi lựa chọn có bố cục của app, ví dụ ô nhập đáp án bên cạnh.
- [ ] RadioGroup: `role="radiogroup"`, tên từ `label` hoặc `aria-label`, `aria-labelledby`; `name` tự sinh.
- [ ] Toggle: `role="switch"`, 46×26 nút 20 cách mép 3 (`small` 36×20, 16, 2); bật nền primary `fill`; khoá: nền mờ 0.3, nút 0.6, chữ `--lh-text-disabled`. `width`: có nhãn là bề rộng cả hàng, không nhãn thì canh giữa trong khe đó.
- [ ] Nền lúc tắt là `--lh-text-secondary` 80%: xám của LH chỉ đạt 1,7 đến 1,8:1 với nền, còn 80% đạt từ 3,3:1 ở mọi skin. Nút trượt dùng `--lh-tone-primary-on` khi bật, `--lh-surface-card` khi tắt.
- [ ] Test: RadioGroup có và không điều khiển, phím mũi tên; `indeterminate`; Toggle có tên từ nhãn, `disabled` chặn đổi; gửi form gốc.
- [ ] Commit `feat(ui): checkbox, radio and toggle`.

### Task 5: `ModernSearchBar`, `ModernDropzone`

```ts
interface ModernSearchBarProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "value" | "defaultValue" | "onChange" | "type" | "width"
> {
  value: string;
  onChange: (value: string) => void;
  "aria-label": string;
  onClear?: () => void;
  shortcut?: boolean; // true
  width?: number;
  expandedWidth?: number; // 240, 320
  ref?: Ref<HTMLInputElement>;
}
interface ModernDropzoneProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "type" | "children"
> {
  onFiles: (files: File[]) => void;
  onReject?: (files: File[]) => void;
  accept?: string;
  multiple?: boolean; // true
  label?: ReactNode;
  hint?: ReactNode;
  busy?: boolean;
  ref?: Ref<HTMLButtonElement>;
}
```

- [ ] SearchBar: cao 34px, đệm ngang 10px, khoảng cách 6px, bo `--lh-radius-sm`, nền `--lh-state-hover`; focus nền thẻ, viền primary, quầng 3px primary 16%; rộng từ `width` tới `expandedWidth` khi focus hoặc có chữ, dưới 600px thì 100%; tắt chuyển động khi `prefers-reduced-motion`. Icon và placeholder màu `--lh-text-secondary` (LH dùng màu chữ khoá, chỉ 2,2 đến 2,7:1).
- [ ] Escape khi có chữ thì xoá và chặn nổi bọt; `/` ở ngoài ô nhập thì focus. Bỏ qua cả hai khi `isComposing`. Nhiều SearchBar cùng trang: chỉ ô đang hiển thị đầu tiên nhận `/`.
- [ ] Dropzone: nút viền đứt 1.5px `--lh-border-subtle`, bo `--lh-radius-md`, đệm 24px 16px; kéo vào hoặc rê chuột viền primary, kéo vào nền primary 6%. Sự kiện kéo thả gắn ở thẻ bọc, luôn `preventDefault`, kể cả khi khoá; đi qua phần tử con không nhấp nháy.
- [ ] File thả vào được lọc theo `accept` và `multiple` như khi chọn; phần bị loại đưa cho `onReject`. Chọn lại cùng một file vẫn báo. `busy` hiện vòng quay, `aria-busy`, chặn thao tác.
- [ ] Test: phím tắt và Escape, cả khi đang ghép chữ; lọc `accept`; thả khi khoá bị `preventDefault` và không gọi `onFiles`.
- [ ] Commit `feat(ui): ModernSearchBar and ModernDropzone`.

### Task 6: Form mẫu, cổng của PR 3a

- [ ] `tests/form.test.tsx`: cùng một form viết bằng state thường và bằng `react-hook-form` (`register` cho ô gốc, `Controller` cho RadioGroup). Hai bản cho cùng dữ liệu khi gửi, cùng focus vào ô lỗi đầu tiên.
- [ ] Story `Patterns/Form` với ba tầng lỗi: ở ô, ở đầu form bằng `ModernAlert`; tầng hệ thống ghi chú là của app.
- [ ] `contrast-matrix`: chữ helper, nhãn, placeholder, tông error trên `page` và `card`; nền công tắc lúc tắt tối thiểu 3:1.
- [ ] Smoke app dựng thêm một form. Ngân sách dung lượng cho component mới; ghi rõ Copy và Share tăng bao nhiêu vì tooltip.
- [ ] README của `ui`: dùng với form gốc, với `react-hook-form`, quy tắc đặt prop. Changeset `minor`.
- [ ] Commit `test(ui): form patterns, contrast and budgets`.

### Task 7: `ModernSelect` (PR 3b)

- [ ] Làm trước, từ review PR 3a: Escape khi focus đang ở link trong tooltip phải trả focus về nút trợ giúp mà không mở lại khung. Thêm test cho chốt chặn portal của `FieldShell` (bấm trong khung nổi không focus ô) và cho Share đóng tooltip sau `navigator.share`. Commit `fix(ui): tooltip escape focus`.

```ts
interface ModernSelectOption {
  value: string;
  label: ReactNode;
  textValue?: string;
  disabled?: boolean;
}
interface ModernSelectGroup {
  label: string;
  options: ModernSelectOption[];
}
interface ModernSelectProps {
  options: Array<ModernSelectOption | ModernSelectGroup>;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  label?: ReactNode;
  labelPlacement?: "floating" | "above";
  labelVariant?: "field" | "compact";
  hint?: ReactNode;
  size?: "small" | "medium";
  fullWidth?: boolean;
  error?: boolean;
  helperText?: ReactNode;
  name?: string;
  required?: boolean;
  disabled?: boolean;
  onBlur?: FocusEventHandler<HTMLButtonElement>;
  id?: string;
  className?: string;
  style?: CSSProperties;
  "aria-label"?: string;
  ref?: Ref<HTMLButtonElement>;
}
```

- [ ] Vỏ và nhãn giống `ModernTextField` từng pixel khi đứng cạnh nhau. Khung danh sách: nền thẻ, viền `--lh-border-subtle`, bo `--lh-radius-md`, bóng `--lh-elevation-8`, rộng ít nhất bằng ô, cao tối đa theo màn hình. Dòng đang chọn dùng chữ chính (ink-mist tối, xem `PROJECT_MEMORY.md`).
- [ ] Giá trị `""` là lựa chọn hợp lệ dù Radix không nhận: ánh xạ bên trong, không lộ ra `onChange` hay form. Giá trị không có trong `options` thì hiện `placeholder`, không văng lỗi.
- [ ] `name` gửi qua `input` ẩn của lib. Gõ chữ để nhảy tới lựa chọn dùng `textValue` hoặc `label` khi là chuỗi.
- [ ] Test: chọn bằng bàn phím; giá trị rỗng qua `onChange` và form; nhóm; `react-hook-form` `Controller` focus được khi lỗi.
- [ ] Commit `feat(ui): ModernSelect`.

### Task 8: `ModernDateTimePicker` (PR 3b)

```ts
type ModernDateRange = [Date | null, Date | null];
interface ModernDatePreset {
  label: string;
  get: () => Date;
}
interface ModernDateRangePreset {
  label: string;
  getRange: () => [Date, Date | null];
}
interface PickerBase {
  label?: ReactNode;
  labelPlacement?: "floating" | "above";
  size?: "small" | "medium";
  fullWidth?: boolean;
  error?: boolean;
  helperText?: ReactNode;
  placeholder?: string;
  name?: string;
  required?: boolean;
  disabled?: boolean;
  minDateTime?: Date;
  maxDateTime?: Date;
  onBlur?: FocusEventHandler<HTMLButtonElement>;
  id?: string;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLButtonElement>;
}
type ModernDateTimePickerProps =
  | (PickerBase & {
      mode?: "datetime" | "date" | "time";
      value?: Date | null;
      defaultValue?: Date | null;
      onChange?: (value: Date | null) => void;
      presets?: ModernDatePreset[] | false;
      rangePresets?: ModernDateRangePreset[];
      onRangePreset?: (range: [Date, Date | null]) => void;
    })
  | (PickerBase & {
      mode: "range";
      value?: ModernDateRange;
      defaultValue?: ModernDateRange;
      onChange?: (value: ModernDateRange) => void;
    });
```

- [ ] Giữ logic của bản gốc: lưới 42 ô, xem theo tháng và 20 năm, ô gõ năm, bánh xe giờ, khoảng ngày, nút chọn nhanh, focus sau khi đổi cách xem. 69 test gốc là danh sách hành vi phải còn; viết lại phần còn ý nghĩa.
- [ ] Bỏ các prop LH không dùng ở đâu: `format`, `minuteStep`, `weekStartsOn`, `numberOfMonths`. Tuần bắt đầu thứ Hai.
- [ ] Tách file: `calendar.ts` (hàm thuần, có test), `CalendarGrid.tsx`, `TimeWheel.tsx`, `messages.ts`, `index.tsx`; mỗi file dưới 400 dòng. Chữ của lịch nằm cùng component, ghi đè qua `messages.dateTimePicker`, để không làm nặng provider.
- [ ] Nút mở là `<button>` thật, tên là nhãn và giá trị. Vỏ dùng `FieldShell`, nên cao và bo góc bằng `ModernTextField` cùng cỡ (LH đang lệch: 48px bo 8px so với 57px bo 12px).
- [ ] Trong lưới chỉ một ô nhận Tab; mũi tên, Home, End, PageUp, PageDown di chuyển ngày. Mỗi ô có tên là ngày đầy đủ và trạng thái đang chọn.
- [ ] **Dưới 600px:** lịch, giờ, nút chọn nhanh xếp dọc, một tháng, khung cuộn được, không phần nào bị cắt. Ở 390px LH đang cắt mất cột phút và AM/PM.
- [ ] Nút chọn nhanh nằm ngoài `minDateTime`, `maxDateTime` thì khoá; giờ chọn vượt giới hạn thì kéo về giới hạn.
- [ ] `name` gửi giờ địa phương: `yyyy-MM-dd`, `yyyy-MM-ddTHH:mm`, `HH:mm`; `range` gửi hai giá trị cùng tên theo thứ tự đầu, cuối, thiếu thì chuỗi rỗng.
- [ ] Commit `feat(ui): ModernDateTimePicker`.

### Task 9: Cổng của PR 3b

- [ ] Thêm Select, DateTimePicker vào `form.test.tsx`, story `Patterns/Form`, smoke, dung lượng, tương phản, README, changeset.
- [ ] Commit `test(ui): select and date picker in form patterns`.

## Xong khi (cho mỗi PR)

- Mọi cổng ở `ANTIGRAVITY.md` mục 5 exit 0.
- Controller đo bằng trình duyệt: khớp `baseline-form-nha-nho.json` trừ các điểm khác ở dưới; không lỗi axe, không tràn ngang ở 390px, đủ 7 skin và nền tối, dùng được chỉ bằng bàn phím; popup mở được trong dialog.
- Reviewer độc lập 4 vai cho đạt.

## Khác LH có chủ ý

- Công tắc lúc tắt đậm hơn; icon và placeholder của thanh tìm kiếm đậm hơn.
- Icon trợ giúp `warning` đậm hơn.
- Ô chọn ngày cùng chiều cao, viền, bo góc với ô nhập chữ; dùng trọn vẹn trên điện thoại.
- Dropzone lọc file thả vào theo `accept`, `multiple`; trả `File[]` thay cho `FileList`.
- `ref` của ô nhập là thẻ `input`, thay cho `inputRef`; `select` thành `ModernSelect`; tooltip bỏ `html`.

## Đổi so với spec

- Mục 6.2: bỏ `inputProps`, vì thuộc tính gốc đã xuống thẳng `input`.
- Mục 5.2: thêm `ModernRadio`.
- Mục 10: `ModernImportButton` sang bước 4 cùng `ModernMenu`.

## Chưa làm ở bước này

`ModernMenu`, toast, dialog, drawer, slider, nhóm nút bật tắt, tooltip dùng chung cho phần tử bất kỳ; sửa LH và MG; bổ sung coverage.
