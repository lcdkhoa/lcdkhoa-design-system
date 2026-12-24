# Bước 6, PR 1: sửa ba lỗi lớp nổi, bản `0.1.1` — Implementation Plan

> **For agentic workers:** làm lần lượt từng task, mỗi task một commit. Đọc `AGENTS.md` và `docs/agent-handbook/ANTIGRAVITY.md` trước.

**Trạng thái:** owner đã duyệt ngày 2026-12-24. Đã làm xong; hai chỗ sửa sau review nằm ở cuối file.

**Goal:** ba lỗi ở mục 6 của spec hết, không lỗi nào quay lại được mà test vẫn xanh, và hai gói sẵn sàng phát hành `0.1.1`.

**Architecture:** `ModalShell` ngừng ghi nhận focus muộn hơn. Một hook nhỏ trì hoãn lớp mở sẵn một nhịp để lớp chứa nó vào `body` trước. `PopoverShell` tự quyết định cú bấm ra ngoài bằng listener của mình, thay cho listener của Radix.

**Tech Stack:** không thêm gói nào.

**Spec:** `docs/superpowers/specs/2026-12-24-step-6-more-components-design.md` mục 6, 7, 8.

**Cách làm:** implementer theo CLAUDE.md (OrcaRouter, không được thì agy); controller chạy cổng và kiểm; một reviewer Opus độc lập, tối đa 3 vòng. Nhánh `fix/step-6a-layers`, tách từ `main` sau khi PR tài liệu của bước 6 đã merge.

## Nguyên nhân (đo ngày 2026-12-24, Chromium, code của `0.1.0`)

| Lỗi | Thấy gì                                                                                                                      | Vì sao                                                                                                                            |
| --- | ---------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Dialog mở trên dialog: focus nằm ở khung thay vì ô được gọi `focus()`. Dialog đơn không bị.                                  | `useEffect` trong `ModalContentStart` gỡ listener ghi nhận. Nó là con đầu tiên nên effect chạy trước effect của các con đứng sau. |
| 2   | Khung của popover **và của menu** đứng trước dialog trong `body`, cùng `z-index`, nên bị vẽ bên dưới.                        | Radix Portal chèn vào `body` ngay trong commit đầu; portal con được chèn trước portal cha.                                        |
| 3   | Sau khi menu **hoặc `ModernSelect`** trong popover đóng do bấm ra ngoài, hoặc menu đóng bằng Escape, cú bấm kế tiếp bị nuốt. | Mở menu ở `pointerdown` làm Radix gắn lại listener giữa chừng; cờ "bấm bên trong" kẹt ở `true` và nuốt cú bấm sau.                |

Hướng sửa dưới đây đã chạy thử trên một bản sao ngoài repo, cả StrictMode: ba lỗi hết, 189 test đơn vị của 10 file liên quan tới lớp nổi và form vẫn xanh. Các ca sau cho kết quả y như trước: bấm nút mở để đóng, chuột phải, chạm, kéo từ trong ra ngoài, focus rời đi, popover trong dialog, popover và lịch lồng trong popover.

## Global Constraints

- Không đổi API công khai, không thêm dependency, không đổi giao diện: không ảnh mẫu nào đổi.
- `ModernPopover` vẫn không modal: cú bấm ra ngoài vẫn tới được phần tử bên dưới.
- Không gọi `stopPropagation()` trên một lớp (CLAUDE.md).
- Mỗi task: viết test trước, chạy và **thấy nó đỏ đúng lý do**, rồi mới sửa.
- Test trên trình duyệt tìm phần tử theo role và tên. Story mới có chữ tiếng Việt, không gọi mạng, không có màu hay cỡ viết cứng, và không mang tag `visual`.

## Review Focus

- **App giữ `open` và từ chối đóng:** popover còn mở, và cú bấm ra ngoài lần sau vẫn gọi `onOpenChange(false)` (Task 3).
- **Trang chặn `click` nổi lên `document`:** popover không đóng, như trước; cú bấm bình thường sau đó vẫn đóng được (Task 3).
- **Chạm để cuộn trang:** `pointercancel` không đóng popover (Task 3).
- **StrictMode:** cả ba lỗi vẫn hết khi effect chạy hai lần (Task 1, 2, 3).
- **Dựng từ server với `open` có sẵn:** không cảnh báo hydration, lớp nổi hiện sau khi hydrate (Task 2).

## File

