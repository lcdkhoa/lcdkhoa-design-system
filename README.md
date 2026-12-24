# lcdkhoa-design-system

Thư viện component React dùng chung cho các app trong hệ sinh thái lcdkhoa. Component đặt tên `Modern*`.

> **Trạng thái:** đã có gói `@lcdkhoa/design-tokens` (7 skin, biến CSS, preset Tailwind) và `@lcdkhoa/ui` (bộ icon, nút, ô nhập liệu, lớp phủ, bố cục trang, bảng và bộ lọc). Bản đầu tiên là `0.1.0`; danh sách component nằm trong [changelog của gói](packages/ui/CHANGELOG.md). Lệnh chạy nằm ở mục **Commands** của `CLAUDE.md`.

## Các gói

| Gói                      | Nội dung                                                            |
| ------------------------ | ------------------------------------------------------------------- |
| `@lcdkhoa/design-tokens` | Màu, font, hình khối và các skin dưới dạng biến CSS                 |
| `@lcdkhoa/ui`            | Component `Modern*` và bộ icon ([cách dùng](packages/ui/README.md)) |

Component viết bằng HTML gốc, Radix và CSS Modules, nên app dùng MUI, Tailwind hay CSS thường đều cài được.

## App sử dụng

| App                                  | Skin                                 |
| ------------------------------------ | ------------------------------------ |
| `littlehouse-project`                | "Nhà Nhỏ" và các skin khác, nền sáng |
| `mayguy_onethreefive_nextgen_nextjs` | "Ink & Mist", nền sáng và nền tối    |

## Giấy phép

[MIT](LICENSE). Ai cũng có thể dùng, sửa và phân phối lại.

## Tài liệu

- [Thiết kế](docs/superpowers/specs/2026-12-22-design-system-design.md)
- [Decision Log](docs/changelogs.html) (mở bằng trình duyệt)
- [Phát hành lên npm](docs/RELEASING.md): tự làm bằng dòng lệnh hoặc dùng skill `/publish`
- [`CLAUDE.md`](CLAUDE.md) / [`AGENTS.md`](AGENTS.md): luật làm việc cho agent
- [`docs/agent-handbook/`](docs/agent-handbook/): sổ tay giao việc, nhận việc và trạng thái dự án
