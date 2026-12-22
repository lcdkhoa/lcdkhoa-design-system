# Bước 1: khung repo và gói token — Implementation Plan

> **For agentic workers:** làm từng task theo thứ tự, đánh dấu `- [ ]`. Vai và cách giao việc theo
> `docs/agent-handbook/CONTROLLER.md` (implementer: OrcaRouter, dự phòng agy). Implementer đọc
> `docs/agent-handbook/ANTIGRAVITY.md` trước Task 1.

**Goal:** Repo build được `@lcdkhoa/design-tokens` với 6 skin của LH giữ nguyên giá trị, thêm `ink-mist` sáng và tối, có Storybook và CI.

**Architecture:** Gói token là TypeScript thuần, không phụ thuộc React hay MUI. Skin là dữ liệu; một hàm đổi skin thành bộ biến CSS; bước build ghi các bộ đó ra file CSS. Giá trị hiện tại của LH đã chốt trong một fixture, nên lệch là test đỏ.

**Tech Stack:** Node 24, npm workspaces, TypeScript `^5.9.3`, tsup `^9.0.0`, Vitest `^5.1.2`, ESLint `^9`, Prettier `^3.10`, Storybook `^11` (`@storybook/react-vite`), Tailwind `^4.3` (chỉ để test), changesets `^3.2`, publint, `@arethetypeswrong/cli`.

**Spec:** `docs/superpowers/specs/2026-12-22-design-system-design.md` (mục 3, 4, 9, 10.1).

## Global Constraints

- Nhánh `feat/step-1-tokens`, tạo từ `main`.
- `@lcdkhoa/design-tokens` không có `dependencies` hay `peerDependencies`; phiên bản `0.0.0`; giấy phép MIT.
- Giữ tên `--lh-*` và `--font-display|body|mono`. Không phát biến `--mui-*` hay `--lh-lesson-*`.
- Id skin giữ nguyên: `nha-nho`, `hoc-vui`, `hop-mau`, `muc-tim`, `bang-xanh`, `tia-sang`; thêm `ink-mist`.
- Không sửa file nào trong LH hoặc MG.
- Comment trong code viết bằng tiếng Anh. Khi chuyển file, bỏ các mã `D-###` của LH vì trùng số với Decision Log của repo này.
- Không script `preinstall`, `install`, `postinstall`. Không phát hành gói.

## Review Focus

1. Id skin lạ hoặc `null` → dùng `nha-nho`, không ném lỗi (Task 3).
2. App không khai biến font của next/font → chữ vẫn đúng họ font, không rơi về font mặc định của trình duyệt (Task 7).
3. Bật nền tối với skin chỉ có nền sáng → vẫn sáng trọn vẹn, không nửa sáng nửa tối (Task 5, 7).
4. Skin lồng nhau → vùng trong không bị lọt biến của vùng ngoài, tức mọi skin và chế độ phát cùng một tập tên biến (Task 5).
5. `radiusScale: 0` là giá trị hợp lệ; trường `undefined` trong phần ghi đè thì bỏ qua (Task 2).

## Cấu trúc file

```
package.json, tsconfig.base.json, eslint.config.js, vitest.config.ts
.changeset/config.json
.github/workflows/ci.yml
.storybook/{main.ts, preview.tsx, fonts.css}
packages/design-tokens/
  package.json, tsconfig.json, tsup.config.ts, README.md, LICENSE
  scripts/build-css.ts          ghi dist/css/*.css
  src/index.ts                  chỉ re-export
  src/types.ts                  kiểu của skin
  src/oklch.ts                  toán màu
  src/shape.ts                  hình khối → biến CSS
  src/page-pattern.ts           hoa văn nền
  src/frame.ts                  số đo khung trang, spacing, layout, motion
  src/type-scale.ts             thang chữ
  src/css-vars.ts               skin → bộ biến CSS
  src/css-file.ts               skin → nội dung file CSS
  src/skins/{index,default-shape,<id>}.ts
  src/tailwind.css
  stories/*.stories.tsx
  tests/*.test.ts, tests/fixtures/littlehouse-css-vars.json (đã có)
```

---

### Task 1: Khung monorepo và toán màu

**Files:**

- Create: các file cấu hình ở gốc, `packages/design-tokens/{package.json,tsconfig.json,tsup.config.ts}`, `src/index.ts`, `src/oklch.ts`
- Nguồn: LH `src/styles/oklch.ts`, `src/styles/oklch.test.ts`
- Test: `packages/design-tokens/tests/oklch.test.ts`

