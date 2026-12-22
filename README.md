# lcdkhoa-design-system

Thư viện component React dùng chung cho các app trong hệ sinh thái lcdkhoa. Component đặt tên `Modern*`.

> **Trạng thái:** đã có gói `@lcdkhoa/design-tokens` (7 skin, biến CSS, preset Tailwind). Gói component `@lcdkhoa/ui` chưa bắt đầu, và chưa phát hành gì lên npm. Lệnh chạy nằm ở mục **Commands** của `CLAUDE.md`.

## Dự kiến

| Gói                      | Nội dung                                            |
| ------------------------ | --------------------------------------------------- |
| `@lcdkhoa/design-tokens` | Màu, font, hình khối và các skin dưới dạng biến CSS |
| `@lcdkhoa/ui`            | Component `Modern*` và bộ icon                      |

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
- [`CLAUDE.md`](CLAUDE.md) / [`AGENTS.md`](AGENTS.md): luật làm việc cho agent
- [`docs/agent-handbook/`](docs/agent-handbook/): sổ tay giao việc, nhận việc và trạng thái dự án
