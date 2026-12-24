# Bước 5: bổ sung test và phát hành `0.1.0` — Implementation Plan

> **For agentic workers:** làm lần lượt từng task, mỗi task một commit. Đọc `AGENTS.md` và `docs/agent-handbook/ANTIGRAVITY.md` trước.

**Trạng thái:** owner đã duyệt ngày 2026-12-23 (D-27).

**Goal:** bộ component có đủ test ở mức spec mục 9 yêu cầu, và owner phát hành được `@lcdkhoa/design-tokens` và `@lcdkhoa/ui` bản `0.1.0` lên npm từ nhánh `release/publish`.

**Architecture:** Playwright mở Storybook đã build và chạy ba bộ test trên trình duyệt thật: axe cho mọi story, bàn phím cho mọi control, so ảnh cho mỗi component. Vitest đo coverage. Tag `v*` trên `release/publish` chạy workflow đưa hai gói lên npm ở trạng thái chờ duyệt; owner duyệt bằng 2FA thì gói mới công khai.

**Tech Stack:** thêm ba devDependency, không gói nào vào `dist`: `@playwright/test` 1.66.1, `@axe-core/playwright` 4.14.1, `@vitest/coverage-v8` 5.1.2 (cùng bản với vitest). Workflow phát hành cài thêm `npm` 12.2.3.

**Spec:** `docs/superpowers/specs/2026-12-22-design-system-design.md` mục 9, 10, 11.

**Cách làm:** implementer theo CLAUDE.md (OrcaRouter, không được thì agy); controller chạy cổng và kiểm; một reviewer Opus độc lập cho mỗi PR, tối đa 3 vòng.

## Chia hai PR

- **PR 5a, test (Task 1–4).** Nhánh `feat/step-5a-tests`, sau khi PR sửa popover trong dialog đã merge.
- **PR 5b, phát hành (Task 5–6).** Nhánh `feat/step-5b-release`, sau 5a. Sau đó là các bước của owner ở cuối plan.

## Số đo làm nền (ngày 2026-12-23, `ac51888`)

- 377 test. Coverage: dòng 92,2%, câu lệnh 89,8%, hàm 93,3%, nhánh 87,0%.
- 188 story. Quét axe cả 188 ở `nha-nho` sáng, `ink-mist` sáng và tối (564 lượt) mất 45 giây với 8 tab song song. Chỉ có ba nhóm lỗi, đều ở story hoặc khung Storybook, không ở component:
  - 8 story trang có hai `<main>`, vì decorator trong `.storybook/preview.tsx` bọc thêm một `<main>`;
  - `ModernImportButton` story `CustomTriggerAndDisabledOption`: `aria-label` không chứa chữ đang hiện trên nút;
  - chữ `tone="disabled"` trong story `ModernText` `TonesAndWrap`: 2,19:1. Đó là chủ ý của tone này, WCAG miễn cho nội dung bị khoá.
- Đo ngay lúc đổi skin thì màu đang chuyển dở và báo lỗi tương phản giả: phải tắt transition và animation trước khi đo.
- `changeset version` chạy thử trên bản clone: cả hai gói lên `0.1.0`, phụ thuộc của `ui` tự thành `^0.1.0`.

## Owner đã quyết

Owner đồng ý cả bốn điểm (D-27).

1. **Hai gói dùng chung một số phiên bản, một tag `vX.Y.Z`** (ví dụ `v0.1.0`). Đề xuất: có. `ui` gần như luôn đổi cùng `design-tokens`, và một tag thì không nhầm gói. Đổi lại, thỉnh thoảng một gói lên số dù không có gì mới.
2. **Phát hành hai bước:** CI chỉ đưa gói lên khu chờ (`npm stage publish`), bạn xem rồi duyệt bằng 2FA. Đề xuất: có. Workflow có bị chiếm thì cũng không tự phát hành được. Đổi lại, mỗi lần phát hành bạn phải vào npm bấm duyệt.
3. **So ảnh một story đại diện cho mỗi component** cùng hai trang mẫu, ở ba kiểu giao diện, khoảng 140 ảnh. Đề xuất: có. Chụp cả 188 story thì hơn 560 ảnh nằm trong repo công khai, và mỗi lần đổi token phải cập nhật hết.
4. **Coverage từ 90% cho cả bốn chỉ số**, thấp hơn thì CI đỏ. Spec đã ghi 90%; chỉ còn câu lệnh và nhánh thiếu một ít.

## Global Constraints

