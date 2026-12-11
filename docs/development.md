# How this site is built: branches, commits and releases

The dragon world went from its first design doc (2026-11-17) to the live site (2026-11-21) in
[#5](https://github.com/danielhkuo/danielhkuo.github.io/pull/5): 602 commits, 152 of them merges. Several
Claude sessions worked at once. This page describes the strategy that made that safe. The short rules are in
`.claude/CLAUDE.md`, under "How we work"; this page explains them.

In one paragraph:

- One integration branch collects finished work from short-lived topic branches.
- Every merge is `--no-ff`, made only once the branch's checks pass.
- After each merge, git checks that the merged tree is the one that was tested.
- `main` is the live site and gets that branch by pull request, only when the owner says so.
- Nothing is pushed without the owner's word.

## Branches

```
claude/<topic>-<id>  ─┐
world/<topic>        ─┤
fix/<topic>          ─┼──►  world/bigmap  ── pull request ──►  main  ──►  GitHub Pages
docs/<topic>         ─┘     (integration)    (owner's word)    (live)     (deploys on push)
```

- **`main`**: the live site. Every push to it runs `.github/workflows/deploy.yml`, which builds the static export on
  Node 26 and publishes it to GitHub Pages. Nobody commits to `main` directly, except the owner's content edits in the
  browser (below).
- **`world/bigmap`**: the integration branch. It holds finished, tested work only. Everything reaches `main` through
  it.
- **Topic branches**: one per piece of work, cut from `world/bigmap`.
  - `world/<topic>` is world and engine work.
  - `fix/<topic>` is a repair.
  - `docs/<topic>` is writing.
  - `claude/<topic>-<id>` is a session branch; the Claude app names it when it starts a session in its own worktree.
- **`feat/dragon-world`** (retired): while the world was being built, the old site stayed live on `main`, and this
  branch held the rebuild. `world/bigmap` sat below it for the big-map work. Once #5 shipped the world, the branch
  was retired (2026-11-21), and `world/bigmap` now goes to `main` directly.

A branch is deleted, here and on GitHub, as soon as it is merged. Its worktree is removed with it.

## Who works where

The work ran as one **coordinator** session and several **side sessions**, each on its own branch in its own git
worktree (`.claude/worktrees/…`).

- **Side sessions** build, test and commit on their own branch only. They never merge, never push, and send their
  questions to the coordinator.
- **The coordinator** reviews each branch, runs the checks, merges finished branches into `world/bigmap`, builds and
  ships worlds, and brings the owner only the decisions that are theirs, each with a recommendation.
- **Sharing a checkout:** two sessions never write to the same checkout. A session that only reads may share one.
- **Cursor:** work that a test or a precise brief can pin down is handed to Cursor's command-line agent, inside the
  session's own worktree. The session writes the brief and the failing tests, Cursor writes the code, and the session
  reviews the diff. Art and layout are judged by eye on renders and are never Cursor's alone.

## Commits

- **Subject:** a Conventional Commits type with a scope, then what is now true, in plain words and lower case:
  - `fix(phone): the hall's ending stays in reach on a short sheet`
  - `ci(deploy): build on Node 26, the version the site is tested on`
  - `docs(roadmap): the dragon world is live`
- **Types used:** `feat` (157), `fix` (78), `docs` (73), `test` (61), `perf` (18), `wip` (12), `chore` (8),
  `refactor` (5) and `tune` (3). The commonest scopes were `world`, `story`, `title`, `sound`, `phone`, `minimal`,
  `roadmap` and `deploy`.
- **Body:** why the change was needed, what changed, and how it was checked: the screen size, the test, the numbers.
  Plain English, wrapped at about 80 columns.
- **Size:** one step per commit, small enough to review and to revert. A `wip` commit sets work aside instead of a
  shared `git stash`, because the stash is shared by every worktree.
- **Merge commits** say what the branch brings: `Merge fix/ios-pass: the world's cards and sheets fit an iPhone held
  sideways in Safari`. Read with `git log --first-parent world/bigmap`, the history is a changelog.
- **Authors:** every commit is authored with the owner's GitHub no-reply address. A commit an AI wrote ends with a
  `Co-Authored-By:` line naming the model.
- **The roadmap** (`docs/superpowers/roadmap.md`) changes in the same branch as the work it describes. It is the
  one list of what is done, what is next and the backlog.

## Merging into `world/bigmap`

A branch merges only when all of these pass on it:

| Check | Command |
|---|---|
| Types | `npx tsc --noEmit` |
| Lint | `npm run lint` |
| Unit tests | `npm test` |
| End-to-end, Chromium and WebKit, desktop and phones, without `GITHUB_TOKEN` | `npm run e2e` |
| Accessibility (axe) | `npm run a11y` |
| Touch flight | `npm run test:mobile` |
| Any visual change | judged on screenshots or frame strips, with critics held to the critic rules in `.claude/CLAUDE.md` |

Then:

```sh
git switch world/bigmap
git merge --no-ff <branch> -m "Merge <branch>: <what it brings>"
test "$(git rev-parse 'HEAD^{tree}')" = "$(git rev-parse '<branch>^{tree}')"   # what landed is what was tested
git branch -d <branch>
```

- **The tree check** proves the merge changed nothing the checks didn't see. When `world/bigmap` has moved since the
  branch was cut, the trees differ. Then the checks run again on the merge itself.
- **Conflicts** are resolved by hand, then everything is checked again.
- **Flaky tests:** a timing test that fails while the machine is loaded, and passes when run alone
  (`npx playwright test --last-failed`), counts as a pass. A run with many timeouts waits for the load to settle
  (1-minute load under 8) and runs again in full.

## Releasing to `main`

On the owner's word:

1. **Scan what will be published.** The repository is public, so every commit in the range is about to be published.
   - Every commit's author and committer address must be the no-reply one:
     `git log --format='%ae%n%ce' origin/main..world/bigmap | sort -u`.
   - No secret files or key-like strings in what was added.
   - The size is reasonable: no single file near GitHub's limits.
2. **Check the merge into `main` is clean and is the tested tree:**
   `git merge-tree --write-tree origin/main world/bigmap` must print `world/bigmap`'s tree.
3. **Push and merge.** Push `world/bigmap`, open a pull request into `main` that says what ships and how it was
   checked, and merge it with a merge commit.
4. **Watch it go live.** Watch the deploy run (`gh run watch <id> --exit-status`), then check the live site: every page
   answers, the world's files load, and the change shows.

A failed build leaves the live site as it was. To undo a release, revert its merge commit on `main`.

## Content edits in the browser

Project files (`projects/*.md`) can be edited on github.com or with Pages CMS. Either commits straight to `main`,
and the site redeploys a few minutes later. Before the next release, merge `main` back into `world/bigmap`
(`git fetch && git merge origin/main`), so the pull request carries those edits instead of conflicting with them.

## Worlds

The world's data is built, not hand-made. The coordinator builds a world with
`npm run world:build -- --seed 3 --n 10240 --cache --story`, measures it (size, time to first view, frame times), and
commits it under `public/world/<id>/` with `current.json` naming it. The old world is removed in the same commit.
Never ship a world without `--story`.

## Why it works this way

- **Many writers, one gate.** Parallel sessions only stay safe if exactly one place decides what is finished. Topic
  branches keep each piece separate until it passes, and `world/bigmap` keeps every merge revertible.
- **`--no-ff` and the tree check** make the history honest: each piece of work is one merge, and each merge is exactly
  what was tested.
- **The owner decides what is public.** Pushes and releases wait for the owner's word, and the scan before each push
  keeps private details out of a public history.