**Interfaces — Produces:** `hexToRgb(hex): Rgb`, `rgbToHex(rgb): string`, `srgbToOklch(hex)`, `oklchToHex(L, C, h)`, `maxChroma(L, h)`, `contrast(a, b): number`, `blend(fg, bg, alpha): string`. Script gốc: `build`, `test`, `test:coverage`, `lint`, `typecheck`, `format:check`, `check` (chạy tuần tự typecheck, lint, format:check, test).

- [ ] **Step 1:** Tạo khung. Gốc: `private: true`, `type: module`, `engines.node >=24`, `workspaces: ["packages/*"]`. TypeScript `strict`, `noUncheckedIndexedAccess`, `module: ESNext`, `moduleResolution: bundler`. Vitest môi trường `node`, coverage ngưỡng 90 cho cả bốn chỉ số, đo `packages/*/src/**`.
- [ ] **Step 2:** Chuyển test `oklch.test.ts`, đổi import sang đường dẫn tương đối, thêm:

```ts
it("matches known WCAG ratios", () => {
  expect(contrast("#FFFFFF", "#000000")).toBeCloseTo(21, 1);
  expect(contrast("#FFFFFF", "#1E88E5")).toBeCloseTo(3.68, 2);
});
```

- [ ] **Step 3:** `npm install`, rồi `npm test`. Expected: FAIL vì chưa có `src/oklch.ts`.
- [ ] **Step 4:** Chuyển `oklch.ts` nguyên logic; `src/index.ts` export các hàm trên.
- [ ] **Step 5:** `npm run check && npm run build`. Expected: exit 0; `dist/index.js`, `dist/index.cjs`, `dist/index.d.ts` tồn tại.
- [ ] **Step 6:** Commit `chore: scaffold workspace with the design-tokens package`.

### Task 2: Kiểu dữ liệu, hình khối, hoa văn, khung trang

**Files:**

- Create: `src/{types,shape,page-pattern,frame,type-scale}.ts`, `src/skins/default-shape.ts`
- Nguồn: LH `src/brands/types.ts` (chỉ phần ramp, màu, hình khối), `src/styles/{shape,page-pattern,chrome,default-shape,brand.config}.ts`, thang chữ trong `src/styles/theme.ts:100-191`
- Test: `tests/{shape,page-pattern,frame,type-scale}.test.ts` (hai file đầu chuyển từ LH)

**Interfaces — Produces:**

```ts
type Scheme = "light" | "dark";
type SkinId = "nha-nho" | "hoc-vui" | "hop-mau" | "muc-tim" | "bang-xanh" | "tia-sang" | "ink-mist";
interface SkinRamps {
  primary;
  accent;
  premium;
  success;
  error;
  info: Ramp;
  neutral: NeutralRamp;
} // tên cũ: BrandRamps
interface SemanticColor {
  main;
  light;
  dark;
  contrastText: string;
  hover?: string;
  text?: string;
}
interface SemanticScheme {
  /* như LH */ focusRing?: string;
}
interface SkinDark {
  ramps: SkinRamps;
  semantic: SemanticScheme;
  shadowRgb: string;
}
interface Skin {
  id: SkinId;
  ramps;
  semantic;
  shadowRgbLight: string;
  fonts;
  shape;
  dark?: SkinDark;
}

function shapeCssVars(
  skin: Skin,
  patch?: ShapePatch | null,
  scheme?: Scheme,
): Record<string, string>;
function frameCssVars(): Record<string, string>;
const PAGE_PAD_STEPS: readonly { minWidth: number; value: string }[];
function typeCssVars(): Record<string, string>;
```

`shape.ts` và `page-pattern.ts` giữ mọi export của LH, trừ `--mui-shape-borderRadius` (bỏ khỏi cả hàm lẫn `SHAPE_VAR_NAMES`). `frame.ts` export thêm `CHROME`, `space`, `layout`, `motion` với giá trị của LH.

- [ ] **Step 1:** Viết và chuyển test. Test mới:

```ts
it("treats radiusScale 0 as a real value and skips undefined fields", () => {
  const v = shapeCssVars(sample, { radiusScale: 0, density: undefined });
  expect(v["--lh-radius-md"]).toBe("0px");
  expect(v["--lh-density"]).toBe(shapeCssVars(sample)["--lh-density"]);
});
it("never emits MUI variables", () => {
  expect(Object.keys(shapeCssVars(sample)).filter((k) => k.startsWith("--mui-"))).toEqual([]);
});
it("emits the page frame", () => {
  expect(frameCssVars()).toEqual({
    "--lh-rail-w": "248px",
    "--lh-rail-w-collapsed": "72px",
    "--lh-topbar-h": "64px",
    "--lh-control-h": "36px",
    "--lh-nav-row": "40px",
    "--lh-page-max": "1440px",
    "--lh-page-pad": "16px",
  });
  expect(PAGE_PAD_STEPS).toEqual([
    { minWidth: 900, value: "24px" },
    { minWidth: 1200, value: "32px" },
  ]);
});
it("emits four properties for each text role", () => {
  const v = typeCssVars();
  expect(Object.keys(v)).toHaveLength(48);
  expect(v["--lh-type-body1-size"]).toBe("1.0625rem");
  expect(v["--lh-type-button-weight"]).toBe("700");
  expect(v["--lh-type-caption3-tracking"]).toBe("0.06em");
  expect(v["--lh-type-h5-tracking"]).toBe("normal");
});
```

`sample` là một `Skin` tối giản dựng trong `tests/helpers/sample-skin.ts` từ màu của `nha-nho`.

- [ ] **Step 2:** `npm test`. Expected: FAIL vì thiếu module.
- [ ] **Step 3:** Viết code. Tên biến chữ: `--lh-type-<vai>-{size,weight,leading,tracking}` cho 12 vai `h5 h6 body1 body2 body3 subtitle1 subtitle2 button caption caption1 caption2 caption3`; không khai `letterSpacing` thì `normal`. h1 đến h4 đã có biến riêng trong `shapeCssVars`.
- [ ] **Step 4:** `npm run check`. Expected: exit 0.
- [ ] **Step 5:** Commit `feat(tokens): add skin types, shape, pattern and frame variables`.

### Task 3: Sáu skin của LH

**Files:**

- Create: `src/skins/{nha-nho,hoc-vui,hop-mau,muc-tim,bang-xanh,tia-sang,index}.ts`
- Nguồn: LH `src/brands/nha-nho.ts` (chỉ `ramps`, `semantic`, `shape`, `shadowRgbLight`, `fonts`), `src/themes/skins/*.ts`, `src/themes/skins/{skins,mono-stack}.test.ts`
- Test: `tests/skins.test.ts`

**Interfaces — Produces:** `SKINS: Partial<Record<SkinId, Skin>>` (Task 4 đổi thành `Record`), `SKIN_IDS: readonly SkinId[]`, `DEFAULT_SKIN_ID = "nha-nho"`, `isSkinId(value: unknown): value is SkinId`, `getSkin(id?: string | null): Skin`, `resolveScheme(skin: Skin, wanted?: Scheme | null): Scheme`.

- [ ] **Step 1:** Chuyển hai file test của LH vào `tests/skins.test.ts`, đọc file nguồn từ `src/skins/`. Thêm:

```ts
it.each([null, undefined, "", "khong-co", "constructor", "__proto__"])(
  "falls back for id %s",
  (id) => {
    expect(getSkin(id).id).toBe("nha-nho");
  },
);
it("keeps a light-only skin light", () => {
  expect(resolveScheme(getSkin("nha-nho"), "dark")).toBe("light");
});
```

- [ ] **Step 2:** `npm test`. Expected: FAIL vì thiếu skin.
- [ ] **Step 3:** Chuyển dữ liệu nguyên giá trị; thêm trường `id`. `isSkinId` dùng `Object.hasOwn`, không dùng `in`. Giữ comment tỉ lệ tương phản, vì test đối chiếu chúng.
- [ ] **Step 4:** `npm run check`. Expected: exit 0.
- [ ] **Step 5:** Commit `feat(tokens): move the six Little House skins`.

### Task 4: Skin `ink-mist`

**Files:** Create `src/skins/ink-mist.ts`; Modify `src/skins/index.ts`, `tests/skins.test.ts`.

**Interfaces — Produces:** `inkMist: Skin` có `dark`; `SKINS: Record<SkinId, Skin>`.

Giá trị đã tính và kiểm ngày 2026-12-22, chép nguyên. Thứ tự bậc 50 → 900.

Ramp sáng:

