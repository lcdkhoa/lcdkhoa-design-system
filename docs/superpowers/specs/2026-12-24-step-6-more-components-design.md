# Bước 6: thêm 8 component và sửa ba lỗi lớp nổi — thiết kế

Ngày: 2026-12-24. Trạng thái: **owner đã duyệt (2026-12-24)**, gồm phạm vi, thứ tự và hướng dựng (D-30).
Bổ sung cho `2026-12-22-design-system-design.md`; mọi quy ước ở đó vẫn áp dụng.

Ký hiệu: **[Owner]** = owner đã chốt. **[Đề xuất]** = người viết tự quyết, owner có thể đổi.
**LH** = `littlehouse-project`, **MG** = `mayguy_onethreefive_nextgen_nextjs`.

## 1. Vì sao

Bộ component đã đủ theo spec đầu, nhưng LH và MG vẫn phải giữ MUI cho những control lib chưa có. Bước này thêm phần còn
thiếu trước khi đưa lib vào LH, và sửa ba lỗi đã biết để LH không gặp chúng khi đổi dialog.

Số chỗ dùng MUI, đếm ngày 2026-12-24, không tính test, story và các `Modern*` cũ của LH:

| Control             | LH  | MG  | Component mới       |
| ------------------- | --- | --- | ------------------- |
| `Tooltip`           | 72  | 27  | `ModernTooltip`     |
| `CircularProgress`  | 74  | 6   | `ModernSpinner`     |
| `LinearProgress`    | 23  | 1   | `ModernProgressBar` |
| `ToggleButtonGroup` | 9   | 1   | `ModernToggleGroup` |
| `Drawer`            | 7   | 0   | `ModernDrawer`      |
| `Avatar`            | 19  | 3   | `ModernAvatar`      |
| `Slider`            | 5   | 4   | `ModernSlider`      |
| Khối đóng mở        | 3   | 2   | `ModernAccordion`   |

Khối đóng mở tự viết: LH `LessonInstructions.tsx`, `QuizQuestionItem.tsx`, `QuizEditor.tsx`; MG `SwaggerCreator`,
`SafetyBadge.tsx`.

## 2. Phạm vi

**Làm** **[Owner]**

- 8 component ở bảng trên và các icon còn thiếu (mục 5).
- Ba lỗi ở mục 6.

**Không làm**

- Sửa code LH và MG.
- Slider hai đầu, slider dọc, accordion tự đóng mục khác, avatar xếp chồng, chấm trạng thái, vòng tiến độ có phần trăm:
  chưa thấy nơi nào ở hai app dùng.
- `Box`, `Stack`, `Grid`, `Divider`, `Collapse`, `Fab`, `SpeedDial`: CSS hoặc code trong app là đủ.

**Coi là thất bại nếu**

- API công khai lộ kiểu hay tên prop của Radix.
- Component có lề ngoài gắn sẵn, khiến app phải ghi đè khoảng cách.
- Sửa một lỗi lớp nổi mà làm hỏng hành vi đang có test.

## 3. Các hướng đã cân nhắc

**Accordion.** Tham khảo hành vi của accordion trong một app công ty; không chép code. **[Owner chọn A]**

| Hướng                           | Được                                     | Mất                                                                    |
| ------------------------------- | ---------------------------------------- | ---------------------------------------------------------------------- |
| **A. Nút HTML và vùng tự viết** | Không thêm phụ thuộc; `actions` đúng chỗ | Muốn chỉ mở một mục thì app tự giữ state                               |
| B. Radix Accordion              | Có sẵn chế độ chỉ mở một mục             | Thêm phụ thuộc cho nhu cầu chưa thấy ở hai app                         |
| C. `<details>`                  | Nhẹ nhất                                 | Khó điều khiển từ React; đặt nút trong `<summary>` là lồng hai control |

**Slider.** `<input type="range">` **[Owner]**, không dùng Radix Slider: cả 9 chỗ đều một giá trị, và thẻ gốc có sẵn bàn
phím, cảm ứng, gửi form.

**Drawer điều hướng.** Component mới `ModernDrawer`, dùng chung `ModalShell`, thay vì thêm prop cho `ModernFormDrawer`:
drawer form luôn có tiêu đề, chân và nút đóng, còn cả 7 chỗ ở LH là khung trống chứa menu. **[Đề xuất]**

Không thêm gói nào vào `dependencies`.

## 4. Component

Quy tắc chung: `className` và `style` vào thẻ ngoài cùng; với control form, thuộc tính gốc còn lại và `ref` vào chính
control (D-19). Các khối `interface` dưới đây chỉ liệt kê prop riêng: component nào cũng nhận `className`, `style` (trừ `ModernTooltip`, vì nó không có thẻ ngoài cùng); `ModernAccordion`
nhận thêm `id`, `ref` và thuộc tính gốc của thẻ ngoài cùng. Không component nào có lề ngoài. Mỗi component có story, test, budget, export như CLAUDE.md yêu cầu.

