# Bước 4: menu, toast, dialog, drawer — Implementation Plan

> **For agentic workers:** làm lần lượt từng task, mỗi task một commit. Đọc `AGENTS.md` và `docs/agent-handbook/ANTIGRAVITY.md` trước.

**Trạng thái:** owner đã duyệt ngày 2026-12-23 (D-21).

**Goal:** `@lcdkhoa/ui` có đủ lớp phủ để hai app bỏ được `Menu`, `Popover`, `Snackbar`, `Backdrop`, `Dialog` của MUI ở những màn hình đã chuyển sang lib.

**Architecture:** mọi lớp phủ dùng Radix, giấu sau API của lib, gắn vào `portalContainer`. Dialog và drawer dùng chung một vỏ nội bộ `ModalShell`.

**Tech Stack:** như bước 3, thêm `@radix-ui/react-dropdown-menu`, `@radix-ui/react-toast`, `@radix-ui/react-dialog`. Cả ba MIT. `ModernPopover` dùng `@radix-ui/react-popover` đã có.

**Spec:** `docs/superpowers/specs/2026-12-22-design-system-design.md` mục 5, 6, 7, 9, 10.

**Nguồn đối chiếu (chỉ đọc):** `.superpowers/source/lh/src/components/`, `.superpowers/source/lh/baseline-overlays-nha-nho.json` (đo bằng Chromium ngày 2026-12-23, skin `nha-nho`, rộng 1000 và 390px).

## Chia hai PR

- **PR 4a (Task 1–5):** token lớp phủ, `ModernMenu`, `ModernImportButton`, `ModernPopover`, `ModernSnackbar`, `ModernLoadingOverlay`.
- **PR 4b (Task 6–8):** `ModernDialog`, `ModernFormDrawer`. Nhánh riêng, từ `main` sau khi 4a merge.

Nhóm dữ liệu và bố cục của spec mục 10 (Table, Tabs, Filter, AppPage, …) có plan riêng sau 4b.

## Nơi đang dùng (đếm ngày 2026-12-23)

| Thứ                                         | LH                                           | MG  |
| ------------------------------------------- | -------------------------------------------- | --- |
| Dialog                                      | 77 `ModernDialog`, 3 `Dialog` thẳng          | 10  |
| Menu                                        | 17 menu ở 14 file                            | 2   |
| Popover                                     | 6, và chuông thông báo dùng `Menu` làm khung | 1   |
| Snackbar                                    | 4                                            | 2   |
| LoadingOverlay                              | 9                                            | 1   |
| FormDrawer                                  | 2                                            | 0   |
| Drawer điều hướng (không chuyển ở bước này) | 7                                            | 0   |

## Global Constraints

- Giữ mọi ràng buộc của plan bước 3.
- Chỉ thêm ba phụ thuộc ở Tech Stack.
- **Thứ tự lớp:** drawer 1200, dialog và popup 1300, lớp chờ 1301, toast 1400, tooltip 1500, trùng thang của MUI. Hai lớp cùng bậc thì lớp mở sau nằm trên.
- Sự kiện React trong lớp phủ không nổi lên thẻ cha đã mở nó: bấm một mục menu trong hàng bảng không được kích hoạt `onClick` của hàng.
- Tắt chuyển động khi `prefers-reduced-motion`. Ở `forced-colors`, khung, mục đang rê và mục đang chọn vẫn thấy được.
- Mọi lớp phủ dùng được ở 320px và ở màn hình thấp 390px: không phần nào bị cắt, phần dài thì cuộn bên trong.

## Review Focus

- Mở dialog từ một mục menu: focus vào dialog, không bị menu kéo về; đóng dialog thì focus về nút mở menu; `body` không kẹt `pointer-events: none`.
- Escape: đóng lớp trên cùng thôi. Đang ghép chữ Telex, hoặc `ModernSearchBar` trong dialog còn chữ, thì dialog không đóng.
- Bấm toast hoặc lớp chờ khi dialog đang mở: dialog không đóng, nút đóng của toast bấm được.
- Select, lịch, menu, popover, tooltip mở bên trong dialog và drawer: bấm được, cuộn được, không bị cắt.
- Kéo chuột bôi chữ từ trong dialog ra ngoài rồi nhả: dialog không đóng.

---

### Task 1: Token lớp phủ