| File                                               | Việc                                |
| -------------------------------------------------- | ----------------------------------- |
| `packages/ui/src/internal/ModalShell/index.tsx`    | Task 1                              |
| `packages/ui/src/internal/useLayerOpen.ts`         | tạo, Task 2                         |
| `packages/ui/src/internal/useOutsidePress.ts`      | tạo, Task 3                         |
| `packages/ui/src/internal/PopoverShell.tsx`        | Task 2, 3                           |
| `packages/ui/src/components/ModernMenu/index.tsx`  | Task 2                              |
| `packages/ui/src/patterns/Overlays.stories.tsx`    | story cho cả ba lỗi                 |
| `tests/browser/layers.spec.ts`                     | tạo, test trình duyệt cho cả ba lỗi |
| `packages/ui/tests/{dialog,popover,menu}.test.tsx` | test đơn vị                         |

Chạy test trình duyệt: `npm run build && npm run build-storybook`, rồi `npx playwright test tests/browser/layers.spec.ts`. Trong `layers.spec.ts` mở story bằng `openStory()` của `./stories` và gọi hàm nó trả về ở cuối test để bắt lỗi console.

---

### Task 1: `focus()` trong `useEffect` của dialog chồng

**Interfaces:** `ModalContentStartProps` có thêm `removeFocusInRef: RefObject<(() => void) | null>`; ref này do `ModalLayer` tạo.

- [ ] **Step 1: Story.** `Patterns/Overlays` → `NestedDialogFocus`: nút "Mở hộp thoại ngoài"; trong đó nút "Mở hộp thoại trong"; trong hộp thoại thứ hai có `ModernButton` "Nút đầu" rồi `ModernTextField` nhãn "Tên khoá học", được `focus()` qua `ref` trong `useEffect` của một component con.
- [ ] **Step 2: Test trình duyệt.** `nested dialog keeps focus set in a child's useEffect`: bấm hai nút theo thứ tự.

  ```ts
  await expect(page.getByRole("textbox", { name: "Tên khoá học" })).toBeFocused();
  ```

- [ ] **Step 3: Test đơn vị** trong `dialog.test.tsx`, cùng tình huống, render trong `StrictMode`: `expect(input).toHaveFocus()`. Nếu jsdom cho xanh ngay cả trước khi sửa thì bỏ test này và ghi `Ruling:`; test trình duyệt là chỗ dựa.
- [ ] **Step 4:** Chạy. Mong đợi: test trình duyệt đỏ vì focus ở `dialog`.
- [ ] **Step 5: Sửa.** Xoá `useEffect` gỡ listener trong `ModalContentStart`. Gọi `removeFocusInRef.current?.()` ở đầu `onOpenAutoFocus`, ngay sau `event.preventDefault()`: Radix gọi hàm này sau effect của mọi component con. Giữ việc gỡ trong cleanup của `useLayoutEffect`, vì Radix bỏ qua `onOpenAutoFocus` khi focus đã ở trong khung.
- [ ] **Step 6:** Chạy lại test mới và `npx vitest run packages/ui/tests/dialog.test.tsx`. Mong đợi: xanh.
- [ ] **Step 7: Commit** `fix(ui): keep focus set in an effect inside a nested dialog`.

### Task 2: popover và menu mở sẵn cùng dialog, drawer

**Interfaces:** Produces `useLayerOpen(open: boolean): boolean` trong `src/internal/useLayerOpen.ts`. Trả về `open`, trừ lần render đầu khi `open` đã là `true`: lần đó trả `false`, rồi thành `true` sau layout effect. Component đóng lúc mount không render thêm lần nào.

- [ ] **Step 1: Story.** `Patterns/Overlays` → `LayersOpenOnMount`: ba nút "Hộp thoại có khung nổi", "Ngăn kéo có khung nổi", "Hộp thoại có menu". Lớp bên trong là `ModernPopover` (`aria-label="Gợi ý"`, có nút "Đã hiểu") hoặc `ModernMenu` (mục "Sao chép"), `open` bằng `true` ngay khi dialog mở và đóng được qua `onOpenChange`.
- [ ] **Step 2: Test trình duyệt**, chạy cho cả ba nút: `a layer that is open when its modal mounts is above the modal`.
  - Khung `[data-lcd-modal]` đứng trước lớp nổi trong DOM: `modal.compareDocumentPosition(layer) & Node.DOCUMENT_POSITION_FOLLOWING` khác 0. Phải so thứ tự DOM: menu nhận chuột ngay cả khi bị vẽ bên dưới, nên `elementFromPoint` không bắt được lỗi.
  - Với popover, bấm "Đã hiểu" được (Playwright báo lỗi nếu có thứ che).
  - Focus nằm trong lớp nổi. Bấm nền lần một: lớp nổi đóng, modal còn. Lần hai: modal đóng.