- Không gói nào mới vào `dependencies` hay `peerDependencies` của `packages/*`. Không đổi API công khai.
- Test tìm phần tử theo role và tên như người dùng, không theo class `lcd-*`.
- Không viết test chỉ để tăng con số: mỗi test mới nêu một hành vi người dùng hoặc app nhìn thấy. Nhánh phòng vệ không tới được thì xoá nhánh đó, hoặc để nguyên và ghi vào Ruling.
- Test lộ ra lỗi component: sửa component trong commit riêng `fix(ui): …`, kèm test. Lỗi cần đổi API hoặc giao diện thì dừng và báo.
- Ảnh mẫu chỉ sinh trong image `mcr.microsoft.com/playwright:v1.66.1-noble`, ở máy và ở CI. Không commit ảnh sinh trên Windows.
- Thêm bộ test trình duyệt không được làm CI chậm thêm quá 5 phút: chạy ở job riêng, song song với job `verify`.
- Workflow phát hành: action của bên thứ ba ghim theo commit SHA; không dùng cache; không có token npm trong secret.
- Agent không gắn tag, không merge vào `release/publish`, không chạy `npm login`, `npm publish` hay `npm stage publish` (trừ `--dry-run`).

## Review Focus

- **Tag gắn nhầm chỗ:** tag nằm trên commit của `main` chưa merge vào `release/publish`, hoặc tag `v0.2.0` khi gói đang là `0.1.0`: workflow dừng trước khi build và nói rõ lý do.
- **Phát hành dở dang:** `design-tokens` lên khu chờ xong thì `ui` lỗi; chạy lại workflow phải làm tiếp được `ui`, không kẹt ở gói đã lên.
- **Test ảnh chập chờn:** chạy hai lần liền trên cùng commit không khác ảnh nào; story có ngày giờ hiện tại, animation hoặc font tải chậm không làm đỏ.
- **Story mới bị bỏ sót:** thêm component mà không khai story đại diện thì test đỏ và nêu tên component.
- **Gói thiếu file:** gói tải từ khu chờ có đủ `dist`, `README.md`, `LICENSE`, `CHANGELOG.md`, và `ui` có `THIRD_PARTY_NOTICES.md`.

---

## PR 5a — test

### Task 1: axe cho mọi story

**Files:**

- Create: `playwright.config.ts`, `tests/browser/stories.ts`, `tests/browser/a11y.spec.ts`
- Modify: `package.json` (script `test:browser`), `.storybook/preview.tsx`, story của `ModernImportButton` và `ModernText`, `.github/workflows/ci.yml`, `.gitignore` (`test-results`, `playwright-report`), `eslint.config.js` và tsconfig nếu cần để kiểm kiểu `tests/browser`

**Interfaces:**

- Produces, trong `tests/browser/stories.ts`:
  - `type Theme = { skin: string; scheme: "light" | "dark" }` và `THEMES: Theme[]` gồm `nha-nho/light`, `ink-mist/light`, `ink-mist/dark`;
  - `listStories(): { id: string; title: string; name: string; tags: string[] }[]` đọc `storybook-static/index.json`;
  - `openStory(page: Page, id: string, options?: { theme?: Theme; locale?: "vi" | "en" }): Promise<void>` mở `iframe.html`, chờ story dựng xong và `document.fonts.ready`, tắt transition và animation, và tắt lượt axe tự chạy của `addon-a11y` để hai lượt không giẫm nhau.
- `npm run test:browser` chạy Playwright trên `storybook-static` đã build, tự mở máy chủ tĩnh. Chỉ Chromium.

- [ ] **Step 1: Viết `a11y.spec.ts`.** Với mỗi `THEMES` và mỗi story: `openStory`, chạy axe, mong đợi `violations` rỗng. Tắt ba luật dành cho cả trang: `region`, `page-has-heading-one`, `landmark-one-main`. Ngoại lệ khai ngay trong story bằng `parameters.a11y`, kèm lý do, không khai trong file test.
- [ ] **Step 2: Chạy và thấy đỏ** đúng ba nhóm lỗi ở phần số đo.
- [ ] **Step 3: Sửa ba nhóm lỗi.** Decorator bọc bằng `<div>` thay cho `<main>`. Story `CustomTriggerAndDisabledOption` đặt nhãn chứa chữ đang hiện. Story `TonesAndWrap` tắt luật `color-contrast` chỉ cho phần tử `tone="disabled"`, kèm lý do.
- [ ] **Step 4: Chạy lại:** 0 lỗi, 0 story bị bỏ qua.
- [ ] **Step 5: Thêm job `browser` vào `ci.yml`,** chạy trong container `mcr.microsoft.com/playwright:v1.66.1-noble`: `npm ci --ignore-scripts`, build, `build-storybook`, `test:browser`. Lỗi thì tải `playwright-report` lên làm artifact.
- [ ] **Step 6: Commit** `test(ui): axe on every story in three themes`

