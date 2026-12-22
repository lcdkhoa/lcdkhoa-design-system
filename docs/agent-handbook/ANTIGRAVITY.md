# ANTIGRAVITY.md — Sổ tay cho agent không phải Claude Code

Dành cho Antigravity (Gemini) hoặc agent khác nhận việc code trong repo này. File này **bổ sung** cho
`AGENTS.md`. Khi mâu thuẫn, thứ tự ưu tiên là:

1. Lệnh trực tiếp của owner trong cuộc trò chuyện hiện tại.
2. `AGENTS.md`: luật của repo.
3. Spec của việc đang làm: **cái gì**.
4. Plan của việc đang làm: **thứ tự và cách làm**.
5. File này và `PROJECT_MEMORY.md`.
6. Phán đoán của bạn, chỉ khi 1–5 không trả lời, và ghi lại thành `Ruling:` (mục 6).

## 1. Bắt đầu phiên

1. Chạy `git branch --show-current`, `git status --porcelain`, `git log --oneline -10`. Bạn phải đứng
   trên **nhánh việc** mà brief nêu, cây sạch.
2. Đọc toàn bộ `AGENTS.md` và `docs/agent-handbook/PROJECT_MEMORY.md`.
3. Đọc toàn bộ spec và plan mà brief trỏ tới.
4. Mở ledger (mục 4). Task đã có dòng `complete` thì không làm lại.
5. `grep` phần liên quan trong Decision Log `docs/changelogs.html`. Kiểm cả entry `reverses: true`.

## 2. Vai của bạn: implementer

| Vai         | Ai                                | Việc                                                          |
| ----------- | --------------------------------- | ------------------------------------------------------------- |
| Implementer | Bạn                               | Làm tuần tự theo plan, tự soát từng task, sửa lỗi sau review. |
| Controller  | Phiên Claude giao việc            | Viết spec, plan, brief; kiểm lại kết quả; xem Storybook.      |
| Reviewer    | Subagent Claude do controller gọi | Review cả nhánh sau khi qua cổng.                             |
| Owner       | Người dùng                        | Duyệt, merge, phát hành.                                      |

- Tự làm hết phần việc của mình, không sinh subagent.
- Bạn chạy không người trực và mọi lệnh được tự duyệt, nên mục 6 là hàng rào duy nhất.
- Controller đối chiếu báo cáo với trace và diff. Chỉ viết điều trace cho thấy.
- Trạng thái cuối cùng của bạn luôn là `READY FOR EXTERNAL AUDIT`.

## 3. Tự soát sau mỗi task, trước khi commit

Ghi rủi ro thấy được vào ledger, kể cả khi không sửa.

**API**

- [ ] Prop giữ tên và nghĩa như bản gốc trong LH, trừ những prop spec đã bỏ.
- [ ] File kiểu công khai không nhắc tới Radix.
- [ ] `ref`, `className`, `style`, `id`, `aria-*` và `data-*` tới đúng phần tử.
- [ ] Control form chạy được cả hai kiểu: app giữ giá trị (`value`) và để trình duyệt giữ (`defaultValue`).
- [ ] File có hook hoặc sự kiện có `"use client"`, và còn nguyên sau khi build.

**Giao diện**

- [ ] Không có mã màu, cỡ chữ, bo góc hay bóng viết cứng; tất cả đọc từ biến token.
- [ ] Đúng ở `nha-nho` sáng, `ink-mist` sáng và `ink-mist` tối.
- [ ] Chữ tiếng Việt có dấu không bị cắt; chữ dài không làm vỡ khung; dùng được ở bề rộng 390px.
- [ ] Tôn trọng `prefers-reduced-motion`.

**Truy cập**

- [ ] Dùng được chỉ bằng bàn phím, luôn thấy viền focus, đóng lớp phủ thì focus quay về chỗ cũ.
- [ ] Mỗi control có tên; lỗi và gợi ý được nối bằng `aria-describedby`.

**Đi theo cặp**

- [ ] Component: code, **story đủ biến thể và trạng thái (bắt buộc)**, dòng export; test hành vi nếu component có logic.
- [ ] Chữ hiển thị: `vi` và `en`.
- [ ] Thay đổi trong gói phát hành: một changeset.

## 4. Vòng lặp mỗi task

Ledger nằm ở `.superpowers/sdd/<tên-plan>/progress.md` (đã được gitignore), chỉ ghi thêm:

```
# SDD ledger — plan: <đường dẫn plan>
BASE: <hash>
Task 1: implemented <hash>
Task 1: check <lệnh> → <dòng output thật>
Task 1: self-QA — rủi ro: <…>
Task 1: complete
Ruling: <quyết định> — <vì sao> — <hậu quả nếu sai>
```

1. Đọc mục task trong plan và phần spec nó trỏ tới.
2. Viết test mà plan nêu, chạy và thấy nó đỏ. Không thêm test ngoài plan để tăng coverage; phần đó là việc
   riêng sau khi đủ component.
3. Viết code để test xanh. Với component, viết story trong cùng commit.
4. Tự soát theo mục 3.
5. `npx prettier --write <đúng các file đã sửa>`.
6. Kiểm lại nhánh, stage **danh sách file tường minh**, commit, rồi ghi ledger.

Sau khi mất ngữ cảnh hoặc đổi phiên, tin ledger và `git log` hơn trí nhớ.

## 5. Cổng cuối nhánh

Chạy `npm run build` trước, rồi `npm run check`, `npm run check:package`, `npm run smoke`, `npm run size`,
`npm run build-storybook`, `npm audit --audit-level=high`. Chép dòng output thật và exit code vào ledger. Cổng không chạy được thì ghi
`NOT RUN` và lý do.

## 6. Tự quyết hay dừng lại

**Tự quyết và ghi `Ruling:`** với mâu thuẫn nhỏ giữa plan và spec (spec thắng), chi tiết spec chưa
nêu, tên nội bộ, số dòng lệch.

**Dừng, ghi câu hỏi kèm khuyến nghị vào báo cáo** khi việc cần tới:

1. Merge, push, tag, rebase, xoá nhánh, `reset --hard`, `--force`.
2. Phát hành: `npm publish`, `npm login`, `changeset publish`.
3. `.env*`, token, khoá, `.npmrc` của người dùng: không đọc, không in, không sửa.
4. Sửa file trong LH hoặc MG. Hai repo đó chỉ để đọc, trừ khi brief giao việc ngay trong repo đó.
5. Thêm hoặc nâng dependency mà plan không nêu.
6. Thêm component, prop hoặc biến token công khai mà spec không nêu.
7. Câu hỏi mở trong spec, hoặc plan sai tới mức mọi hướng đều là đoán.

## 7. Commit và Decision Log

- Dùng danh tính git có sẵn, không thêm chữ ký agent.
- Message tiếng Anh theo dạng `feat(scope): …`, `fix(scope): …`, `docs: …`. Message nhiều dòng thì
  viết ra file rồi `git commit -F <file>`.
- Việc có quyết định thì thêm entry vào Decision Log trong cùng nhánh. Cách ghi và lệnh kiểm nằm ở
  mục **Decision Log** của `AGENTS.md`. Chỉ ghi điều đã kiểm trong phiên.

## 8. Báo cáo bàn giao

1. `git log --oneline main..HEAD`.
2. Bảng cổng với output thật.
3. Mọi `Ruling:`.
4. Story cần controller nhìn bằng mắt, và điểm khác so với bản gốc trong LH.
5. Rủi ro đã thấy mà không sửa, và câu hỏi cho owner.
6. Trạng thái: **READY FOR EXTERNAL AUDIT**.
