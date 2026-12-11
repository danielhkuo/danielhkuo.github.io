# Phone title V10 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Put V10 on `/` for phones, light (≤ 300 KB before the loop's motion, ≤ 800 KB in all) and with its motion.

**Architecture:**
- The phone side of `PhoneSwitch` becomes V10.
- The desktop side becomes `DeskTitle`, a lazy wrapper that fetches the desktop title's code only where it shows.
- The loop splits into a data still and a motion file, read by a pure module (`phone/loop/loop.ts`) and drawn by a
  small player.
- A post-build step gives `/`'s font and image preloads the desktop query as `media`.

**Tech Stack:** Next 16 (static export), React 19, CSS modules, `node --test`, Playwright (Chromium and WebKit phone
projects).

**Spec:** `docs/superpowers/specs/2026-12-10-phone-title-rework-design.md`, section 0 first. Its sections 6 and 7 still
hold: the terminal, and the bar.

## Global Constraints

- Nothing fades: no opacity transitions or animations anywhere on the phone title. Motion is transforms and hard cuts.
- Reduced motion: no transitions, no arrival, no growth, and the motion file is never fetched (the still still draws).
- Save-Data: neither loop file is fetched, and the page is white behind its plates.
- Targets at least 48 × 48 px and 8 px apart; every word at least 17 px; contrast at least 4.5 : 1, and 7 : 1 for the
  blurb and the small print.
- No `Math.random()`; no new dependencies; game-layer CSS only (no Astryx), with no hex values outside the title's own
  CSS.
- The desktop title's HTML, CSS and behaviour are unchanged; only when its code arrives changes.
- Words come from `src/components/title/phone/copy.ts` only.

## Review Focus

- **A desktop window narrower than 700 px that widens:** the desktop title hydrates and works. Test in task 4.
- **The desktop's first paint without JavaScript:** title styles apply, so the CSS still ships with the HTML. Test in
  task 4.
- **Back to `/` after a tile's growth, from bfcache or by client navigation:** no growth is left on screen. Test in
  task 5.
- **A tap during the arrival:** it lands on its target. Test in task 5.
- **A phone held sideways (874 × 338):** every target is reachable, and nothing scrolls sideways. Test in task 2.

---

### Task 1: The loop's files and its decoder (Cursor)

**Files:**
- Create: `src/components/title/phone/loop/loop.ts`
- Create: `scripts/phone-loop-split.ts`
- Create: `public/title/loop-still.bin`, `public/title/loop-motion.bin`
- Test: `src/components/title/phone/loop/loop.test.ts` (written; failing)

**Interfaces:**
- Produces:
  - `CELL_W = 5`, `CELL_H = 7`.
  - `readStill(bytes: Uint8Array): Still`, where `Still = { cols, rows, frames, fps, glyphs, masks, colour, first }`.
  - `readMotion(still: Still, bytes: Uint8Array): Uint8Array`, which gives frames × n glyphs.
  - `splitLoop(combined: Uint8Array): { still: Uint8Array; motion: Uint8Array }`.
  - `solve(r, g, b, cover): readonly number[]`, six numbers.
  - `painter(still, rgba: Uint8ClampedArray): { paint(frame: Uint8Array, region?: Region): number }`, with
    `Region = { x0, y0, x1, y1 }` in cells, half-open.
  - Every input and output above is inflated bytes. The player inflates with `DecompressionStream("deflate-raw")`.

- [ ] Run `npm test -- --test-name-pattern=loop` (or `node --test src/components/title/phone/loop/loop.test.ts`) and see it fail.
- [ ] Implement `loop.ts`. The painter writes 32-bit pixels and keeps a per-cell "drawn" glyph, so a cell outside the region stays undrawn.
- [ ] Write `scripts/phone-loop-split.ts <combined.bin>`. It inflates, splits, deflate-raws at level 9 into
      `public/title/`, and prints the sizes. Run it on
      `/private/tmp/claude-501/s/823259845716/scratchpad/weight/loop-combined.bin`.
- [ ] Run the tests: pass. Run `npm run lint` and `npx tsc --noEmit`: clean.
- [ ] Commit.

### Task 2: V10 on `/` (Claude)

