# AGENTS.md

This file provides guidance to Codex, Antigravity and other coding agents when working with code in this repository.

Shared React component library of the lcdkhoa ecosystem. Consumers: `littlehouse-project` (LH, "Nhà Nhỏ" look, light only) and `mayguy_onethreefive_nextgen_nextjs` (MG, "Ink & Mist" look, light and dark). Components are named `Modern*`.

> **Status:** `packages/design-tokens` (skins, CSS variables, Tailwind preset) and `packages/ui` (provider, icons, buttons, display components, avatar, spinner, progress bar, accordion, tooltip, help tooltip, form controls, toggle group, slider, select, date picker, menu, import button, popover, toast, loading overlay, dialog, form drawer, drawer, text, skeleton, panels and cards, page layout, lazy boundary, and data components: tabs, pagination, table, filter) exist. Both are on npm since `0.1.0` (2026-12-24); avatar, spinner, progress bar, accordion, tooltip, toggle group, slider and drawer come with `0.2.0`, not released yet. The design is in `docs/superpowers/specs/2026-12-22-design-system-design.md`. When code makes this file wrong, correct it in the same change.

## Commands

```bash
npm ci --ignore-scripts   # install; no workspace package has an install script
npm run check             # typecheck, lint, format:check, tests with the 90% coverage gate
npm run build             # dist/ of every package, including dist/css
npm run check:package     # publint + attw (needs build)
npm run smoke             # installs the packed tarballs in temp apps, one of them Next.js (needs build)
npm run size              # gzip size of each component against packages/ui/size-budget.json (needs build)
npm run storybook         # port 6006 (needs build: it loads dist/css/all.css)
npm run build-storybook   # needs build
npm run test:browser      # axe on every story, keyboard and visible focus per component (needs build-storybook)
npm run visual:check      # compares screenshots in Docker; visual:update writes new ones
npx vitest run packages/design-tokens/tests/skins.test.ts   # one test file
```

CI runs every gate above (all but the Storybook dev server) on every pull request and on push to `main`. Its `browser` job runs the browser tests in the Playwright image in two shards, screenshots included; on Windows and macOS `test:browser` skips the screenshots.

## Tokens

- A skin is data in `packages/design-tokens/src/skins/<id>.ts`. `skinCssVars()` turns it into `--lh-*` variables and the build writes `dist/css/<id>.css`. Every skin and scheme emits the same variable names, so nested skins never leak.
- Apps switch with `data-lh-skin` and `data-lh-scheme` on the same element. A skin without `dark` stays light.
- Colour roles per tone (`--lh-tone-<tone>-*`): `fill` background, `on` text on it, `fill-hover`, `soft` tint, `text` coloured text on a surface or on `soft`. Never use `fill` as a text colour.
- `tests/fixtures/littlehouse-css-vars.json` holds Little House's values. If a change makes it fail, the change is wrong unless the owner asked for a new look.
- `KNOWN_LOW` in `contrast-matrix.test.ts` lists low-contrast pairs inherited from Little House. Do not add to it.

## Components (`packages/ui`)

- One folder per component: `src/components/Modern<Name>/{index.tsx, Modern<Name>.module.css, Modern<Name>.stories.tsx}`. A new one also needs an export in `src/index.ts`, a subpath in `package.json`, an entry in the root `check:package` script and a size budget.
- A control that can be a link, take `asChild` or show `loading` renders through `src/internal/ActionElement.tsx`. Do not write that logic again. A plain `<button>` is fine for anything simpler.
- Layers go through `src/internal`: dialogs and drawers through `ModalShell`, event blocking through `overlayEvents.ts` (never `stopPropagation()` on a layer: Radix needs the native event), outside presses of a popover through `useOutsidePress`, and a layer that can be open at mount through `useLayerOpen`.
- `dist/styles.css` puts a component after the ones it imports, so its overrides win. Storybook uses import order instead, so check overrides on the built file.
- On a foil (`ModernStubCard`), a control without a fill reads `--lcd-on-foil`, and a component with its own card background joins the reset list in `ModernStubCard.module.css` (D-25).
- Class names are fixed (`lcd-<Component>-<class>`) but are not public API; apps style through `className` and tokens.
- Default strings live in `src/provider` in `vi` and `en`.

