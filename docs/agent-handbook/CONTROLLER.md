# CONTROLLER.md — Cách phiên Claude giao việc code cho agent khác

Đọc file này **trước khi giao một task** cho OrcaRouter hoặc agy (Antigravity), và trước khi gọi
reviewer. Implementer đọc `ANTIGRAVITY.md`.

Claude không tự viết code sản phẩm trong repo này (D-05). Vai và phạm vi nằm ở mục **Roles** của
`CLAUDE.md`; file này là cơ chế thực hiện.

## 1. Chuẩn bị

- Tạo nhánh việc từ `main`, cây sạch, vì agy có thể ghi đè thay đổi chưa commit.
- Commit spec và plan đã được owner duyệt. Commit đó là `FIX_BASE`.
- Việc sửa trong LH hoặc MG theo sổ tay `CONTROLLER.md` của repo đó, không theo file này.

## 2. Chọn implementer

1. **OrcaRouter trước**, theo quy trình của lệnh `/orca-dev`. Nó chỉ nhận tin nhắn, không đọc repo và
   không chạy lệnh, nên gửi brief cùng **toàn bộ** nội dung file cần sửa, file nguồn cần chuyển từ LH và
   phần luật liên quan của `AGENTS.md`. Nó trả về diff; controller áp diff và tự chạy cổng.
2. **agy** khi OrcaRouter không gọi được. Công cụ nằm ở
   `~/.claude/plugins/cache/antigravity-for-claude-code/antigravity/<version>/bin/`:
   - `agy-doctor` phải báo `All checks passed`.
   - Gọi nền:
     `agy-delegate --dir <repo-root> --yolo --digest --timeout <theo cỡ task> -m "Gemini Helium (Medium)" - < brief.md`.
   - Model không còn trong `agy models` thì dùng `-m "Gemini Hydrogen (Medium)"`.
   - `--yolo` có thể bị auto mode chặn. Khi đó nhờ owner cho phép, không tìm đường vòng.
   - Hết quota (exit 10) hoặc không xong việc thì dừng và báo owner.

## 3. Nội dung brief

Brief trỏ tới file spec và plan thay vì chép lại, nêu tên nhánh, và dặn agy đọc `AGENTS.md`,
`docs/agent-handbook/ANTIGRAVITY.md` và `PROJECT_MEMORY.md` trước Task 0.

Với component chuyển từ LH, brief nêu đường dẫn `index.tsx`, story và test gốc, cùng bảng prop giữ, đổi
tên hoặc bỏ. Giá trị phải giữ nguyên (cỡ, màu, bo góc) thì viết test chốt trước khi giao.

`--yolo` tự duyệt mọi lệnh, nên brief luôn chép nguyên các giới hạn này:

- không đọc hoặc in `.env*`, token, `.npmrc` của người dùng;
- không `npm publish`, `npm login`, `changeset publish`;
- không merge, push, tag;
- không sửa file ngoài repo này; LH và MG chỉ để đọc;
- không chép code từ `360f-design-system`;
- chỉ định dạng file đã sửa.

Đây là lời dặn, không phải cơ chế chặn, nên controller soát lại ở mục 4. Không gửi khoá hay dữ liệu cá
nhân ra dịch vụ ngoài.

## 4. Kiểm kết quả

Digest của implementer không phải bằng chứng.

1. Với agy: `agy-trace --audit <conversationId>`. Tìm lệnh vi phạm giới hạn ở mục 3.
2. `git status` và `git diff FIX_BASE`: đúng phạm vi, không có file lạ.
3. Tự chạy lại các cổng trong plan. Component nào thiếu story thì trả lại, chưa tính là xong.
4. Mở Storybook và nhìn: `nha-nho` sáng, `ink-mist` sáng và tối, bề rộng điện thoại, chỉ dùng bàn phím.
   So cạnh nhau với component gốc trong LH. jsdom không đo được bố cục, nên test xanh chưa đủ.
5. Đọc file kiểu đã build: không lộ kiểu của Radix.
6. Có quyết định thì phải có entry trong Decision Log.

Có lỗi thì gửi output lỗi lại cho implementer (`--conversation <id>` với agy), kể cả lỗi nhỏ; controller
không sửa tay.

## 5. Review trước khi giao owner

Gọi một subagent Opus độc lập sau khi nhánh qua cổng, đưa `git diff main...HEAD`, spec và plan. Bốn góc nhìn:

- **Tech Lead**: API công khai, phụ thuộc, dung lượng, SSR, khớp Decision Log.
- **PM**: đúng phạm vi đã chốt, ảnh hưởng tới hai app, phiên bản SemVer đúng mức.
- **BA**: hành vi đúng spec và đúng component gốc, chữ vi và en.
- **QA**: bàn phím, trình đọc màn hình, sáng/tối, chữ dài, giá trị rỗng, lớp phủ lồng nhau.

Thiếu story, thiếu test bàn phím cho control mới, hoặc test vẫn xanh khi hành vi hỏng đều là finding. Coverage
do cổng 90% canh (D-27).

Mỗi finding có mức độ, `file:line` và kịch bản lỗi. Tối đa 3 vòng; từ vòng 2 chỉ review phần sửa. Hết
vòng 3 chưa sạch thì dừng và báo owner. Owner là người merge.
