# Phát hành lên npm

Hai gói `@lcdkhoa/design-tokens` và `@lcdkhoa/ui` luôn cùng một số phiên bản và phát hành cùng nhau. Có hai cách, đi qua đúng các bước như nhau:

- **Dùng skill:** gõ `/publish X.Y.Z` trong Claude Code. Agent kiểm và theo dõi, bạn gắn tag và duyệt trên npm.
- **Tự làm:** chạy lần lượt các lệnh ở phần "Tự làm".

| Bước                                           | Dùng skill | Tự làm |
| ---------------------------------------------- | ---------- | ------ |
| 1. Kiểm trước khi phát hành                    | Agent      | Bạn    |
| 2. Đưa `release/publish` lên commit của `main` | Agent      | Bạn    |
| 3. Gắn tag `vX.Y.Z` trên `release/publish`     | **Bạn**    | Bạn    |
| 4. Theo dõi workflow `Publish`                 | Agent      | Bạn    |
| 5. Duyệt hai gói trên npm bằng 2FA             | **Bạn**    | Bạn    |
| 6. Kiểm bản trên npm                           | Agent      | Bạn    |

Workflow chỉ đưa gói lên **khu chờ** của npm. Trước bước 5, chưa có gì công khai.

## Điều kiện

- Số phiên bản mới và `CHANGELOG.md` đã nằm trên `main`. Chưa có thì cần một PR chạy `npx changeset version`, rồi `npm install --package-lock-only --ignore-scripts`.
- CI trên `main` xanh.
- Máy đã đăng nhập `gh` bằng tài khoản `lcdkhoa` (xem bằng `gh auth status`).
- npm có lệnh `npm stage` (thử `npm stage --help`), và `npm whoami` in ra tài khoản có quyền ghi vào hai gói. Chưa đăng nhập thì chạy `npm login`.

## Dùng skill

1. Gõ `/publish 0.1.1`.
2. Agent kiểm, đưa `release/publish` lên đúng commit, rồi gửi bạn lệnh gắn tag. Bạn chạy lệnh đó và báo lại.
3. Agent theo dõi workflow. Khi xong, agent gửi bạn hai lệnh `npm stage approve` kèm mã của từng gói. Bạn chạy và báo lại.
4. Agent kiểm bản trên npm và mở PR ghi lại lần phát hành.

Phiên bị ngắt giữa chừng thì gõ lại đúng lệnh cũ, agent làm tiếp từ bước đang dở. Nhánh đã đẩy mà chưa có tag thì agent giữ nguyên commit đó, không tự thêm commit mới của `main`.

## Tự làm

Các lệnh dưới đây dành cho **PowerShell**, chạy trong thư mục repo, cùng một cửa sổ. Tên gói phải để trong dấu nháy, vì PowerShell hiểu `@` theo nghĩa khác.

### Chuẩn bị

```powershell
$V = "0.1.1"
$env:GH_TOKEN = gh auth token --user lcdkhoa   # chỉ có tác dụng trong cửa sổ này
function Push-Release { git -c credential.helper= -c "credential.helper=!gh auth git-credential" push origin @args }
git fetch origin --tags
$SHA = git rev-parse origin/main
$SHA
```

`Push-Release` cần thiết khi Git trên máy đang nhớ một tài khoản GitHub khác: lúc đó `git push` thường sẽ báo 403.

### 1. Kiểm

```powershell
git show "${SHA}:packages/design-tokens/package.json" | Select-String '"version"'
git show "${SHA}:packages/ui/package.json" | Select-String '"version"'
git ls-tree --name-only $SHA .changeset/
git show "${SHA}:packages/ui/CHANGELOG.md" | Select-Object -First 20
npm view "@lcdkhoa/design-tokens@$V" version
npm view "@lcdkhoa/ui@$V" version
npm stage list "@lcdkhoa/design-tokens"
npm stage list "@lcdkhoa/ui"
gh run list --workflow CI --commit $SHA
```

Chỉ đi tiếp khi:

- hai gói đều đúng phiên bản sắp phát hành;
- `.changeset/` chỉ có `config.json`;
- changelog đọc ổn, vì đã lên npm thì không sửa được nữa;
- hai lệnh `npm view` báo lỗi `E404` (phiên bản chưa ai dùng), và không có bản nào đang chờ;
- CI là `success`.

### 2. Đưa `release/publish` lên commit đó

```powershell
Push-Release "${SHA}:refs/heads/release/publish"
```