## Agent files

- `CLAUDE.md` and `AGENTS.md` are the same document for different agents; only the title and intro line differ. Edit `CLAUDE.md`, then regenerate the other in the same change:

  ```bash
  sed -e '1s/CLAUDE/AGENTS/' -e '3s/Claude Code (claude.ai\/code)/Codex, Antigravity and other coding agents/' CLAUDE.md > AGENTS.md
  ```

- **Not Claude Code?** Read `docs/agent-handbook/ANTIGRAVITY.md` and `docs/agent-handbook/PROJECT_MEMORY.md` before starting work.
- **Claude Code, delegating code to OrcaRouter or agy, or reviewing their work?** Read `docs/agent-handbook/CONTROLLER.md` first.
- When project state, a known gap or an environment trap changes, update `PROJECT_MEMORY.md`: other agents cannot read Claude's own memory.

## Roles: Claude does not write product code

Product code is everything that ships or builds: `packages/`, `.storybook/`, dependencies, build config and CI. Docs, specs, plans, the Decision Log and agent files stay with Claude.

- **Controller** = the Claude session, on the latest Opus at effort `high`. It writes the spec, plan and brief, delegates, verifies, and records decisions. On another model or effort when delegation is due, stop and ask the owner to switch.
- **Implementer** = OrcaRouter when it answers, otherwise agy (Antigravity). Every implementation and post-review fix goes there, whatever its size, without asking the owner first. Claude subagents do not implement.
- **Reviewer** = one independent Opus subagent, after the branch passes its gates.

If neither implementer is available, stop and tell the owner. Claude writes product code itself only when the owner asks for that in the session.

## Library rules

1. **No MUI, Emotion or Tailwind inside the library.** Simple controls are native HTML with CSS Modules; complex ones (dialog, drawer, select, menu, popover, tooltip, tabs, toast) use Radix.
2. **Radix stays private.** No Radix type or prop name in a public `.d.ts`. Swapping the library underneath must not break an app.
3. **No form or validation library.** Controls accept `name`, `value`, `defaultValue`, `onChange`, `onBlur`, `ref`, `error` and `helperText`; form state belongs to the app.
4. **Presentational only.** No network call, cookie, `localStorage`, router, or app context. Links, navigation and text come in through props or `ModernUIProvider`.
5. **No literal colour, font size, radius or shadow in a component.** Read a token variable. A component must work in every skin, and in dark where the skin has it.
6. **Every visible string exists in `vi` and `en`** and can be overridden.
7. **Accessible by default.** Every control has a name, works by keyboard, and shows focus. Text contrast is at least 4.5:1 for the pairs components really use.
8. **Business components stay in the app.** Something only one product needs is not a library component.
9. **Everything here is public under MIT.** Do not copy code from `360f-design-system` (a company repo marked `UNLICENSED`; only its process is a reference), and commit no secret, customer data or private URL. Third-party code or icon shapes need a compatible licence and a line in the package's notices.

A new shared component or prop needs the owner's yes.

## Done means a story and tests that can fail

- **A component is done only when `<Name>.stories.tsx` sits beside it**, in the same commit, covering its variants and states. A new prop or state updates the story. Stories call no network and hold no literal colour or size. A component without a story is unfinished work and does not merge.
- **Every story passes axe in three themes** (`nha-nho` light, `ink-mist` light and dark). An exception goes in the story's `parameters.a11y` with its reason.
- **One story per component has the tag `visual`**: the one that shows most variants. It is the screenshot and the visible-focus check. A component with a layer also gets a row in `OPEN_LAYERS` (`tests/browser/stories.ts`), so that its content is checked while open.
- **A new control gets a keyboard test** in `tests/browser/keyboard.spec.ts` and its own `:focus-visible` style; the browser's default ring fails.
- **Coverage stays at 90%** or more for lines, statements, functions and branches. Test behaviour: a test that passes when the behaviour is broken is worse than none. When in doubt, break the code and watch it fail.
- A changed screenshot is a changed look. Look at each one before you commit it.