### Task 2: bàn phím cho mọi control

**Files:**

- Create: `tests/browser/keyboard.spec.ts`

**Interfaces:**

- Consumes: `openStory` của Task 1. Chỉ dùng story có sẵn; thiếu trạng thái cần kiểm thì thêm story.

- [ ] **Step 1: Viết một nhóm test cho mỗi dòng dưới đây,** chỉ dùng `page.keyboard` sau khi story mở. Đọc focus sau khi nó dời xong (`expect(locator).toBeFocused()`), không đọc ngay sau khi bấm phím.

| Control                                                                  | Phải đúng                                                                                 |
| ------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------- |
| Button, IconButton, CopyButton, ShareButton, ImportButton, Chip bấm được | Tab tới được, Enter và Space chạy một lần, nút bị khoá không chạy                         |
| TextField, SearchBar, Field                                              | Tab vào ô; Escape ở SearchBar xoá chữ, trong dialog thì không đóng dialog                 |
| Checkbox, Toggle                                                         | Space đổi trạng thái                                                                      |
| Radio, RadioGroup                                                        | một điểm dừng Tab, mũi tên đổi lựa chọn                                                   |
| Dropzone                                                                 | Enter và Space mở hộp chọn tệp                                                            |
| Select                                                                   | Enter, Space, mũi tên mở; mũi tên và gõ chữ để tìm; Enter chọn; Escape đóng; focus về nút |
| DateTimePicker                                                           | mũi tên đi từng ngày, PageUp và PageDown đổi tháng, Enter chọn, Escape đóng, focus về ô   |
| Menu                                                                     | mũi tên, Home, End, Enter chọn, Escape đóng, focus về nút                                 |
| Popover, HelpTooltip                                                     | mở bằng phím, Escape đóng, focus về nút; tooltip hiện khi focus                           |
| Dialog, FormDrawer                                                       | Tab và Shift+Tab đi vòng bên trong, Escape đóng, focus về nút mở                          |
| Snackbar                                                                 | tới được nút đóng bằng phím                                                               |
| Tabs                                                                     | một điểm dừng Tab, mũi tên chỉ dời focus, Enter và Space mới chọn                         |
| Pagination                                                               | sau khi sang trang cuối, focus vẫn trong thanh phân trang                                 |
| Table                                                                    | hàng bấm được nhận focus, Enter chạy một lần; nút trong hàng không kích hoạt hàng         |
| Filter                                                                   | focus vào khung khi mở, Tab không ra ngoài, Áp dụng và Escape đưa focus về nút            |

- [ ] **Step 2: Thêm một test chung:** ở mọi story đại diện (Task 3), mỗi điểm dừng Tab có dấu focus nhìn thấy được, tức `outline` hoặc `box-shadow` khác lúc chưa focus trên chính nó hoặc khung bao.
- [ ] **Step 3: Chạy `npm run test:browser`,** mong đợi mọi test đạt; lỗi thật của component thì theo Global Constraints.
- [ ] **Step 4: Commit** `test(ui): keyboard use of every control`

### Task 3: so ảnh

**Files:**

- Create: `tests/browser/visual.spec.ts`, `tests/browser/visual.spec.ts-snapshots/`, `scripts/visual-update.mjs`
- Modify: một story trong mỗi file `*.stories.tsx` (thêm `tags: ["visual"]`), `package.json` (script `visual:update`), `.gitattributes` (`*.png binary`), `docs/agent-handbook/PROJECT_MEMORY.md`

**Interfaces:**

- Consumes: `listStories`, `openStory`, `THEMES`.
- `npm run visual:update` chạy image Docker ở Global Constraints rồi sinh lại ảnh. Docker không chạy thì báo lỗi rõ và thoát khác 0. Cài phụ thuộc trong container ở volume riêng, không ghi đè `node_modules` của máy.

