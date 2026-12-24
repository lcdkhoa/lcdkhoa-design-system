---
name: publish
description: Use when the owner asks in this session to release or publish @lcdkhoa/design-tokens and @lcdkhoa/ui to npm, or to finish or repair a release that is staged, partly published or whose Publish workflow failed.
argument-hint: "[X.Y.Z]"
disable-model-invocation: true
---

# Publish a release

Move `release/publish` to a green commit of `main`, then stop twice: the owner pushes the tag, and after CI has staged both packages the owner publishes them with `npm stage approve` and 2FA. In between and at the end you check. `docs/RELEASING.md` describes the same release for a person, with and without this skill; keep both in step.

**What the request covers:** the fast-forward of `release/publish` and re-runs of the publish workflow, for the version the owner named (no version named: the one on `origin/main`; say which). It also covers the docs branch and pull request of step 5.

**Never, also when the owner is in a hurry or asks for it here:** create, push, move or delete a tag, `npm publish`, `npm stage publish`, `approve` or `reject`, `npm dist-tag`, `unpublish`, `deprecate`, `npm login`, a force push, a direct commit on `release/publish`. Give the owner the exact command to run instead.

Start every shell call with this block. The repo belongs to `lcdkhoa`; another `gh` login gets 403.

```bash
V=X.Y.Z
REPO=lcdkhoa/lcdkhoa-design-system
export GH_TOKEN=$(gh auth token --user lcdkhoa)
push() { git -c credential.helper= -c credential.helper='!f() { echo username=lcdkhoa; echo "password=$GH_TOKEN"; }; f' push origin "$@"; }
git fetch -q origin --tags
TAG=$(git ls-remote origin "refs/tags/v$V" | cut -f1)
if [ -n "$TAG" ]; then FROM=tag; SHA=$(git rev-parse "$TAG^{commit}")
elif git show origin/release/publish:packages/ui/package.json | grep -q "\"version\": \"$V\""; then FROM=release/publish; SHA=$(git rev-parse origin/release/publish)
else FROM=main; SHA=$(git rev-parse origin/main); fi
echo "$V $SHA from $FROM"
```

**Where to start:**

- No version named: first look at `git ls-tree --name-only origin/main .changeset/`. Anything but `config.json` means that the next version is not made yet: see the release PR in step 1.
- `from main`: step 1.
- `from release/publish`: an earlier session moved the branch and the tag is missing. Do step 1 on that commit, then ask for the tag in step 2. Say which newer commits of `main` are not in this release; include them only if the owner says so.
- `from tag`: `npm view <package>@$V version` for both. Both public: step 5. One public: the table at the end. None: step 3.

## 1. Check, and stop at the first failure

| Check                | Command                                                                                          | Must be                                              |
| -------------------- | ------------------------------------------------------------------------------------------------ | ---------------------------------------------------- |
| Versions             | `for p in design-tokens ui; do git show $SHA:packages/$p/package.json \| grep '"version"'; done` | both `X.Y.Z`                                         |
| No waiting changeset | `git ls-tree --name-only $SHA .changeset/`                                                       | only `config.json`                                   |
| Changelog            | `git show $SHA:packages/ui/CHANGELOG.md \| head -20`                                             | has `## X.Y.Z` and reads well: npm keeps it for good |
| Version is free      | `npm view @lcdkhoa/ui@$V version` and `npm stage list @lcdkhoa/ui`, same for `design-tokens`     | 404, and nothing staged                              |
| Fast-forward         | `git merge-base --is-ancestor origin/release/publish $SHA && echo ok`                            | `ok`                                                 |
| CI on that commit    | `gh run list --repo $REPO --workflow CI --commit $SHA`                                           | `success`; it takes about 5 minutes                  |

`npm stage list` needs an npm login. If it answers 401, ask the owner to run `npm login` and wait.

A version that is not bumped, or a changeset that waits, needs a release PR into `main` first: `npx changeset version`, then `npm install --package-lock-only --ignore-scripts`. The implementer writes it, the owner merges it, then start again here.

## 2. Move the branch, then ask for the tag

`$SHA` must be the commit that you checked in step 1. If the block now prints another one, `main` moved: check again. Skip the push when the block says `from release/publish`.

```bash
push "$SHA:refs/heads/release/publish"      # fast-forward; no checkout, no merge commit
git ls-remote origin refs/heads/release/publish   # must show $SHA
```

**Stop.** Tell the owner in their language what you checked, and give them this to run in PowerShell in the repo, with the real version and commit filled in:

```powershell
$env:GH_TOKEN = gh auth token --user lcdkhoa
git tag vX.Y.Z <SHA>
git -c credential.helper= -c "credential.helper=!gh auth git-credential" push origin refs/tags/vX.Y.Z
```