```
primary #F2F7FF #CEDFF5 #A8C7F0 #7FAFEE #5696E9 #317DDA #1565C0 #0D47A1 #023B78 #012755
accent  #F1F8FF #D2E5FB #AED4FD #89C1FE #62AFFD #379BF9 #1E88E5 #0766B3 #03477F #012A4E
premium #FDF6EB #F6E7D0 #F4D8AA #F3C87D #F1B749 #EAA800 #B9850D #8B6307 #5F4303 #372501
success #F1F9F7 #D0E3DE #ACCEC6 #83BBAF #59A798 #329282 #0F7B6C #056155 #03483F #01312A
error   #FFF4F2 #F6D4CE #F0B1A8 #EB8C7F #E26658 #CF4337 #B3261E #960A09 #740304 #520604
info    #F0F8FC #D2E3EA #AECEDD #87BAD1 #60A6C5 #3C92B3 #227C9D #06617E #03475D #012E3D
neutral 0 #FFFFFF | #FAFBFF #F0F4FF #DDE4F5 #C2CEE6 #8BA3C7 #5F7BA8 #3D5A8A #2C4570 #1A2C4D #0B1529 | 950 #060C18
```

Ramp tối (đảo chiều: 50 tối nhất, để mọi công thức dùng chung vẫn đúng):

```
primary #0A1B2F #172F4C #20456F #2A5C94 #3373BA #3D8CE3 #58A6FF #8BC0FE #B8D8FE #E4F0FF
accent  #0C1C2A #1D3448 #2C4D6A #3B6890 #4B84B7 #5CA2DF #79C0FF #9FD0FE #C1E1FE #E2F1FF
premium #211A00 #403502 #635204 #877108 #AD910D #D5B313 #FFD60A #FEDF65 #FCE79A #FAEFC6
success #101E1A #263A35 #3C5851 #53796F #6B9C8F #84C0B0 #A6E3D3 #B9E9DC #CDEEE5 #E1F3EE
error   #231716 #402E2D #614645 #84605F #A97C79 #D09895 #F2B8B5 #F7C8C5 #FAD9D7 #FCEAE8
info    #061E28 #153746 #205369 #2B718E #3790B5 #42B1DE #66D1FF #94DCFE #B9E8FF #DBF3FF
neutral 0 #161B22 | #0D1117 #21262D #30363D #484F58 #6E7681 #7D8590 #8B949E #B1BAC4 #C9D1D9 #E6EDF3 | 950 #FFFFFF
```

Màu ngữ nghĩa (`main / contrastText / hover / text`). `light` / `dark`: sáng — primary `#5E92F3` / `#0D47A1`,
secondary `#6AB7FF` / `#1565C0`, warning `#FFD54F` / `#5F4303`; các vai còn lại và toàn bộ nền tối chép từ MG
`src/styles/color.ts`. `warning.dark` của MG (`#B28704`) không dùng vì chỉ đạt khoảng 3:1 trên nền nhạt.

| Vai                        | Sáng                                          | Tối                                           |
| -------------------------- | --------------------------------------------- | --------------------------------------------- |
| primary                    | `#1565C0` / `#FFFFFF` / `#0D47A1` / `#0D47A1` | `#58A6FF` / `#0D1117` / `#8BC0FE` / `#58A6FF` |
| secondary                  | `#1E88E5` / `#0B1529` / `#62AFFD` / `#003C8F` | `#79C0FF` / `#0D1117` / `#9FD0FE` / `#79C0FF` |
| success                    | `#0F7B6C` / `#FFFFFF` / `#005B4F` / `#005B4F` | `#A6E3D3` / `#1C1B1F` / `#B9E9DC` / `#A6E3D3` |
| warning                    | `#EAA800` / `#000000` / `#FFD54F` / `#5F4303` | `#FFD60A` / `#1C1B1F` / `#FEDF65` / `#FFD60A` |
| error                      | `#B3261E` / `#FFFFFF` / `#7F0000` / `#7F0000` | `#F2B8B5` / `#1C1B1F` / `#F7C8C5` / `#F2B8B5` |
| info                       | `#227C9D` / `#FFFFFF` / `#004C6D` / `#004C6D` | `#66D1FF` / `#1C1B1F` / `#94DCFE` / `#66D1FF` |
| nền page/paper/body        | `#FAFBFF` / `#F0F4FF` / `#E8EEFF`             | `#0D1117` / `#161B22` / `#21262D`             |
| header / footer            | `rgba(250,251,255,0.80)` / `#E8EEFF`          | `rgba(13,17,23,0.80)` / `#161B22`             |
| chữ chính/phụ/tắt          | `#0B1529` / `#3D5A8A` / `#8BA3C7`             | `#E6EDF3` / `#8B949E` / `#6E7681`             |
| divider                    | `#DDE4F5`                                     | `#30363D`                                     |
| hover/selected/focus       | `rgba(21,101,192,α)`, α = 0.06/0.10/0.18      | `rgba(88,166,255,α)`, α = 0.08/0.14/0.24      |
| bảng: nền đầu/chữ đầu/dòng | `#E8EEFF` / `#0B1529` / `#F0F4FF`             | `#21262D` / `#E6EDF3` / `#161B22`             |
| focusRing                  | `#1E88E5`                                     | `#58A6FF`                                     |
| bóng (rgb)                 | `30,136,229`                                  | `0,0,0`                                       |