- [ ] **Step 1: Viết test đầu tiên trong `visual.spec.ts`:** mỗi thư mục `packages/ui/src/components/Modern*` có đúng một story mang tag `visual`; thiếu hoặc thừa thì đỏ và nêu tên. Hai story `Patterns` cũng mang tag.
- [ ] **Step 2: Chọn story đại diện** cho từng component: story nào cho thấy nhiều biến thể nhất. Component có lớp nổi thì `openStory` xong bấm nút mở rồi mới chụp; khai việc này trong một bảng nhỏ ở `visual.spec.ts`.
- [ ] **Step 3: Chụp** mỗi story ở ba `THEMES`, rộng 1000px; hai trang mẫu chụp thêm ở 390px. So bằng `toHaveScreenshot` với `maxDiffPixels: 0`, `threshold: 0.02` (sửa khi làm: ngưỡng `0.001` ban đầu để lọt việc đổi màu chính của skin). Mọi story dùng `page.clock.setFixedTime` với 2026-06-15 09:00.
- [ ] **Step 4: Sinh ảnh trong Docker, chạy lại hai lần:** cả hai lần đạt, tổng dung lượng ảnh dưới 6 MB.
- [ ] **Step 5: Thử làm hỏng:** đổi tạm một token màu, test phải đỏ, rồi hoàn nguyên. Ghi kết quả vào ledger.
- [ ] **Step 6: Ghi cách cập nhật ảnh** vào `PROJECT_MEMORY.md`. Commit `test(ui): screenshots of every component`

### Task 4: coverage 90%

**Files:**

- Modify: `vitest.config.ts`, `package.json` (script `test:coverage`; `check` dùng nó thay `test`), test có sẵn trong `packages/*/tests`

- [ ] **Step 1: Bật coverage v8** cho `packages/*/src/**/*.{ts,tsx}`, trừ `*.stories.tsx`, ngưỡng 90 cho `lines`, `statements`, `functions`, `branches`. Chạy: đỏ ở `statements` và `branches`.
- [ ] **Step 2: Bổ sung test hành vi** ở nơi thiếu nhiều nhất và có logic: `ModernFilter/dateGroupValue.ts` (nhánh 56%; giá trị hỏng, một đầu trống, ngày không có thật), `ModernFilter/filterValues.ts`, `ModernDateTimePicker/YearGrid.tsx`, `navigation.ts`, `RangeEndpoints.tsx`, `PickerPopover.tsx`, `ModernDropzone`, `ModernSnackbar`, `ModernTable`, `design-tokens/src/css-file.ts`.
- [ ] **Step 3: Chạy `npm run check`:** đạt cả bốn ngưỡng.
- [ ] **Step 4: Cập nhật `CLAUDE.md`** (lệnh, cổng CI, mục "tests stay light for now" đã hết hiệu lực), sinh lại `AGENTS.md`. Phần này controller viết. Commit `test: 90% coverage gate`

---

## PR 5b — phát hành

### Task 5: workflow phát hành

**Files:**

- Create: `.github/workflows/publish.yml`, `scripts/check-release.mjs`, `scripts/tests/check-release.test.ts` (thêm project vào `vitest.config.ts`)
- Modify: `.changeset/config.json` (`"fixed": [["@lcdkhoa/design-tokens", "@lcdkhoa/ui"]]`)

**Interfaces:**

- Produces: `checkRelease({ tag, versions, isOnReleaseBranch }: { tag: string; versions: Record<string, string>; isOnReleaseBranch: boolean }): string[]` trả danh sách lỗi, rỗng là đạt. Phần chạy lệnh đọc `GITHUB_REF_NAME`, hai `package.json`, và `git merge-base --is-ancestor <commit của tag> origin/release/publish`.

- [ ] **Step 1: Viết test cho `checkRelease`:**

```ts
const versions = { "@lcdkhoa/design-tokens": "0.1.0", "@lcdkhoa/ui": "0.1.0" };
expect(checkRelease({ tag: "v0.1.0", versions, isOnReleaseBranch: true })).toEqual([]);
expect(checkRelease({ tag: "v0.1.0", versions, isOnReleaseBranch: false })).toHaveLength(1);
expect(checkRelease({ tag: "v0.2.0", versions, isOnReleaseBranch: true })).toHaveLength(2);
expect(checkRelease({ tag: "0.1.0", versions, isOnReleaseBranch: true })).toHaveLength(1);
```

- [ ] **Step 2: Chạy, thấy đỏ; viết `check-release.mjs`; chạy lại, thấy xanh.** Mỗi lỗi là một câu nêu giá trị đang có và giá trị cần có.
- [ ] **Step 3: Viết `publish.yml`,** kích hoạt bởi `push` tag `v*`, `permissions: contents: read` ở mức workflow, hai job:
  - `build`: checkout với `fetch-depth: 0`, chạy `check-release.mjs` trước tiên, rồi `npm ci --ignore-scripts`, `npm run check`, build, `check:package`, `smoke`, `size`; `npm pack` hai gói; kiểm danh sách file ở Review Focus; tải hai file `.tgz` lên artifact.
  - `stage`: cần `build`, có `id-token: write`, **không checkout và không `npm ci`**, để không mã của bên thứ ba nào chạy cạnh quyền phát hành. Cài đúng `npm@12.2.3`, tải artifact, rồi `npm stage publish <file.tgz>` cho `design-tokens` trước, `ui` sau. Gói nào đã có đúng phiên bản trên npm thì bỏ qua và ghi ra log.