## Two changelogs

- `docs/changelogs.html` — the **Decision Log**: why the library is the way it is, for people and agents working here.
- `packages/*/CHANGELOG.md` — what changed in each published version, for apps that install it. Generated by changesets; never edited by hand (`0.1.0` was, once, as the first version).

## Releases

- `release/publish` is the only branch packages are published from. It moves to a commit of `main`, then the owner tags that commit; the tag starts the publish workflow. `docs/RELEASING.md` has every step.
- A Git tag belongs to no branch, so `scripts/check-release.mjs` stops the workflow when the tagged commit is not on `origin/release/publish`, or when the tag is not `v` plus the version of both packages. No suffix such as `-beta.1`.
- Both packages always have the same version. A release PR into `main` runs `npx changeset version`, then `npm install --package-lock-only --ignore-scripts`.
- `.github/workflows/publish.yml` only stages the packages on npm (`npm stage publish`, OIDC, no token in the repo). The owner approves `design-tokens`, then `ui`, with 2FA; until then nothing is public. After a partial failure, re-run the failed job: published packages are skipped. A version that was already waiting on npm is listed apart in the summary: reject it, unless it came from this workflow and this commit, then re-run.
- Job `stage` holds the right to publish: no checkout, no `npm ci`, no third-party code in it.
- Nothing else goes on `release/publish`: no direct commit, rebase, force push or deletion, and no work branch starts from it. Agents move it only when the owner asks in the session, and then follow `.claude/skills/publish/SKILL.md` (`/publish X.Y.Z` in Claude Code). The tag and everything that publishes on npm are always the owner's.

## Decision Log (mandatory)

Before changing an area, `grep` `docs/changelogs.html` for it, and check later entries with `reverses: true`.

Every change that makes or alters a decision about architecture, public API, tokens, convention, dependencies or an external service adds an entry **in the same change**, before you report the work as done. Bug fixes, refactors and formatting that decide nothing need no entry. A proposal is not a decision: log it once the owner confirms.

Append the next `D-<n>` as the last object of `DECISIONS[]`, just above the closing `];`:

```js
{
  id: "D-<n>",
  date: "YYYY-MM-DD",
  decision: "**Bold summary.** What was decided.",
  notes: "Why, the evidence, what was deliberately not done, traps for the next session.",
  tags: ["Tokens"], // reuse existing tags; list a new one in TAG_ORDER
  reverses: true, // only when it overturns an earlier decision; name that D-<n> in notes
},
```

Entries are append-only: overturn a decision with a new entry and leave the old one as written. `decision` and `notes` accept inline Markdown. If the decision makes this file or another doc wrong, update that too.

Check that the array still parses; this prints the entry count and the last ID:

```bash
node -e "const s=require('fs').readFileSync('docs/changelogs.html','utf8');const D=eval(s.match(/const DECISIONS = (\[[\s\S]*?\n  +\]);/)[1]);console.log(D.length,D.at(-1).id)"
```

## Conventions

- **Evidence before claims.** A statement about behaviour rests on something just read or run. Otherwise say it is unverified.
- Specs go in `docs/superpowers/specs/`, plans in `docs/superpowers/plans/`.
- **Git:** work on a branch, never on `main`. The owner merges. Author `lcdkhoa <lcdkhoa@hotmail.com>`, no `Co-Authored-By:` trailer. Commit messages in English: `feat(scope): …`, `fix(scope): …`, `docs: …`.
- Format only the files you touched: `npx prettier --write <files>`.
- Docs for agents and the Decision Log are in English; handbook and specs are in Vietnamese. Reply in the language of the user's latest message.