### 4.1 `ModernTooltip`

```ts
interface ModernTooltipProps {
  title: ReactNode;
  placement?: ModernTooltipPlacement; // "top"
  children: ReactElement;
}
```

- Vỏ công khai của `src/internal/Tooltip.tsx`. Cùng khung nhìn với `ModernHelpTooltip`.
- `title` rỗng (`null`, `undefined`, `""`, `false`): không hiện gì, và phần tử con không bị dựng lại khi `title` đổi qua lại. LH cần điều
  này cho thanh bên lúc thu gọn.
- Hiện khi rê chuột và khi focus bằng bàn phím; Escape đóng. Chạm không mở: chạm vào nút là bấm nút.
- `title` trùng tên của nút thì không thêm `aria-describedby`, để trình đọc không đọc hai lần. Tooltip không đặt tên cho
  nút; nút phải tự có tên.
- Dùng được cùng menu và popover, vì nút tài khoản ở LH vừa có tooltip vừa mở menu:
  `<ModernMenu trigger={<ModernTooltip title="…"><ModernIconButton … /></ModernTooltip>} />`. Tooltip chuyển `ref` và mọi
  thuộc tính nhận từ lớp ngoài xuống nút, gộp với trình xử lý sẵn có của nút, và `useTriggerId` phải thấy `id` của nút bên
  trong. Kiểu công khai không liệt kê các thuộc tính chuyển tiếp này. Menu đang mở thì tooltip ẩn; đóng menu, focus về nút,
  thì tooltip không bật lại. Chiều ngược lại, bọc tooltip quanh `ModernMenu`, không hỗ trợ; README ghi rõ. **[Đề xuất]**
- Nút bị khoá không phát sự kiện chuột: app bọc nút trong `<span>`, như LH đang làm. README ghi cách này.

### 4.2 `ModernAccordion`

```ts
interface ModernAccordionProps {
  title: ReactNode;
  icon?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  size?: "small" | "medium"; // "medium"
  headingLevel?: 2 | 3 | 4 | 5 | 6; // 3
  open?: boolean;
  defaultOpen?: boolean; // false
  onOpenChange?: (open: boolean) => void;
  keepMounted?: boolean; // true
  disabled?: boolean;
}
```

```
┌──────────────────────────────────────────┐
│ (i) Câu 3 · Trắc nghiệm         ⌄ │ ✎  🗑 │
├──────────────────────────────────────────┤
│ nội dung                                 │
└──────────────────────────────────────────┘
```

- Một component là một khối, có nền thẻ, viền và bo góc như `ModernPanel`. Nền thẻ nên phải vào danh sách reset của
  `ModernStubCard.module.css` (D-25).
- Đầu mục là `<button aria-expanded aria-controls>` nằm trong thẻ tiêu đề `h{headingLevel}`. Bấm được cả vùng đầu mục, kể
  cả phần đệm, trừ `actions`.
- `actions` nằm ngoài nút, sau mũi tên. Bấm vào đó không đóng mở khối.
- Chiều cao đầu mục và khoảng cách quanh khối không đổi khi mở hay đóng.
- `keepMounted` (mặc định): nội dung đóng vẫn giữ state, nhưng Tab không vào được và trình đọc không đọc. `false`: nội
  dung chỉ được dựng khi mở, và gỡ sau khi đóng; dành cho nội dung nặng như trình soạn câu hỏi.
- App đóng khối khi focus đang ở trong nội dung thì focus về nút đầu mục.
- `disabled` khoá nút, giữ nguyên trạng thái đang mở hay đóng.
- Lồng một accordion trong accordion khác được; mỗi khối tự giữ trạng thái và kiểu của mình.
- Có chuyển động mở đóng; tắt khi người dùng chọn giảm chuyển động.

### 4.3 `ModernAvatar`

```ts
interface ModernAvatarProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
  name: string;
  src?: string | null;
  size?: number; // 40
  shape?: "circle" | "rounded"; // "circle"
  alt?: string; // ""
  children?: ReactNode;
  ref?: Ref<HTMLSpanElement>;
}
```

- Có `src` và ảnh tải được thì hiện ảnh. Thiếu hoặc lỗi thì hiện `children` nếu có (ví dụ icon), không thì chữ cái đầu
  của `name`, viết hoa. `name` rỗng thì hiện `UserCircleIcon`.