**Files:**
- Rewrite: `src/components/title/phone/PhoneTitle.tsx`, `PhoneTitle.module.css` (from the bench's V10, `parts.tsx`)
- Modify: `src/components/title/phone/copy.ts` (words), `src/app/page.tsx`
- Test: `src/components/title/phone/phone.test.ts`, `e2e/site/title.spec.ts`, `e2e/site/phone.spec.ts`

- [ ] Update the tests:
  - the copy test holds section 0's words;
  - the phone test opens `/` at an iPhone's size and finds the `h1`, the four tiles, the world link and the agents
    link, all inside the viewport;
  - the bar asserts 17 px.
- [ ] Port V10:
  - the old title's rose, cards and rows go;
  - held sideways, two columns.
- [ ] Run unit tests and e2e on the phone projects: pass.
- [ ] Commit.

### Task 3: The loop player (Claude)

**Files:**
- Create: `src/components/title/phone/loop/PhoneLoop.tsx`, `PhoneLoop.module.css`
- Test: `e2e/site/phone-loop.spec.ts`

- [ ] The e2e tests:
  - The still is fetched once and drawn: the canvas is not blank.
  - Under reduced motion, `loop-motion.bin` is never fetched.
  - With Save-Data emulated (a `navigator.connection` stub), neither file is fetched.
  - The motion is fetched only after `load`.
- [ ] Implement:
  - The preload link uses `media` = `PHONE_QUERY`.
  - Timing comes from the clock, `floor(t × fps) mod frames`, with one timer per loop frame and the draw in
    `requestAnimationFrame`.
  - It stops when hidden.
  - The region is the visible cells, minus those under elements marked `data-plate`.
  - The canvas starts below the top safe area.
- [ ] Measure the cost: p95 ≤ 6 ms per frame under 4× CPU throttle in Chromium (scratch script).
- [ ] Commit.

### Task 4: Weight (Claude)

**Files:**
- Create: `src/components/title/DeskTitle.tsx` (done), `scripts/phone-preloads.mjs`, `scripts/phone-preloads.test.ts`
- Modify: `package.json` (`postbuild`)
- Test: `e2e/site/phone-weight.spec.ts`

- [ ] The tests:
  - `phone-preloads`: given HTML with font and image preloads, it adds the desktop `media` once, and leaves other links alone.
  - e2e phone: `/` fetches no woff2, no `headshot.webp`, and no chunk holding the desktop title's code. It fetches
    ≤ 300 KB before the motion file and ≤ 800 KB in all (text counted gzipped).
  - e2e desktop: the title hydrates (an existing title test passes).
  - e2e desktop with JavaScript off: the title window has its styles.
  - e2e: a 600 px window widened to 1280 px hydrates the desktop title.
- [ ] Implement, build, run.
- [ ] Commit.

### Task 5: Motion (Claude)

**Files:**
- Create: `src/components/title/phone/leave.ts` (the growth: three hard steps and a cleanup)
- Modify: `PhoneTitle.tsx`, `PhoneTitle.module.css`
- Test: `e2e/site/phone-motion.spec.ts`

- [ ] The e2e tests:
  - With reduced motion, a tile's computed `transition-duration` is 0 s, and nothing on the title has a running animation.
  - On the first load, a tap on Read during the arrival lands on `/minimal`.
  - After a tap on Read and a Back, no growth layer is in the DOM.
  - Space on a focused tile sets the press.
  - No `opacity` appears in the title's transitions or keyframes. This is a unit test on the CSS.
- [ ] Implement the arrival (keyed on `html[data-intro="play"]`), the growth and the keyboard press.
- [ ] Judge on frame strips at 120 Hz in WebKit, including a long idle.
- [ ] Commit.

### Task 6: The Terminal tile (Cursor)

**Files:**
- Create: `src/components/title/phone/shell/*`, revived from `git show dd93645:src/components/minimal/{Session,Doc,Lines,Banner}.tsx`
  and `{reveal,transcript}.ts` with their tests.
- Modify: `PhoneTitle.tsx` (Terminal fetches the view on first tap, after the growth)
- Test: `e2e/site/phone-terminal.spec.ts` (Claude writes it first)

- [ ] The e2e tests, from spec section 7's Terminal items:
  - the tile opens the terminal full screen;
  - `help` and `ls` run from buttons;
  - an `ls` name runs `cat`;
  - a program's quit returns to the prompt;
  - Back closes it, and focus returns to the tile.
- [ ] Revive the files onto the current shell (`src/components/terminal/shell.ts`).
- [ ] Follow the research doc's rules: the prompt is in flow, never pinned.
- [ ] Run the e2e tests and the unit tests: pass.
- [ ] Commit.

### Task 7: Checks, audit, merge (Claude)

- [ ] `npm test`, `npm run lint`, `npx tsc --noEmit`, `npm run a11y`, `npm run doctor`, `npm run e2e`.
- [ ] Renders: the phone at 402 × 874, 390 × 699 and 874 × 338, and the desktop unchanged.
- [ ] A critic round under the critic rules, with a rubric for the motion and the look.
- [ ] Update `docs/superpowers/roadmap.md`.
- [ ] Merge into `world/bigmap` with `--no-ff`. Nothing is pushed.