Lệnh này chỉ dời nhánh tới trước, không tạo commit merge. Bị từ chối vì `non-fast-forward` thì dừng lại, đừng dùng `--force`: nhánh đang có thứ mà `main` không có.

### 3. Gắn tag

```powershell
git fetch origin
git tag "v$V" origin/release/publish
Push-Release "refs/tags/v$V"
```

GitHub có thể in `Cannot create ref due to creations being restricted` nhưng vẫn nhận tag. Kiểm lại, hai dòng phải cùng một mã commit:

```powershell
git ls-remote origin refs/heads/release/publish "refs/tags/v$V"
```

### 4. Chờ workflow và lấy mã của hai gói

Workflow chạy khoảng 2 đến 3 phút. Lệnh đầu không in ra số nào thì chờ vài giây rồi chạy lại.

```powershell
$RUN = gh run list --workflow publish.yml --branch "v$V" --limit 1 --json databaseId --jq ".[0].databaseId"; $RUN
gh run watch $RUN --exit-status
gh run view $RUN --log | Select-String '\+ @lcdkhoa/|Z (SKIP|WAITING|ERROR):'
```

Mỗi gói có một dòng `(staged with id …)`. Mã trong ngoặc là mã dùng ở bước sau. Thấy `WAITING` hoặc `ERROR` thì xem bảng "Khi có lỗi", dù workflow có thể vẫn xanh.

### 5. Phát hành

Có thể xem lại gói trước bằng `npm stage view <mã>`. Duyệt `design-tokens` trước, vì `ui` phụ thuộc vào nó:

```powershell
npm stage approve <mã của design-tokens>
npm stage approve <mã của ui>
```

npm sẽ hỏi 2FA ở mỗi lệnh. **Duyệt xong là công khai.** Không duyệt mã nào khác với hai mã ở bước 4. Cũng có thể duyệt trên npmjs.com.

### 6. Kiểm bản trên npm

```powershell
node .claude/skills/publish/verify.mjs $V (git rev-parse "v$V^{commit}")
Remove-Item Env:GH_TOKEN
```

Mọi dòng phải là `ok`. `WAIT` nghĩa là npm chưa cập nhật, chờ vài phút rồi chạy lại. Sau đó ghi lần phát hành vào `docs/agent-handbook/PROJECT_MEMORY.md` qua một PR.

## Khi có lỗi

| Thấy gì                                             | Làm gì                                                                                                                                                                  |
| --------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `git push` báo 403                                  | Git đang dùng tài khoản khác. Làm lại phần "Chuẩn bị", rồi dùng `Push-Release`.                                                                                         |
| Workflow đỏ vì mạng                                 | `gh run rerun $RUN --failed`                                                                                                                                            |
| Workflow đỏ vì tag không nằm trên `release/publish` | Commit đó có trên `main`: kiểm như bước 1, đưa `release/publish` lên nó rồi chạy lại workflow. Không có trên `main`: phát hành số mới.                                  |
| Một gói lên khu chờ, gói kia lỗi                    | Chưa duyệt gói nào. Chạy lại như trên. Gói đã chờ sẽ hiện `WAITING`: lấy mã của nó bằng `gh run view $RUN --attempt 1 --log`, và mã đó phải trùng với `npm stage list`. |
| Thấy một mã lạ đang chờ                             | Đừng duyệt. `npm stage reject <mã>`.                                                                                                                                    |
| Đã duyệt `design-tokens` nhưng `ui` lỗi             | Chạy lại workflow: gói đã công khai được bỏ qua.                                                                                                                        |
| Lỡ duyệt `ui` trước                                 | Duyệt `design-tokens` ngay. Trước đó `ui` bản mới chưa cài được.                                                                                                        |
| `git tag` báo tag đã có                             | `git rev-parse "v$V"` phải in đúng commit của `release/publish`; đúng thì chỉ cần đẩy tag.                                                                              |
| Phát hiện lỗi trong gói sau khi gắn tag             | Từ chối các bản đang chờ, sửa qua PR và phát hành số mới. Không dời tag cũ.                                                                                             |
| `verify.mjs` in `FAIL` ở workflow, tag hoặc commit  | Gói trên npm không phải do lần phát hành này tạo ra. Dừng lại và tìm nguyên nhân ngay.                                                                                  |

Chi tiết từng lỗi nằm trong `.claude/skills/publish/SKILL.md`.