- Ảnh lỗi trước khi React chạy trên trình duyệt (trang dựng từ server) vẫn phải chuyển sang chữ. Đổi `src` thì thử lại.
- Chữ đầu giữ đúng dấu tiếng Việt, kể cả khi tên lưu ở dạng tổ hợp (NFD).
- Mặc định là hình trang trí, trình đọc bỏ qua, vì tên luôn đứng cạnh nó ở LH. Đứng một mình thì truyền `alt`; khi đó cả
  ảnh lẫn chữ thay thế đều mang tên này.
- Cỡ chữ tỉ lệ với `size`. Hai app dùng từ 20 đến 96px.

### 4.4 `ModernSpinner`

```ts
interface ModernSpinnerProps extends HTMLAttributes<HTMLSpanElement> {
  size?: number; // 24
  tone?: "primary" | "inherit"; // "primary"
  label?: string; // messages.loading
  decorative?: boolean; // false
  ref?: Ref<HTMLSpanElement>;
}
```

- `role="progressbar"` có tên là `label`. `decorative` ẩn nó khỏi trình đọc, dùng khi chữ "đang tải" đã nằm bên cạnh.
- `tone="inherit"` lấy màu chữ xung quanh. Giảm chuyển động thì nhấp nháy chậm thay vì quay, như `ModernLoadingOverlay`.

### 4.5 `ModernProgressBar`

```ts
interface ModernProgressBarProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  value?: number; // 0–100; bỏ trống là chưa biết tiến độ
  tone?: "primary" | "success" | "warning" | "error"; // "primary"
  height?: number; // 6
  label?: string; // messages.progress
  decorative?: boolean; // false
  ref?: Ref<HTMLDivElement>;
}
```

- `role="progressbar"`. Có `value` thì có `aria-valuenow`, `min`, `max`; không có thì chạy vô hạn và không có
  `aria-valuenow`. Giá trị ngoài khoảng bị kẹp về 0 hoặc 100; `NaN` coi như 0.
- Thêm chuỗi `progress` ("Tiến độ" / "Progress") vào `ModernMessages`. App đang truyền đủ bộ chuỗi phải thêm khoá này.

### 4.6 `ModernToggleGroup`

```ts
interface ModernToggleOption {
  value: string;
  label: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
  "aria-label"?: string;
}
// Common: options, name, size ("small" | "medium"), fullWidth, disabled, required, id, ref, onBlur,
// aria-label, aria-labelledby, aria-describedby, className, style
type ModernToggleGroupProps = Common &
  (
    | {
        multiple?: false;
        value?: string;
        defaultValue?: string;
        onChange?: (value: string) => void;
      }
    | {
        multiple: true;
        value?: string[];
        defaultValue?: string[];
        onChange?: (value: string[]) => void;
      }
  );
```

- Chọn một: `radiogroup` gồm các `<input type="radio">` gốc, nhìn như dải nút liền nhau. Mũi tên chuyển lựa chọn. Bấm lại
  mục đang chọn thì không có gì xảy ra: mọi nơi gọi ở LH đều đang tự chặn giá trị rỗng.
- Chọn nhiều: nhóm `<input type="checkbox">`, cùng kiểu nhìn. Mảng trả về theo thứ tự của `options`.
- `value` do app giữ mà app không đổi thì mục đang chọn không đổi (LH mở hộp chọn ảnh trước khi đổi kiểu nền).
- Mục đang chọn phân biệt được ở forced-colors và không chỉ bằng sắc độ gần nhau.
- Nhóm dài hơn khung thì xuống dòng, không tràn ngang.
- `ref` trỏ tới ô đang chọn, không có thì ô bật đầu tiên, như `ModernRadioGroup`. `id` và các `aria-*` vào thẻ nhóm. `onBlur` chỉ chạy khi
  focus rời cả nhóm. `required` chỉ có nghĩa ở kiểu chọn một.
- Không có `label`, `error`, `helperText`: đặt nhóm trong `ModernField`, như LH đang làm. `ModernSlider` cũng vậy.
  `ModernToggle` đã theo cách này. **[Đề xuất]**

### 4.7 `ModernSlider`

```ts
interface ModernSliderProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "size" | "type" | "color"
> {
  size?: "small" | "medium";
  marks?: boolean;
  showValue?: boolean; // false
  formatValue?: (value: number) => string;
  onCommit?: (value: number) => void;
  ref?: Ref<HTMLInputElement>;
}
```

- `onChange` là sự kiện DOM, như mọi ô nhập gốc của lib. `onCommit` chạy một lần khi thả tay, và sau mỗi phím làm đổi giá trị.
- `showValue` hiện số phía trên núm khi rê, focus hoặc kéo. `formatValue` dùng cho số đó và cho `aria-valuetext`.
- `marks` vẽ một vạch ở mỗi `step`. Hơn 50 vạch thì không vẽ.
- Phần đã kéo tô màu `--lh-tone-primary-fill`. App cần màu khác thì ghi đè token đó trong `style`; không thêm prop màu.
- Vùng chạm cao ít nhất 24px ở cả hai cỡ. Form reset thì phần tô màu và số về đúng giá trị.