- [ ] Gói token phát thêm, ở mọi skin và cả hai chế độ: `--lh-elevation-6` (lớp chờ), `--lh-elevation-16` (drawer), cùng công thức `buildElevation`; `--lh-shadow-dialog` = `0 12px 40px` màu primary 18%; `--lh-shadow-toast` = `0 10px 32px rgba(0,0,0,0.28)`; `--lh-z-drawer: 1200`, `--lh-z-overlay: 1301`, `--lh-z-toast: 1400`. Nền mờ dùng `--lh-scrim` đã có, không thêm biến mới.
- [ ] Test chốt: ở `nha-nho` sáng, từng giá trị bằng đúng số trong baseline. `littlehouse-css-vars.json` không đổi.
- [ ] `ModernMessages` thêm `locked`: Đã khoá / Locked.
- [ ] `ModernMessages` thêm `notifications`: Thông báo / Notifications. Radix cần tên cho vùng toast; thêm khi làm Task 4, owner đồng ý (D-22).
- [ ] Commit `feat(tokens): overlay variables`.

### Task 2: `ModernMenu`, `ModernImportButton`

```ts
type ModernMenuItem =
  | {
      type?: "item";
      key?: string;
      label: ReactNode;
      icon?: ReactNode;
      onSelect?: () => void;
      href?: string;
      target?: string;
      rel?: string;
      tone?: "default" | "error";
      selected?: boolean;
      disabled?: boolean;
      textValue?: string;
    }
  | { type: "label"; key?: string; label: ReactNode }
  | { type: "separator"; key?: string };

interface ModernMenuProps {
  trigger: ReactElement; // một nút, thường là ModernIconButton hoặc ModernButton
  items: ReadonlyArray<ModernMenuItem | null | undefined | false>;
  header?: ReactNode; // phần không bấm được ở đầu, ví dụ tên và email
  align?: "start" | "end"; // "start"
  minWidth?: number;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  "aria-label"?: string; // mặc định lấy tên của nút mở
  className?: string;
  style?: CSSProperties;
}

interface ModernImportOption {
  id: string;
  label: ReactNode;
  onClick: () => void;
  icon?: ReactNode;
  locked?: boolean;
  disabled?: boolean;
}
interface ModernImportButtonProps {
  label: ReactNode;
  options: ModernImportOption[];
  disabled?: boolean;
  buttonVariant?: ModernButtonVariant; // "secondary"
  startIcon?: ReactNode;
  "aria-label"?: string;
  className?: string;
  style?: CSSProperties;
}
```

- [ ] Khung: nền thẻ, viền `--lh-border-subtle`, bo `--lh-radius-md`, bóng `--lh-elevation-8`, đệm 8px 0, rộng tối đa 360px. Mục: đệm 6px 16px, chữ `body1`, icon ở cột 36px màu phụ, khoá mờ 0.38. Rê chuột và focus `--lh-state-hover`; đang chọn `--lh-state-selected` với chữ chính. `tone="error"` chữ màu error `text`.
- [ ] Mục có `href` là thẻ link thật qua `LinkComponent`: mở được ở tab mới, bấm xong menu đóng.
- [ ] Có `selected` (kể cả `false`) thì mục là `menuitemradio` với `aria-checked`; không có thì `menuitem`. Kèm dấu tích để không chỉ dựa vào màu.
- [ ] Phần tử `null`, `false` trong `items` bị bỏ qua. Vạch ngăn ở đầu, cuối, hoặc hai vạch liền nhau thì không vẽ.
- [ ] Mũi tên, Home, End, gõ chữ để nhảy, Enter, Space, Escape. Nút mở có `aria-haspopup`, `aria-expanded`.
- [ ] `ModernImportButton`: nút `ModernButton` với icon tải lên và mũi tên, menu rộng tối thiểu 220px. Mục `locked` hiện icon khoá, vẫn bấm được, trình đọc màn hình nghe thêm chữ `locked`. Không có lựa chọn nào thì nút khoá.
- [ ] Test: bàn phím; link; mục khoá không gọi `onSelect`; sự kiện không nổi lên thẻ cha; ImportButton `locked` và rỗng.
- [ ] Commit `feat(ui): ModernMenu and ModernImportButton`.

### Task 3: `ModernPopover`

```ts
interface ModernPopoverProps {
  trigger: ReactElement;
  children: ReactNode;
  "aria-label"?: string; // tên của khung; mặc định lấy tên của nút mở
  align?: "start" | "center" | "end"; // "start"
  width?: number;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string; // vào khung nổi
  style?: CSSProperties;
}
```