- [ ] **Step 3: Test trình duyệt** `select and date picker open above a dialog`: dùng story `Patterns/Overlays` `FormInDialog` có sẵn, mở Select rồi lịch, kiểm cùng thứ tự DOM. Test này xanh ngay từ đầu; nó canh hồi quy.
- [ ] **Step 4: Test đơn vị** trong `popover.test.tsx` và `menu.test.tsx`: dựng bằng `renderToString` rồi `hydrateRoot` với `open`; không có `console.error`, sau đó thấy `role="dialog"` hoặc `role="menu"`. Thêm một ca trong `StrictMode`.
- [ ] **Step 5:** Chạy. Mong đợi: test ở Step 2 đỏ ở phép so thứ tự DOM, cho cả ba nút.
- [ ] **Step 6: Sửa.** Tạo hook. `PopoverShell` và `ModernMenu` truyền `useLayerOpen(isOpen)` vào `open` của Radix Root. `PopoverShell` cần biết `isOpen` cả khi app không truyền `open`: thêm state `uncontrolledOpen` và hàm `setOpen(next)` gọi `onOpenChange`, theo mẫu của `ModernMenu`.
- [ ] **Step 7:** Chạy lại test mới và `npx vitest run --project ui popover menu dialog data`. Mong đợi: xanh.
- [ ] **Step 8: Commit** `fix(ui): paint a layer that starts open above its dialog`.

### Task 3: cú bấm bị nuốt sau khi đóng menu hoặc select trong popover

**Interfaces:** Consumes `setOpen` và `useLayerOpen` từ Task 2. Produces, trong `src/internal/useOutsidePress.ts`:

```ts
/** Trả về handler cho `onPointerDownCapture` của khung popover. */
export function useOutsidePress(options: {
  open: boolean;
  contentRef: RefObject<HTMLElement | null>;
  triggerRef: RefObject<HTMLElement | null>;
  onOutsidePress: () => void;
}): (event: ReactPointerEvent) => void;
```

- [ ] **Step 1: Story.** `Patterns/Overlays` → `LayersInPopover`: nút "Tuỳ chọn hiển thị" mở `ModernPopover` tên "Tuỳ chọn hiển thị", trong có `ModernMenu` (nút "Sắp xếp", mục "Mới nhất") và `ModernSelect` nhãn "Trạng thái". Ngoài popover có nút "Nút bên ngoài" kèm dòng "Số lần bấm: n", đặt cách xa để không bị khung nổi che.
- [ ] **Step 2: Test trình duyệt** trong `layers.spec.ts`:
  - `one outside press closes the menu, the next closes the popover`: mở popover, mở "Sắp xếp" bằng chuột, bấm vùng trống: menu đóng, popover còn. Bấm lần nữa: popover đóng.
  - Cùng test đó với `ModernSelect`, và với menu đóng bằng Escape (khi đó một cú bấm là đủ đóng popover).
  - `inside a dialog, three presses on the overlay close menu, popover, dialog in turn`: story `UI/ModernDialog` `WithPopoverAndMenu` nếu nó có menu nằm trong popover; không có thì thêm biến thể vào `LayersInPopover`.
  - `the filter popup closes on the press after its select closes`: story `Components/ModernFilter`. Nếu không story nào có select trong khung lọc thì bỏ ca này và ghi `Ruling:`.
  - `an outside press still reaches the page`: mở popover, bấm "Nút bên ngoài": popover đóng và số lần bấm là 1.
- [ ] **Step 3: Test đơn vị** trong `popover.test.tsx`, bằng `fireEvent` (`pointerDown` rồi `click`), sau khi chờ một nhịp `setTimeout(0)`:
  - app giữ `open={true}` và bỏ qua yêu cầu đóng: hai cú bấm ngoài gọi `onOpenChange(false)` đúng hai lần;
  - phần tử ngoài gọi `stopPropagation()` ở `click`: `onOpenChange` không được gọi; cú bấm bình thường kế tiếp gọi một lần;
  - `pointerDown` rồi `pointerCancel`: không gọi;
  - bấm nút mở khi đang mở: gọi `onOpenChange(false)` đúng một lần;
  - `pointerDown` bên trong một `ModernPopover` lồng trong popover: popover ngoài không đóng.