Say that the tag starts the publish workflow, that nothing is public before they approve on npm, and that GitHub may print `Cannot create ref due to creations being restricted` and still accept the tag (D-29). Ask them to tell you when it is pushed. If `git tag` says that the tag already exists, `git rev-parse vX.Y.Z` must print `<SHA>`; then only the push is left.

## 3. Watch the workflow

First `git ls-remote --tags origin "v$V"` must show the commit of `release/publish`. If it shows another one, use the table at the end.

The run takes 2 to 3 minutes: watch it in the background or with a long timeout. It may appear a few seconds after the push.

```bash
gh run list --repo $REPO --workflow publish.yml --branch "v$V" --limit 1
gh run watch <run-id> --repo $REPO --exit-status
gh run view <run-id> --repo $REPO --log | grep -E "\+ @lcdkhoa/|Z (SKIP|WAITING|ERROR):"
```

`+ @lcdkhoa/ui@X.Y.Z (staged with id …)` means that the package is staged. Go on when you have a stage id for each package. If anything is red, or says `WAITING`, use the table at the end first.

## 4. Give the owner the publish commands

**Stop.** Reply in the owner's language with:

1. the run link and the commit;
2. that nothing is public yet;
3. the commands, with the real ids, to run in their own terminal:

   ```powershell
   npm whoami                                  # an account that may publish; otherwise npm login
   npm stage approve <id of design-tokens>     # first, because ui depends on it
   npm stage approve <id of ui>
   ```

4. that npm asks for 2FA each time, that each package is public right after it, and that they approve no other id. `npm stage view <id>` shows a package first; npmjs.com works too.

## 5. After the owner says it is approved

```bash
node .claude/skills/publish/verify.mjs "$V" "$SHA"
```

It checks both packages on the registry: version, `latest`, and that the provenance names `publish.yml`, the tag and the commit. Then, in a new empty folder outside the repo: `npm init -y`, `npm install @lcdkhoa/ui@$V @lcdkhoa/design-tokens@$V react@19 react-dom@19 --ignore-scripts`, `npm audit signatures`.

Last, on a branch `docs/release-X.Y.Z` from `main`, record the result in `docs/agent-handbook/PROJECT_MEMORY.md` (version, date, commit, what was checked; also a release that was abandoned halfway, and any npm message nobody had seen before) and open a PR. Push with `push docs/release-X.Y.Z`: a plain `git push` may get 403.

## When it goes wrong

Code, workflow and dependency fixes go to the implementer, as always (Roles in `CLAUDE.md`).

| What you see                                             | Do                                                                                                                                                                                                                                                          |
| -------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `build` is red, nothing staged                           | `gh run view <run-id> --repo $REPO --log-failed`. Network or runner: `gh run rerun <run-id> --repo $REPO --failed`. A real defect: last row.                                                                                                                |
| The tag is on another commit than `release/publish`      | The workflow stops at its first check and stages nothing. If the commit is on `main`: do step 1 on it, ask the owner, fast-forward `release/publish` to it, re-run the workflow. If it is not on `main`: last row.                                          |
| One package staged, the other failed                     | Tell the owner to approve nothing yet. Remove the cause, then re-run as above.                                                                                                                                                                              |
| `WAITING: … already waiting`                             | It is ours only if its id in `npm stage list <package>` is the one that an earlier attempt of this run printed (`gh run view <run-id> --repo $REPO --attempt 1 --log`). Then go on with step 4 and that id. Otherwise the owner rejects it, and you re-run. |
| OIDC, 401 or 403 in `stage`                              | The owner checks the trusted publisher of that package on npm: this repo, `publish.yml`, `npm stage publish` only.                                                                                                                                          |
| `verify.mjs` prints `WAIT` (exit 3)                      | npm may lag after the approval. Try again for 10 minutes. Then `npm stage list` shows whether the approval went through. Published but still without provenance: treat it like the next row.                                                                |
| `verify.mjs` prints `FAIL` on workflow, tag or commit    | npm serves something that this release did not build. Treat it as a security problem: tell the owner at once and do nothing else.                                                                                                                           |
| `verify.mjs` prints `FAIL` on `latest` only              | Try again for 10 minutes, then the owner decides about `npm dist-tag`.                                                                                                                                                                                      |
| `design-tokens` is public, `ui` is not, and `ui` is fine | Finish `ui` with the same version: a re-run skips the published package.                                                                                                                                                                                    |
| `ui` is public, `design-tokens` is not                   | `ui` cannot be installed yet. The owner approves `design-tokens` at once.                                                                                                                                                                                   |
| The package or the workflow has a defect                 | A re-run uses the tagged commit, so it cannot help. The owner rejects what is staged. The fix goes through a PR into `main` with a new patch version, and the unused tag stays, also when the owner asks to tag again: explain why.                         |