- Hoa văn: `none`.
- Hình khối: `DEFAULT_SHAPE` với `radius: { xs: 8, sm: 12, md: 12, lg: 20, xl: 28, pill: 9999 }`.
- Font: display `var(--font-playfair), 'Playfair Display', Georgia, 'Times New Roman', serif`; body `var(--font-montserrat), 'Montserrat', -apple-system, 'Segoe UI', system-ui, sans-serif`; mono `var(--font-jetbrains-mono), 'JetBrains Mono', ui-monospace, 'SFMono-Regular', Menlo, monospace`.

- [ ] **Step 1:** Mở rộng `tests/skins.test.ts`, chạy cho `ink-mist` cả sáng lẫn tối: đủ bậc ramp; `main/contrastText >= 4.5`; test "text on a tint" đo `text ?? dark` trên ramp 50 và 100 (6 skin cũ không có `text`, nên vẫn đo `dark`). Thêm: `resolveScheme(getSkin("ink-mist"), "dark")` là `"dark"`; `SKIN_IDS` có 7 phần tử, `nha-nho` đứng đầu; preset hình khối của `ink-mist` bằng `DEFAULT_SHAPE` với `radius` ở trên.
- [ ] **Step 2:** `npm test`. Expected: FAIL, thiếu `ink-mist`.
- [ ] **Step 3:** Viết skin.
- [ ] **Step 4:** `npm run check`. Expected: exit 0.
- [ ] **Step 5:** Commit `feat(tokens): add the Ink & Mist skin with a dark scheme`.

### Task 5: Skin thành biến CSS

**Files:** Create `src/css-vars.ts`; Test `tests/css-vars.test.ts`. Nguồn: LH `src/styles/semantic.ts`.

**Interfaces — Produces:**

```ts
function skinCssVars(
  skin: Skin,
  options?: { scheme?: Scheme | null; shapePatch?: ShapePatch | null },
): Record<string, string>;
const TONES: readonly ["primary", "accent", "success", "warning", "error", "info"]; // accent = semantic.secondary
```

Gồm: các biến của `semanticCssVars` ở LH trừ màu loại bài học, `shapeCssVars`, `typeCssVars`, ba biến font, và các biến mới:

| Biến                                                | Giá trị                                                                        |
| --------------------------------------------------- | ------------------------------------------------------------------------------ |
| `--lh-tone-<t>-fill` / `-on`                        | `main` / `contrastText`                                                        |
| `--lh-tone-<t>-fill-hover`                          | `hover ?? dark`                                                                |
| `--lh-tone-<t>-text`                                | `text ?? dark`                                                                 |
| `--lh-tone-<t>-soft`                                | `rgba(<main>,α)`: α = 0.14; 0.16 cho `accent`, `warning` và mọi tông ở nền tối |
| `--lh-state-hover` / `-selected` / `-focus`         | `semantic.action.*`                                                            |
| `--lh-table-header-bg` / `-header-text` / `-row-bg` | `semantic.table.*`                                                             |
| `--lh-focus-ring`                                   | `focusRing ?? primary.main`                                                    |
| `--lh-scrim`                                        | sáng `rgba(0,0,0,0.5)`, tối `rgba(0,0,0,0.7)`                                  |

Ở nền tối, bốn biến phủ dùng trắng thay đen: `--lh-overlay-faint` 0.02, `--lh-overlay-soft` 0.04, `--lh-track` 0.10, `--lh-hairline` 0.08.

- [ ] **Step 1:** Viết test:

```ts
import expected from "./fixtures/littlehouse-css-vars.json";
it.each(Object.keys(expected))("%s keeps every Little House value", (id) => {
  expect(skinCssVars(getSkin(id))).toMatchObject(expected[id as keyof typeof expected]);
});
it("emits the same variable names for every skin and scheme", () => {
  const base = Object.keys(skinCssVars(getSkin("nha-nho"))).sort();
  for (const id of SKIN_IDS)
    for (const scheme of ["light", "dark"] as const)
      expect(Object.keys(skinCssVars(getSkin(id), { scheme })).sort()).toEqual(base);
});
it("ignores dark on a light-only skin", () => {
  const s = getSkin("nha-nho");
  expect(skinCssVars(s, { scheme: "dark" })).toEqual(skinCssVars(s));
});
it("has no undefined, NaN, MUI or lesson variable", () => {
  for (const id of SKIN_IDS)
    for (const [k, v] of Object.entries(skinCssVars(getSkin(id), { scheme: "dark" }))) {
      expect(k).not.toMatch(/^--mui-|^--lh-lesson/);
      expect(v).toMatch(/\S/);
      expect(v).not.toMatch(/undefined|NaN/);
    }
});
it("switches Ink & Mist surfaces and overlays in dark", () => {
  const v = skinCssVars(getSkin("ink-mist"), { scheme: "dark" });
  expect(v["--lh-surface-card"]).toBe("#161B22");
  expect(v["--lh-tooltip-bg"]).toBe("#161B22");
  expect(v["--lh-hairline"]).toBe("rgba(255,255,255,0.08)");
});
```

- [ ] **Step 2:** `npm test`. Expected: FAIL, thiếu `skinCssVars`.
- [ ] **Step 3:** Viết `skinCssVars`. Fixture là chuẩn: không sửa fixture để test xanh.
- [ ] **Step 4:** `npm run check`. Expected: exit 0.
- [ ] **Step 5:** Commit `feat(tokens): project skins onto CSS variables`.

### Task 6: Ma trận tương phản

**Files:** Test `tests/contrast-matrix.test.ts`.

**Interfaces — Consumes:** `skinCssVars`, `contrast`, `blend`, `SKIN_IDS`, `TONES`.

Kiểm mọi skin, mọi chế độ skin có, trên ba nền `--lh-surface-card`, `-page`, `-raised`:

- `on` trên `fill` và `on` trên `fill-hover`: ≥ 4,5
- `text` trên nền, và `text` trên `soft` đã trộn với nền: ≥ 4,5
- chữ chính và chữ phụ trên nền: ≥ 4,5
- `--lh-focus-ring` trên nền thẻ: ≥ 3

- [ ] **Step 1:** Viết test với danh sách ngoại lệ có sẵn từ LH, đo ngày 2026-12-22:

```ts
// Values inherited from Little House. Changing them changes its look, so they need the owner's yes.
const KNOWN_LOW = {
  "nha-nho/light/warning/on-hover": 2.47,
  "hoc-vui/light/warning/on-hover": 2.15,
  "hop-mau/light/warning/on-hover": 2.3,
  "muc-tim/light/warning/on-hover": 2.47,
  "bang-xanh/light/warning/on-hover": 2.54,
  "tia-sang/light/warning/on-hover": 2.52,
  "tia-sang/light/primary/text-soft@raised": 4.42,
  "tia-sang/light/info/text-soft@raised": 4.42,
};
```

Test đòi tập cặp dưới ngưỡng **bằng đúng** `KNOWN_LOW` và mỗi giá trị khớp tới 2 chữ số. Nhờ vậy ngoại lệ thừa cũng làm test đỏ.

- [ ] **Step 2:** Chạy `npm test`. Expected: PASS. Nếu có cặp mới dưới ngưỡng thì dừng và báo, không thêm vào danh sách.
- [ ] **Step 3:** Chứng minh test đỏ được: tạm đổi `ink-mist` `warning.text` sáng thành `#EAA800`, chạy lại, thấy FAIL, hoàn tác.
- [ ] **Step 4:** Commit `test(tokens): gate contrast for the pairs components use`.

### Task 7: File CSS và preset Tailwind

**Files:** Create `src/css-file.ts`, `src/tailwind.css`, `scripts/build-css.ts`; Test `tests/{css-file,tailwind}.test.ts`.

**Interfaces — Produces:** `skinCss(skin: Skin): string`; `dist/css/<id>.css`, `dist/css/all.css`, `dist/tailwind.css`.

Mỗi file CSS gồm, theo thứ tự:

1. `:where(:root) { … }`: giá trị mặc định cho từng biến font mà skin nhắc tới (`--font-bricolage: 'Bricolage Grotesque'`), lấy từ họ font đứng ngay sau `var(...)` trong chuỗi font. Nhờ `:where`, biến do next/font khai luôn thắng.
2. `:where(:root)` với `frameCssVars()` và hai `@media` theo `PAGE_PAD_STEPS`.
3. `[data-lh-skin="<id>"] { color-scheme: light; … }`.
4. Nếu có `dark`: `[data-lh-skin="<id>"][data-lh-scheme="dark"] { color-scheme: dark; … }`.

`tailwind.css` là khối `@theme inline` ánh xạ sang biến `--lh-*`:

| Tailwind                                                                           | Trỏ tới                                   |
| ---------------------------------------------------------------------------------- | ----------------------------------------- |
| `--color-lh-page`, `-card`, `-raised`                                              | `--lh-surface-*`                          |
| `--color-lh-ink`, `-muted`, `-faint`, `-line`                                      | chữ chính, phụ, tắt, `--lh-border-subtle` |
| `--color-lh-<tone>`, `-<tone>-on`, `-<tone>-hover`, `-<tone>-soft`, `-<tone>-text` | `--lh-tone-*`                             |
| `--radius-lh-{xs,sm,md,lg,xl,pill}`                                                | `--lh-radius-*`                           |
| `--text-lh-{2xs,xs,sm,md,base,lg,xl}`                                              | `--lh-text-*`                             |
| `--font-lh-{display,body,mono}`                                                    | `--font-*`                                |

- [ ] **Step 1:** Viết test:

```ts
it("defines a fallback for every font variable a skin mentions", () => {
  for (const id of SKIN_IDS) {
    const css = skinCss(getSkin(id));
    for (const [, name] of css.matchAll(/var\((--font-[a-z0-9-]+)\)/g))
      expect(css, `${id} ${name}`).toMatch(new RegExp(`:where\\(:root\\)[^}]*${name}:\\s*'`));
  }
});
it("writes a dark block only for skins that have one", () => {
  expect(skinCss(getSkin("nha-nho"))).not.toContain("data-lh-scheme");
  expect(skinCss(getSkin("ink-mist"))).toContain(
    '[data-lh-skin="ink-mist"][data-lh-scheme="dark"]',
  );
});
it("generates Tailwind utilities that follow the skin", async () => {
  const theme = readFileSync(new URL("../src/tailwind.css", import.meta.url), "utf8");
  const css = (await compile(`${theme}\n@tailwind utilities;`)).build([
    "bg-lh-card",
    "rounded-lh-md",
    "text-lh-error-text",
  ]);
  expect(css).toContain("var(--lh-surface-card)");
  expect(css).toContain("var(--lh-radius-md)");
  expect(css).toContain("var(--lh-tone-error-text)");
});
it("points only at variables that exist", () => {
  const theme = readFileSync(new URL("../src/tailwind.css", import.meta.url), "utf8");
  const known = new Set(Object.keys(skinCssVars(getSkin("nha-nho"))));
  for (const [, name] of theme.matchAll(/var\((--[a-z0-9-]+)\)/g))
    expect(known, name).toContain(name);
});
```

`compile` import từ `tailwindcss`.

- [ ] **Step 2:** `npm test`. Expected: FAIL.
- [ ] **Step 3:** Viết code; `scripts/build-css.ts` chạy sau tsup trong `npm run build`.
- [ ] **Step 4:** `npm run check && npm run build`. Expected: exit 0; `dist/css` có 8 file.
- [ ] **Step 5:** Commit `feat(tokens): emit CSS files and a Tailwind preset`.

### Task 8: Đóng gói và cài thử

**Files:** Modify `packages/design-tokens/package.json`; Create `README.md` và `LICENSE` của gói, `.changeset/config.json`, `.changeset/first-tokens.md`, `scripts/smoke-pack.mjs`.

**Interfaces — Produces:** export `"."` (ESM, CJS, kiểu), `"./css/*.css"`, `"./tailwind.css"`, `"./package.json"`; `files: ["dist"]`; `sideEffects: ["*.css"]`; `publishConfig: { access: "public", provenance: true }`; script gốc `check:package` (publint, attw bỏ qua các entry CSS) và `smoke`.

- [ ] **Step 1:** Viết `scripts/smoke-pack.mjs`: `npm pack` gói, cài file `.tgz` vào một thư mục tạm của hệ điều hành với `--ignore-scripts`, rồi kiểm: `import` và `require` đều cho `getSkin("ink-mist").id === "ink-mist"`; `@lcdkhoa/design-tokens/css/ink-mist.css` phân giải được; gói không chứa `src/`, `tests/`, `.env*`; `dependencies` rỗng. Xoá thư mục tạm khi xong, kể cả khi lỗi.
- [ ] **Step 2:** `npm run smoke`. Expected: FAIL vì chưa khai `exports`.
- [ ] **Step 3:** Khai `package.json`, README (cài, bật skin bằng `data-lh-skin`, nền tối, Tailwind, tự nạp font), changeset `minor`.
- [ ] **Step 4:** `npm run build && npm run check:package && npm run smoke`. Expected: exit 0.
- [ ] **Step 5:** Commit `build(tokens): package exports, changesets and a pack smoke test`.

### Task 9: Storybook

**Files:** Create `.storybook/{main.ts,preview.tsx,fonts.css}`, `packages/design-tokens/stories/{Colors,Typography,Shape}.stories.tsx`. Thêm `react`, `react-dom` `^19` vào devDependencies ở gốc.

- [ ] **Step 1:** Cấu hình `@storybook/react-vite` với `addon-docs`, `addon-a11y` (`a11y.test: "error"`), tắt telemetry. Toolbar: skin (`SKIN_IDS`), chế độ sáng/tối, vi/en. Preview gắn `data-lh-skin`, `data-lh-scheme` và `lang` lên `<html>`, nạp `all.css` và nền trang `--lh-surface-page`.
- [ ] **Step 2:** `fonts.css` khai font cho Storybook từ các gói `@fontsource/*` (devDependency), không gọi mạng khi chạy.
- [ ] **Step 3:** Ba story, đọc mọi giá trị từ biến `--lh-*`: bảng màu theo tông (`fill`, `on`, `soft`, `text`), thang chữ với câu mẫu "Ngôi nhà nhỏ dưới tán cây, ầm ĩ tiếng ve", hình khối (bo góc, viền, bóng). Ô màu có cặp dưới ngưỡng ở Task 6 thì không đặt chữ lên trên.
- [ ] **Step 4:** `npm run build-storybook`. Expected: exit 0.
- [ ] **Step 5:** Commit `feat(storybook): token pages with skin and scheme switches`.
- [ ] **Step 6 (controller):** Mở Storybook, xem `nha-nho`, `ink-mist` sáng và tối ở 1440px và 390px; so màu với hai app thật; ghi kết quả vào ledger.

### Task 10: CI và tài liệu

**Files:** Create `.github/workflows/ci.yml`; Modify `CLAUDE.md` (sinh lại `AGENTS.md`), `README.md`, `docs/agent-handbook/{ANTIGRAVITY,PROJECT_MEMORY}.md`, `docs/changelogs.html`.

- [ ] **Step 1 (implementer):** Workflow chạy khi có pull request và khi push `main`: `permissions: contents: read`, Ubuntu, Node theo `.nvmrc`, `npm ci --ignore-scripts`, `npm run check`, `test:coverage`, `build`, `check:package`, `smoke`, `build-storybook`, `npm audit --audit-level=high`. Dùng cùng phiên bản action với LH `.github/workflows/ci.yml`. Không khai secret.
- [ ] **Step 2 (implementer):** Chạy đủ các lệnh trên ở máy. Expected: exit 0. Commit `ci: run the full gate on pull requests`.
- [ ] **Step 3 (controller):** Thêm mục Commands vào `CLAUDE.md`, bỏ dòng "documentation only", sinh lại `AGENTS.md`; điền cổng vào mục 5 của `ANTIGRAVITY.md`; cập nhật `PROJECT_MEMORY.md`; thêm entry Decision Log cho: tên biến `--lh-*`, vai `fill/on/hover/soft/text`, ramp tối đảo chiều. Commit `docs: record step 1`.

## Xong khi

- Mọi cổng ở Task 10 xanh trên máy, và trên CI khi đã có repo GitHub.
- 6 skin của LH khớp fixture tuyệt đối.
- Reviewer độc lập duyệt (tối đa 3 vòng), owner xem Storybook và merge.

## Chưa làm ở bước này

Component `ui`, icon, phát hành npm, và mọi thay đổi trong LH hoặc MG. Lỗi tương phản có sẵn của LH (nút vàng khi rê chuột ở 6 skin, hai cặp của `tia-sang`) chỉ được ghi nhận; sửa là đổi giao diện LH nên cần owner đồng ý.