- [ ] **Step 4: Xử lý chạy lại khi một gói đang ở khu chờ.** Tài liệu npm không nói `npm stage publish` trả gì khi phiên bản đó đang chờ. Bước này không được nuốt mọi lỗi: chỉ bỏ qua khi thông báo nói rõ phiên bản đã có; còn lại thì đỏ. Ghi vào Ruling đoạn nào chưa kiểm được trước lần phát hành thật.
- [ ] **Step 5: Kiểm ở máy:** `npm stage publish <file.tgz> --dry-run --provenance=false` cho hai gói thoát 0; chạy `check-release.mjs` với tag sai thoát khác 0.
- [ ] **Step 6: Commit** `ci: stage packages for npm from release/publish`

### Task 6: chuẩn bị `0.1.0`

**Files:**

- Modify: `packages/*/package.json`, `packages/*/CHANGELOG.md` (do changesets sinh), `package-lock.json`, `README.md`, `packages/*/README.md`, `CLAUDE.md` (mục Releases), `docs/agent-handbook/PROJECT_MEMORY.md`

- [ ] **Step 1: Chạy `npx changeset version`** rồi `npm install --package-lock-only --ignore-scripts`: hai gói `0.1.0`, `ui` phụ thuộc `^0.1.0`, `.changeset/` chỉ còn `config.json`.
- [ ] **Step 2: Đọc hai `CHANGELOG.md` như một app sắp cài.** Các ghi chú dài về dung lượng giữa các bước không có nghĩa với bản đầu: rút gọn thành danh sách component và token. Đây là lần duy nhất sửa tay changelog, vì chưa bản nào được phát hành.
- [ ] **Step 3: Bỏ câu "chưa phát hành"** trong các README; phần cài đặt đúng với gói thật.
- [ ] **Step 4: Chạy mọi cổng.** Commit `chore: release 0.1.0`

---

## Các bước của owner, sau khi 5b vào `main`

Controller đưa lệnh cụ thể khi tới lúc. Thứ tự này theo tài liệu npm đọc ngày 2026-12-23.

1. **Khoá nhánh và tag trên GitHub:** ruleset cho `release/publish` (cấm force push và xoá) và cho tag `v*` (chỉ owner tạo). Nhánh hiện chưa được bảo vệ.
2. **Tạo chỗ cho hai gói trên npm.** Trusted publisher cài trong trang settings của gói, nên gói phải có trước. Đăng nhập npm trên máy, chạy `npm stage publish` cho từng gói với `--provenance=false`; npm tạo bản giữ chỗ `0.0.0-stage`, công khai nhưng rỗng. Sau đó từ chối bản đang chờ.
   **Sửa ngày 2026-12-24:** từ chối bản đang chờ duy nhất làm mất luôn bản giữ chỗ, nên bước 3 báo 404. Cách đã dùng: xem mục "Phát hành" trong `docs/agent-handbook/PROJECT_MEMORY.md`.
3. **Cài trusted publisher cho từng gói:** repo `lcdkhoa/lcdkhoa-design-system`, workflow `publish.yml`, chỉ cho `npm stage publish`. Cấu hình **hết hạn sau 2 ngày** nếu chưa phát hành lần nào, nên làm ngay trước bước 4.
4. **Merge `main` vào `release/publish`, gắn tag `v0.1.0`** trên commit đó, push tag.
5. **Duyệt trên npm bằng 2FA:** `design-tokens` trước, `ui` sau, vì `ui` phụ thuộc `design-tokens`.
6. **Đặt "Require two-factor authentication and disallow tokens"** cho cả hai gói.

Controller kiểm lại sau cùng: cài hai gói từ npm vào app Next.js mới, build được, có nhãn provenance.

## Chưa làm ở bước này

- Test trên Firefox, Safari, điện thoại thật và trình đọc màn hình. Kiểm tay khi đưa vào LH.
- Nhóm nút chọn một, vòng xoay và thanh tiến độ mà LH còn cần: bàn khi lập plan bước 6.
- Trang Storybook công khai.