- [ ] Khung nổi tự do cho nội dung không phải menu: bảng màu, bảng ký tự, danh sách thông báo, bộ lọc. Cùng nền, viền, bo, bóng với menu; đệm 0 để app tự đặt; `role="dialog"`; rộng không quá màn hình trừ 16px mỗi bên.
- [ ] Mở thì focus vào phần tử đầu tiên; Escape hoặc bấm ngoài thì đóng và trả focus về nút mở. Không khoá trang phía sau.
- [ ] Test: Escape trả focus; bấm trong popup con (Select) không đóng popover.
- [ ] Commit `feat(ui): ModernPopover`.

### Task 4: `ModernSnackbar`, `ModernLoadingOverlay`

```ts
interface ModernSnackbarProps {
  open: boolean;
  message: ReactNode;
  severity?: "success" | "error" | "warning" | "info"; // "info"
  onClose: () => void;
  autoHideDuration?: number | null; // 3000; null thì không tự đóng
  position?: "bottom-right" | "bottom-center" | "top-right" | "top-center"; // "bottom-right"
  showClose?: boolean; // false
}
interface ModernLoadingOverlayProps {
  open: boolean;
  label?: string; // messages.loading
}
```

- [ ] Toast: nền `fill` và chữ `on` của tông, bo `--lh-radius-md`, đệm 14px 16px, chữ `--lh-type-body2-size` (15px, đo ở LH) 500, rộng tối thiểu 288px, cách mép 24px; dưới 600px trải ngang, cách mép 8px, tính cả vùng an toàn của điện thoại.
- [ ] Icon lỗi là `AlertCircleIcon`. LH dùng dấu ×, trùng hình nút đóng nằm bên phải.
- [ ] Đồng hồ dừng khi rê chuột, focus vào toast, hoặc tab trình duyệt bị ẩn. Đang mở mà `message` dạng chuỗi hoặc `severity` đổi thì đếm lại từ đầu và đọc lại; `message` là node mới mỗi lần render thì không được đếm lại.
- [ ] `error` đọc ngay (assertive), còn lại chờ (polite). Đọc được cả khi có dialog mở.
- [ ] Lớp chờ: phủ cả màn hình, gắn vào `portalContainer`, nền trang 55% và mờ 2px, thẻ giữa màn hình bo `--lh-radius-md` bóng `--lh-elevation-6`, vòng quay 36px có tên từ `label`.
- [ ] Lớp chờ chặn cả bàn phím, không chỉ chuột: đang chờ thì Tab, Enter không chạm được nội dung phía sau. Đóng thì focus về đúng chỗ cũ nếu phần tử còn đó.
- [ ] Test: tự đóng và dừng đếm; đổi chữ thì đếm lại; lớp chờ chặn Enter trên nút đang focus.
- [ ] Commit `feat(ui): ModernSnackbar and ModernLoadingOverlay`.

### Task 5: Cổng của PR 4a

- [ ] Story đủ trạng thái; `Patterns/Overlays` có menu trong hàng bảng bấm được. Tương phản: mục đang chọn, `tone="error"`, bốn tông toast. Dung lượng, smoke, README, changeset `minor`.
- [ ] Commit `test(ui): overlay patterns, contrast and budgets`.

### Task 6: `ModernDialog` (PR 4b)

```ts
interface ModernDialogProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  icon?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  showClose?: boolean; // false
  maxWidth?: "xs" | "sm" | "md" | "lg"; // "xs": 444, 600, 900, 1200
  width?: number;
  height?: number;
  fullScreenBelow?: "sm" | "md"; // 600, 900
  className?: string; // khung dialog
  style?: CSSProperties;
  contentClassName?: string; // vùng cuộn, thay cho contentSx
}
```

