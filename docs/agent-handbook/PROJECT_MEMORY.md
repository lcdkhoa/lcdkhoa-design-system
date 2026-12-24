# PROJECT_MEMORY.md — Trí nhớ dự án cho agent không dùng Claude Code

> Ảnh chụp ngày **2026-12-24**, từ kết quả khảo sát và đo trong phiên đó. Đây là nguồn thứ cấp: code,
> `AGENTS.md` và `docs/changelogs.html` thắng khi mâu thuẫn. Phiên Claude nào làm trạng thái dự án thay
> đổi thì cập nhật file này.

Viết tắt: **LH** = `littlehouse-project`, **MG** = `mayguy_onethreefive_nextgen_nextjs`.

## 1. Trạng thái

- Bước 1 (khung repo, gói token, Storybook, CI) đã vào `main` (PR #1). Spec `docs/superpowers/specs/2026-12-22-design-system-design.md` **đã được owner duyệt**.
- GitHub: `https://github.com/lcdkhoa/lcdkhoa-design-system` (public). Plan bước 1:
  `docs/superpowers/plans/2026-12-22-step-1-tokens.md`.
- Bước 2 (gói `@lcdkhoa/ui`: provider, icon, nút, hiển thị, thông báo) đã vào `main` (PR #2).
- Bước 3 (tooltip và control form), plan `docs/superpowers/plans/2026-12-22-step-3-form-controls.md`, chia hai PR: 3a đã vào `main` (PR #3);
  3b (Select, DateTimePicker) đã vào `main` (PR #4).
- Bước 4 (menu, toast, dialog, drawer), plan `docs/superpowers/plans/2026-12-23-step-4-overlays.md`, owner đã duyệt
  (D-21), chia hai PR: 4a (menu, import button, popover, snackbar, lớp chờ) đã vào `main` (PR #5); 4b (dialog, drawer) đã vào `main` (PR #6, D-23).
  Owner đồng ý chuỗi `notifications` và toast không đóng khi bấm ra ngoài (D-22).
- Bước 4c (bố cục) và 4d (dữ liệu), plan `docs/superpowers/plans/2026-12-23-step-4cd-layout-data.md`: owner đã duyệt (D-24). 4c đã vào `main` (PR #7, D-25); 4d đã vào `main` (PR #8, D-26). Bộ component đã đủ theo spec.
- Bước 5 (bổ sung test, phát hành `0.1.0`), plan `docs/superpowers/plans/2026-12-23-step-5-tests-release.md`: owner đã duyệt (D-27). 5a (axe, bàn phím, so ảnh, coverage 90%) đã merge (PR #10, D-28). 5b (workflow phát hành, hai gói lên `0.1.0`) đã merge (PR #11).
- **`0.1.0` đã phát hành ngày 2026-12-24**, tag `v0.1.0` trên `61b434a`. Đã kiểm bản trên npm: cả hai gói có provenance trỏ về `publish.yml` và commit đó; app Next.js mới cài từ npm thì build được, import được mọi subpath.
- `release/publish` và tag `v*` có ruleset trên GitHub (D-29). Hai gói có trusted publisher, chỉ được `npm stage publish`.
- Scope npm `@lcdkhoa` là tài khoản `lcdkhoa` của owner.
- Bước 6 (thêm 8 component, sửa ba lỗi lớp nổi), spec `docs/superpowers/specs/2026-12-24-step-6-more-components-design.md`: owner đã duyệt (D-30), chia ba PR. PR 1 (sửa lỗi, `0.1.1`) có plan `docs/superpowers/plans/2026-12-24-step-6a-layer-fixes.md`, chưa bắt đầu code. PR 2 và PR 3 (component, `0.2.0`) chưa có plan.
- Phần sửa trong LH chờ epic hiệu năng và bảo mật của LH đóng.

## 2. Số đo làm nền cho thiết kế

- LH: MUI 9.6.0, React 19.3.1, Next 16.5.0. 44 thư mục `Modern*`, 133 file icon, 237 file import `Modern*`,
  284 chỗ truyền `sx` vào `Modern*`.
- MG: MUI 7.3.10, React 19.2.5, Next 16.5.3. Không có test runner. `react-hook-form` chỉ dùng ở `SwaggerCreator`.
- JS sau gzip, không tính React, cho dialog + tooltip + select + menu: MUI kèm Emotion 72,3 KB, Base UI 1.10
  81,9 KB, Radix 1.9 45,3 KB.
- LH còn 13 đến 20 KB trước khi chạm ngân sách JS của bốn route được canh.

## 3. Bẫy đã biết

| Bẫy                                        | Triệu chứng                                                                                                                                                 | Cách xử lý                                                                                                                                                                     |
| ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Popup MUI trong dialog Radix               | Dialog Radix chặn chuột và giữ focus, menu MUI gắn vào `body` có thể không bấm được                                                                         | Chuyển popup bên trong sang lib cùng lúc với dialog                                                                                                                            |
| Bí danh biến CSS ở `:root`                 | Biến nối `--a: var(--b)` ở `:root` không theo giá trị `--b` ghi đè trong thẻ bọc                                                                            | Giữ tên `--lh-*`, không nối bí danh                                                                                                                                            |
| Lớp phủ đưa ra `body`                      | Không nhận biến skin của thẻ bọc                                                                                                                            | `portalContainer`                                                                                                                                                              |
| Màu Ink & Mist                             | `#1E88E5` với chữ trắng chỉ 3,68:1; vài cặp màu trên nền nhạt cũng dưới 4,5:1                                                                               | Tách vai nền, chữ và điểm nhấn; test tương phản theo cặp thật                                                                                                                  |
| Test của LH soi class MUI                  | `.MuiButton-endIcon`, `.MuiChip-root`, … không còn khi đổi sang lib                                                                                         | Viết lại theo hành vi                                                                                                                                                          |
| jsdom                                      | Mọi phép đo bố cục trả 0                                                                                                                                    | Đo bằng trình duyệt thật                                                                                                                                                       |
| Font trong Storybook                       | Thiếu một độ đậm thì trình duyệt tự làm đậm giả, nhìn sai mà không báo lỗi                                                                                  | Khai đủ độ đậm skin dùng trong `.storybook/fonts.css`                                                                                                                          |
| `var(--font-*)` của app                    | Skin đọc biến font tại phần tử mang `data-lh-skin`; biến next/font đặt ở thẻ con thì không có tác dụng                                                      | Gắn class của next/font lên cùng thẻ hoặc thẻ cha                                                                                                                              |
| Id skin `hoc-vui`                          | `User.themePreset` của LH lưu chuỗi này                                                                                                                     | Không đổi id skin                                                                                                                                                              |
| Dòng đang chọn ở `ink-mist` tối            | Chữ phụ trên `--lh-state-selected` nằm trong nền `--lh-surface-raised` chỉ đạt 4,04:1                                                                       | Khi làm Table, Menu, Select: dùng chữ chính cho dòng đang chọn trên nền đó                                                                                                     |
| `next/link` đưa vào provider               | Đặt `LinkComponent={Link}` ngay trong Server Component thì Next 16 báo "Functions cannot be passed directly to Client Components"                           | Gọi `ModernUIProvider` trong một file `"use client"` của app, mẫu ở `packages/ui/README.md`                                                                                    |
| Thứ tự CSS                                 | Storybook nạp CSS theo thứ tự import, `dist/styles.css` theo script build; ghi đè đúng ở Storybook vẫn có thể sai ở app                                     | Kiểm chỗ ghi đè trên `dist/styles.css`; `build-output.test.ts` canh thứ tự                                                                                                     |
| `asChild` với `Link` bị khoá               | `next/link` ném lỗi khi thiếu `href`                                                                                                                        | Giữ `href` của component con, chặn click và chuột; chỉ bỏ `href` ở thẻ HTML                                                                                                    |
| Lịch của LH trên điện thoại                | Ở 390px khung lịch bị cắt, mất cột phút và AM/PM                                                                                                            | Bản của lib xếp dọc dưới 600px; đừng chép bố cục gốc                                                                                                                           |
| Skin `muc-tim`                             | `--lh-input-bw` là `0 0 1px 0`                                                                                                                              | Dùng `border-width`, không viết gộp `border: var(...) solid`                                                                                                                   |
| Escape trong dialog Radix                  | Radix nghe Escape ở `document`, pha capture; `stopPropagation` của ô bên trong không chặn được, một lần Escape vừa xoá ô vừa đóng dialog                    | `ModalShell` quyết định trong `onKeyDown` của khung, sau các ô bên trong                                                                                                       |
| Đo chiều cao textarea                      | Đặt `height: auto` trên ô thật làm khung cuộn nhảy                                                                                                          | Dùng `field-sizing: content`; đường dự phòng phải giữ `scrollTop` của khung cha                                                                                                |
| Bề rộng textarea                           | `field-sizing: content` kéo cả bề rộng theo chữ; đặt `width` theo `em` lại khoá vùng gõ khi app tự đặt bề rộng                                              | `contain: inline-size` với `contain-intrinsic-inline-size`, đo cả lúc app đặt `style.width`                                                                                    |
| Radix Select và `required`                 | Radix dựng một `<select>` ẩn trong form; truyền `required` thì trình duyệt đưa focus vào thẻ ẩn đó, người dùng không thấy ô nào thiếu                       | Không truyền `required` cho Radix; dùng `src/internal/ValidationProxy`                                                                                                         |
| Bề rộng nút mở trong vỏ ô                  | `<button>` co giãn theo chữ đang chọn, từ 59px tới 764px                                                                                                    | `contain: inline-size` ở `FieldShell.module.css`; nhớ trừ 28px đệm vì nút là `border-box`                                                                                      |
| Hai tháng cạnh nhau                        | Mũi tên sang tháng thứ hai không đổi `view`, nên effect dời focus theo `view` không chạy                                                                    | Dời focus theo ngày đang chọn, không theo tháng đang xem                                                                                                                       |
| forced-colors                              | Trình duyệt bỏ nền và bóng, trạng thái chỉ vẽ bằng nền sẽ biến mất                                                                                          | Thêm viền hoặc `Highlight` cho mỗi trạng thái; chụp ảnh với `forcedColors: "active"`                                                                                           |
| Lỗi bố cục và focus                        | jsdom không tính bố cục, không chạy Tab qua portal như trình duyệt; test xanh vẫn lọt lỗi                                                                   | Đo bằng trình duyệt trước khi báo xong; test giữ lại selector trong `dist/styles.css`                                                                                          |
| Chạm ra ngoài menu, select                 | Radix Menu và Select đóng ngay ở `pointerdown`, rồi `click` của cùng lần chạm bấm vào nút nằm dưới ngón tay                                                 | `src/internal/useTapDismiss`. Không dùng cho Popover: nó đã chờ `click`, thêm hook thì phải chạm hai lần                                                                       |
| Chặn sự kiện nổi qua portal                | `event.stopPropagation()` của React chặn luôn sự kiện gốc, Radix không thấy cú click ở `document` nên popover lồng bên trong không đóng                     | Dùng `src/internal/overlayEvents.ts`: chỉ đặt `isPropagationStopped`, sự kiện gốc vẫn đi tiếp                                                                                  |
| Nút tự khoá trong dialog                   | Nút đang giữ focus bị `disabled` (nút Lưu lúc đang lưu) thì focus rơi về `body`, Tab đi ra trang phía sau                                                   | `ModalShell` theo dõi `disabled`, `hidden`, `inert` và đưa focus về khung                                                                                                      |
| `autoFocus` trong dialog chồng             | React đặt focus lúc commit và không phát sự kiện React; bẫy focus của dialog ngoài kéo focus về trước khi dialog trong kịp chạy                             | `ModalContentStart` ghi lại bằng listener gốc trên `document`                                                                                                                  |
| Focus đặt trong `useEffect`                | Trong dialog mở trên dialog khác, component con gọi `focus()` trong `useEffect` thì focus về khung, không về ô đó (chưa sửa)                                | Dùng `autoFocus` hoặc `useLayoutEffect`                                                                                                                                        |
| Popover mở sẵn cùng dialog, drawer         | Popover có `open` ngay lúc dialog hoặc drawer chứa nó được dựng thì bị vẽ bên dưới (chưa sửa; `ModernMenu` có thể cũng vậy)                                 | Mở popover sau khi dialog hoặc drawer đã hiện                                                                                                                                  |
| Bấm ra ngoài khi có lớp nổi trong dialog   | Radix cho mỗi lớp tự nghe cú bấm ở `document`: popover không modal và dialog cùng đóng; menu đóng bằng chuột thì cú bấm sau bị nuốt                         | `ModalShell` tự quyết định trên lớp nền; popover trong dialog đăng ký qua `src/internal/modalPopoverContext.ts`                                                                |
| Menu trong popover                         | Mở menu bằng chuột trong một `ModernPopover`, bấm ra ngoài để đóng menu, thì cú bấm kế tiếp bị nuốt, lần sau nữa popover mới đóng (chưa sửa, có từ bước 4a) | Cùng gốc với dòng trên; popover vẫn dùng listener của Radix                                                                                                                    |
| Thứ tự lớp của dialog và drawer            | Hai bậc `z-index` khác nhau thì drawer mở từ dialog nằm dưới lớp nền, chạm không đóng được                                                                  | Cả hai dùng `--lh-z-popup`, cái mở sau nằm trên. `--lh-z-drawer` chỉ còn cho app. Khi LH đổi drawer: popup MUI gắn sẵn (`keepMounted`) cũng ở 1300 nên có thể bị che, cần kiểm |
| Radix Tabs chọn ở `mousedown` và `keydown` | `click` của cùng lần bấm rơi vào thứ mà `onChange` vừa mở, ví dụ nút `autoFocus` trong hộp xác nhận                                                         | `ModernTabs` chọn trong `onClick`; Radix chỉ giữ vai trò và focus                                                                                                              |
| Radix dời focus bằng phím mũi tên          | Focus đổi sau một nhịp `setTimeout`; script đo đọc ngay thì kết quả lúc đúng lúc sai                                                                        | Chờ khoảng 60ms rồi mới đọc                                                                                                                                                    |
| Dialog lib cạnh modal MUI                  | Bẫy focus của MUI thắng, không gõ được vào dialog của lib                                                                                                   | Đặt dialog của lib bên trong modal MUI đó, hoặc chuyển modal ngoài sang lib trước                                                                                              |
| OrcaRouter trả lời rỗng                    | Yêu cầu lớn, và ở 4d cả yêu cầu nhỏ, nhận câu trả lời trống; chưa rõ nguyên nhân                                                                            | Chia nhỏ yêu cầu; vẫn rỗng thì chuyển sang agy                                                                                                                                 |
| Brief dài cho agy                          | `agy-delegate` báo "Argument list too long" với prompt khoảng 35 KB                                                                                         | Để brief trong file, prompt chỉ ghi đường dẫn tới brief                                                                                                                        |

### Test trên trình duyệt

- `tests/browser/` có ba bộ: `a11y.spec.ts` (axe), `keyboard.spec.ts` (bàn phím, viền focus), `visual.spec.ts` (so ảnh). Chạy `npm run build && npm run build-storybook` trước, vì test mở `storybook-static`.
- Ảnh mẫu nằm ở `tests/browser/visual.spec.ts-snapshots/`. Cập nhật bằng `npm run visual:update`, kiểm bằng `npm run visual:check`; cả hai cần Docker đang chạy và ghi đè `dist`, `storybook-static` trong repo, nên đừng chạy cùng lúc với cổng khác.
- So ảnh không cho lệch điểm ảnh nào (`maxDiffPixels: 0`, `threshold: 0.02`). Ngưỡng 0,1% lúc đầu để lọt cả việc đổi màu chính của skin: story nhỏ nằm trên trang gần như trống.
- Nâng `@playwright/test` thì đổi tag image trong `ci.yml` và sinh lại ảnh trong cùng PR; CI so tag với `package.json`.
- `fullPage` của Playwright đổi cỡ trang, làm Radix Select đóng. Đặt chiều cao khung nhìn trước khi mở lớp nổi.
- Đo tương phản của viền focus phải trộn mọi lớp nền trong suốt lên nền đục thật bên dưới; trộn lên nền trắng cho kết quả sai ở skin tối.
- Radix ẩn trang sau menu và danh sách bằng `aria-hidden`, không dùng `inert`. Axe báo `aria-hidden-focus`; test tắt riêng luật này cho hai loại đó và kiểm rằng Tab không ra ngoài.
- Chạy `test:browser` riêng. Chạy cùng `smoke` từng làm một test hết giờ.

### Phát hành

- GitHub chạy mỗi bước `run:` bằng `bash -e`: lệnh đầu tiên trả lỗi là script dừng. Thử script của workflow ở máy cũng phải thêm `-e`; bản đầu của `publish.yml` chỉ chạy đúng khi thiếu nó. `scripts/tests/publish-workflow.test.ts` chạy đúng script trong file.
- `npm stage publish thu-muc/goi.tgz` bị hiểu là repo GitHub (`EALLOWGIT`). Viết `./thu-muc/goi.tgz`.
- Tài liệu npm không nói `npm stage publish` trả gì khi phiên bản đó đang nằm ở khu chờ. Bản chờ và bản đã phát hành dùng chung số phiên bản, nên "cannot publish over" ở bước này cũng nghĩa là đang chờ. Workflow ghi riêng bản đang chờ (không phải gói của lần chạy đó); câu lạ thì đỏ, gói còn lại vẫn được thử. Gặp câu thật thì ghi vào đây.
- Muốn đưa lại cùng phiên bản lên khu chờ thì phải từ chối (`reject`) bản đang chờ trước.
- OIDC, nhãn provenance và mã của bản đang chờ đều chạy đúng ở lần phát hành thật `0.1.0`.
- Gói mới trên npm: `npm stage publish` lần đầu tạo bản giữ chỗ `0.0.0-stage`. Từ chối bản đang chờ duy nhất thì bản giữ chỗ cũng mất, và `npm trust` trả 404 (gặp ngày 2026-12-24; tài liệu npm không nói). Cách làm đúng: đưa lên một bản nháp `0.0.0-setup.0` với `--tag setup --provenance=false`, để nó chờ, cài trust, phát hành bản thật, rồi mới từ chối bản nháp.
- Bản vừa đưa lên có trạng thái `validating` rồi mới thành `staged`.
- `npm stage list` không cần 2FA; `npm trust list`, `approve` và `reject` thì cần, nên agent không chạy được.

## 4. Nguồn để đọc

| Cần biết                    | Ở đâu                                                  |
| --------------------------- | ------------------------------------------------------ |
| Luật của repo               | `AGENTS.md`                                            |
| Quyết định và lý do         | `docs/changelogs.html`                                 |
| Component, story, test gốc  | LH `src/components/Modern*`                            |
| Token, skin gốc             | LH `src/styles`, `src/themes`, `src/brands/nha-nho.ts` |
| Triết lý thiết kế Nhà Nhỏ   | LH `docs/design_philosophy.md`                         |
| Quy tắc vẽ icon             | LH `.agents/skills/icon-design/SKILL.md`               |
| Màu, chữ và ý đồ Ink & Mist | MG `src/styles`, `docs/design_philosophy.md`           |