- [ ] **Step 4:** Chạy. Mong đợi: ba ca đầu của Step 2 đỏ vì popover còn mở; các ca giữ hành vi cũ xanh.
- [ ] **Step 5: Sửa.** Viết hook theo thuật toán này; listener chỉ gắn khi `open`, sau một `setTimeout(0)` để cú bấm đang mở popover không tính:

  | Sự kiện         | Nơi nghe                                | Làm gì                                                                                                                                                                                              |
  | --------------- | --------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | `pointerdown`   | `window`, capture                       | `pressed = false`; `covered = contentRef.current?.style.pointerEvents === "none"` (Radix đặt giá trị này khi có menu, select hoặc dialog mở bên trên). Phải đọc ở capture, trước khi lớp trên đóng. |
  | `pointerdown`   | React, `onPointerDownCapture` của khung | Nhớ `event.nativeEvent`. Sự kiện React đi qua portal, nên bấm trong lớp con cũng tính là bên trong.                                                                                                 |
  | `pointerdown`   | `document`                              | Bỏ qua nếu `covered`, nếu là sự kiện vừa nhớ, hoặc nếu nằm trong nút mở. Chuột không phải nút trái: đóng ngay. Còn lại: `pressed = true`.                                                           |
  | `click`         | `document`                              | Nếu `pressed`: đặt lại `false` và đóng.                                                                                                                                                             |
  | `pointercancel` | `document`, capture                     | `pressed = false`                                                                                                                                                                                   |

  So **đúng sự kiện** thay vì giữ cờ `true/false`: cờ có thể kẹt, chính là lỗi của Radix. Trong `PopoverShell`, gắn handler vào `onPointerDownCapture` và để `onPointerDownOutside={(event) => event.preventDefault()}` cho Radix khỏi tự đóng. Giữ nguyên `onFocusOutside`. Ghi chú ngắn bằng tiếng Anh vì sao không dùng listener của Radix.

- [ ] **Step 6:** Chạy lại test mới, `npx vitest run --project ui`, và `npx playwright test tests/browser/keyboard.spec.ts`. Mong đợi: xanh.
- [ ] **Step 7: Commit** `fix(ui): stop a popover from ignoring the press after a menu closes`.

### Task 4: phiên bản `0.1.1`

- [ ] **Step 1:** Viết changeset `patch` cho `@lcdkhoa/ui`, ba dòng tiếng Anh, mỗi lỗi một dòng, tả điều người dùng thấy.
- [ ] **Step 2:** `npx changeset version`, rồi `npm install --package-lock-only --ignore-scripts`. Mong đợi: cả hai gói ở `0.1.1`, `ui` phụ thuộc `^0.1.1`, `CHANGELOG.md` của `ui` có ba dòng trên, lockfile không đổi gì khác.
- [ ] **Step 3:** Chạy các cổng ở dưới.
- [ ] **Step 4: Commit** `chore: version 0.1.1`.

## Cổng

`npm run build` trước. Sau đó `npm run check`, `npm run check:package`, `npm run smoke`, `npm run size`, `npm audit --audit-level=high`, `npm run build-storybook`. Cuối cùng `npm run test:browser` chạy riêng, rồi `npm run visual:check` (cần Docker): không ảnh nào đổi.

## Việc của controller

- Bẻ từng chỗ sửa, chạy lại và thấy đúng test tương ứng đỏ.
- Decision Log: entry mới, `reverses: true`, nêu D-23 (hai giới hạn được chấp nhận nay đã hết) và lý do `PopoverShell` không dùng listener của Radix.
- `PROJECT_MEMORY.md`: xoá ba dòng bẫy "Focus đặt trong `useEffect`", "Popover mở sẵn cùng dialog, drawer", "Menu trong popover"; thêm một dòng về cờ kẹt của Radix; cập nhật trạng thái.
- Báo owner khi PR sẵn sàng. Owner merge vào `main`, merge `main` vào `release/publish`, gắn tag `v0.1.1`, duyệt `design-tokens` rồi `ui` trên npm.

## Sửa sau review

- Bảng ở Task 3 thiếu các luật khác của Radix: bỏ qua cú bấm vào toast, mọi nút không phải nút trái đều đóng ngay (cả bút), và không đóng khi trang chặn `pointerup`, `mousedown`, `mouseup`, `touchstart`, `touchend` hoặc `click`. Code đã có đủ.
- `ModernFilter` không chứa menu hay select, nên ca trình duyệt của nó được thay bằng test đơn vị cho `PopoverShell` ở chế độ modal.

## Ngoài phạm vi

Component mới của bước 6 (PR 2, PR 3), `ModernDateTimePicker` (có khung Radix riêng, không chứa menu hay select), sửa LH và MG.