### 4.8 `ModernDrawer`

```ts
interface ModernDrawerProps {
  open: boolean;
  onClose: () => void;
  "aria-label": string;
  side?: "left" | "right"; // "left"
  width?: number; // 280
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}
```

- Khung trống, không đệm, không tiêu đề, nội dung cuộn dọc. Rộng tối đa 86% màn hình, để luôn còn nền mà chạm vào đóng.
- Giữ focus, trả focus, Escape, chạm nền, dialog mở chồng: của `ModalShell`, không viết lại.
- Có một nút đóng ẩn, chỉ hiện khi focus tới, vì trình đọc trên điện thoại không có Escape và không chạm được vào nền.
- Bấm link bên trong không tự đóng; app gọi `onClose`, như LH đang làm.

## 5. Icon

Thêm `SunIcon`, `MoonIcon`, `PhoneIcon`, `MapPinIcon`, `PrinterIcon`, `SaveIcon`, `VolumeIcon`, `VolumeOffIcon`. Vẽ theo
quy tắc icon của LH; hình lấy từ lucide thì ghi vào phần bản quyền của gói. Icon còn lại của MG tính khi chuyển MG.

## 6. Ba lỗi

Mỗi lỗi bắt đầu bằng một test trên trình duyệt đỏ vì đúng lỗi đó. Nguyên nhân dưới đây đọc từ code, **chưa kiểm chứng**.

| Lỗi                                                                                              | Phải đúng sau khi sửa                                                                                                                                                      | Đầu mối                                                                                                                         |
| ------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| 1. Trong dialog mở trên dialog khác, component con gọi `focus()` trong `useEffect` thì mất focus | Focus nằm ở phần tử được gọi                                                                                                                                               | `ModalContentStart` ngừng ghi nhận trong effect của chính nó, có lẽ chạy trước effect của các con đứng sau                      |
| 2. Popover có `open` ngay khi dialog hoặc drawer được dựng thì nằm dưới dialog                   | Popover nằm trên và dùng được; `ModernMenu` có `open` sẵn cũng vậy. `ModernSelect` và `ModernDateTimePicker` không có prop `open`, chỉ cần test là vẫn mở được trên dialog | Thử cách `ModalShell` trì hoãn dialog lồng nhau                                                                                 |
| 3. Mở menu bằng chuột trong `ModernPopover`, bấm ra ngoài đóng menu, cú bấm kế tiếp bị nuốt      | Cú đầu chỉ đóng menu, cú thứ hai đóng popover                                                                                                                              | Menu đóng lúc `pointerdown` làm popover đăng ký lại listener; chú thích cạnh `Dialog.Overlay` trong `ModalShell` mô tả cùng gốc |

- Không đổi API. Popover vẫn không modal: cú bấm ra ngoài vẫn tới được trang.
- Lỗi 1 và 2 từng được chấp nhận ở D-23; khi sửa xong ghi quyết định mới và xoá dòng tương ứng ở `PROJECT_MEMORY.md`.
- Lỗi nào không sửa được mà không đổi hành vi khác thì dừng và báo owner, không tự đánh đổi.

## 7. Chất lượng

- Theo mục "Done means a story and tests that can fail" của CLAUDE.md. Test bàn phím cho Accordion, ToggleGroup, Slider,
  Drawer, Tooltip. Tooltip và Drawer có dòng trong `OPEN_LAYERS`.
- Tương phản: chữ 4,5:1. Phần đã đầy của thanh tiến độ và slider so với rãnh, viền mục đang chọn, núm slider: 3:1 ở mọi
  skin và cả hai chế độ. Không đạt thì thêm viền hoặc đổi vai token; không đổi giá trị token của skin.
- LH hiện dùng MUI cho các control này, nên giống hệt từng điểm ảnh không phải mục tiêu. Kiểu nhìn theo token và các
  component đã có; owner xem ảnh trong PR.

## 8. Thứ tự và phát hành **[Owner]**

1. **PR 1:** sửa ba lỗi. Phát hành `0.1.1`.
2. **PR 2:** Tooltip, Accordion, Avatar, Spinner, ProgressBar, icon.
3. **PR 3:** ToggleGroup, Slider, Drawer. Phát hành `0.2.0`.

Owner merge, gắn tag và duyệt trên npm. Plan viết riêng, code do OrcaRouter hoặc agy làm, theo CLAUDE.md.

## 9. Để người làm tự quyết

Cách làm chuyển động của accordion, cách vẽ rãnh slider trên từng trình duyệt, tên class và biến CSS riêng, đường nét
icon, cách chia test, ngân sách dung lượng (đo bản đầu rồi cộng 10%).