- [ ] `src/internal/ModalShell`: Radix Dialog, nền mờ, khoá cuộn trang, giữ focus, các luật Escape và bấm ngoài ở Review Focus. Dialog và drawer không tự viết lại phần này.
- [ ] Khung theo baseline: bo `--lh-radius-lg`, viền, nền chuyển từ `--lh-surface-card` sang `--lh-surface-raised` góc 145°, bóng `--lh-shadow-dialog`, cách mép 32px. Đầu 20/24/14, thân 20/24, chân 16/24; dưới 600px đệm ngang 16px. Chỉ thân cuộn; tiêu đề và chân đứng yên.
- [ ] Dùng `dvh`, để thanh địa chỉ của điện thoại không che chân dialog. `dvh` không đổi khi bàn phím ảo mở (trừ khi app đặt `interactive-widget=resizes-content`), nên lúc đó chân dialog có thể bị che; LH cũng vậy.
- [ ] Mở thì focus vào khung, trừ khi bên trong có `autoFocus`; như LH. Focus vào ô nhập đầu tiên sẽ bật bàn phím ảo che dialog. Đóng thì trả focus; phần tử cũ không còn thì về nút đã mở menu.
- [ ] App chặn đóng khi đang lưu bằng cách không đổi `open` trong `onClose` (LH đang làm ở 4 chỗ): dialog đứng yên, không nháy.
- [ ] Escape theo cách của MUI: phần tử bên trong gọi `stopPropagation` trên `keydown` thì dialog không đóng (`ModernSearchBar` đang làm vậy). Radix nghe Escape ở pha capture, nên `ModalShell` tự quyết ở `onKeyDown` của khung.
- [ ] Thân dialog cuộn được mà không có gì bên trong nhận focus thì tự nhận focus, để cuộn bằng bàn phím.
- [ ] Hai dialog chồng nhau: Escape đóng cái trên, tên của mỗi cái đúng tiêu đề của nó.
- [ ] Test: từng điểm của Review Focus kiểm được bằng jsdom; phần còn lại controller đo bằng trình duyệt.
- [ ] Commit `feat(ui): ModernDialog`.

### Task 7: `ModernFormDrawer` (PR 4b)

```ts
interface ModernFormDrawerProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  headerAction?: ReactNode;
  width?: number; // 520; dưới 600px thì 100%
  className?: string;
  style?: CSSProperties;
}
interface ModernDrawerSectionProps {
  title: ReactNode;
  children: ReactNode;
}
```

- [ ] Từ mép phải, đệm 24px, bóng `--lh-elevation-16`, tiêu đề `h5`, nút đóng luôn có. Đầu và chân đứng yên, thân cuộn.
- [ ] `DrawerSection` đổi tên thành `ModernDrawerSection`; tiêu đề nhóm kiểu `overline` màu `text` của tông secondary, vạch ngăn giữa các nhóm, nhóm cuối không có.
- [ ] Commit `feat(ui): ModernFormDrawer`.

### Task 8: Cổng của PR 4b

- [ ] Story form trong dialog và trong drawer, có Select, lịch, menu, popover, tooltip, toast. Dung lượng, smoke, README (mục "dialog của lib và popup MUI không đi chung", spec mục 7), changeset `minor`.
- [ ] Commit `test(ui): dialog and drawer patterns`.

## Kiểm bằng trình duyệt (controller, trước khi mở mỗi PR)

- So với baseline ở `nha-nho`; nhìn thêm `muc-tim` và `ink-mist` sáng, tối.
- Rộng 320, 390, 600, 1000px và ngang 844×390; `forced-colors`; axe cho cả lúc đóng lẫn mở.
- Từng điểm của Review Focus bằng chuột, bàn phím và chạm; một lượt thử bấm phím ngẫu nhiên có đếm số nút đã bấm.
- Popup của lib mở trong dialog MUI của LH, vì hai app chuyển dần.

## Khác LH, owner duyệt cùng plan

- Menu nhận `trigger` và `items`, thay cho `anchorEl`, `open`, `onClose` và các thẻ `MenuItem`.
- Mục đang chọn có dấu tích. Mục khoá đọc được là đã khoá.
- Toast lỗi dùng dấu chấm than thay cho dấu ×.
- Bấm ra ngoài không đóng toast. LH đóng, vì `onClose` nhận cả lý do `clickaway` của MUI. Phát hiện khi review 4a, sau lúc duyệt plan; owner đồng ý giữ (D-22).
- Lớp chờ chặn cả bàn phím. LH chỉ chặn chuột, nên vẫn gửi trùng được bằng Enter.
- `anchorOrigin` thành `position` với bốn giá trị; `contentSx` thành `contentClassName`; `DrawerSection` thành `ModernDrawerSection`.

## Đổi so với spec

- Mục 5.2: thêm `ModernPopover`, vì menu không chứa được nút, ô nhập hay danh sách thông báo.
- Mục 10: bước 4 chia làm 4a, 4b, rồi nhóm dữ liệu và bố cục có plan riêng.

## Chưa làm ở bước này

Drawer điều hướng (7 chỗ ở LH, ở lại MUI); hàm gọi toast toàn app như `useSnackbar` (spec mục 6.8: app tự giữ); menu con nhiều tầng; menu chuột phải; sửa LH và MG; bổ sung coverage.
