# The phone title, reworked: design

Status: **approved, 2026-12-10; amended the same evening (section 0).**

- The owner's picks: blurb G, "Launch the world", SF Pro, and background C, behind the whole page.
- Every [Call] was approved by the coordinator.

- **[Owner]** marks a decision that is the owner's. **[Call]** marks Claude's call, which the owner can overturn.
  ***tune*** marks a starting number.
- **Evidence:**
  - the drafts page (round 5 is the base): https://claude.ai/artifact/5C5cBzH4veT1bwPit9wBPt;
  - round 6, three live placements of the background with pressable tiles:
    https://claude.ai/artifact/D61D1C8WL9ZUc2hHjboUBn;
  - the Safari keyboard research the terminal leans on: `docs/superpowers/research/2026-11-19-minimal-terminal-mobile.md`.

## 0. Amendment, 2026-12-10 evening: V10, and the weight and motion plan

After a sprint of twenty variations (local branch `world/phone-variations`, compared on
https://claude.ai/artifact/MymjpgbeoDXzSrsPDxhtxj), the owner picked **V10 "Ink tiles" with the name in V17's face**, and
approved a weight and motion plan. Where this section and the rest of the document differ, this section wins.

**The page [Owner].** V10 as compared, with these words:

- The name, "Daniel Kuo", in New York bold (`ui-serif`), 48 px, in its own case, on a white plate.
- Blurb G on a white plate, 17 px.
- Four flat ink tiles, 2 × 2, in the lower part of the screen. Each has the flower at the top left (white, Read's
  vermilion) and a white label at the bottom left.
- The world link, a white bar with a 2 px ink border, holding the turn symbol and three lines: "Launch the world", "Open
  the interactive portfolio game", and the smaller "Wi-Fi connection recommended". It replaces section 3's sizes line.
- "agents.md, for AI" on a white plate, deep vermilion `#a83420`.

**Presses [Owner, as V10].** These replace section 8's key edge.

- A tile scales to 0.94 in 70 ms and springs back with a `linear()` spring over 560 ms (a `cubic-bezier` overshoot where
  `linear()` is missing). The world link and the agents link do the same, to 0.97 and 0.95.
- Every flower turns vermilion while its tile is held.
- Space and Enter show the same press.

**Motion [Owner].** Nothing fades anywhere, and reduced motion turns all of it off.

- **Arrival.** On the first load of `/` in a tab (the flag the head script already sets), the name and blurb plates
  slide in from the left, one after the other, and the tiles, the world link and the agents link rise into place from
  below the screen in turn, about half a second in all. Nothing waits on it: every target works during it.
- **Leaving.** A tapped tile's ink grows to fill the screen in three hard steps, about 150 ms. The navigation starts at
  the same moment, and the next page appears with a hard cut whenever it is ready. The world link grows the same way.
  Coming back (Back, or bfcache) shows the title as it was, with no growth left on it.
- **Terminal.** It grows the same way, and the terminal (section 6) is what appears.

**Weight [Owner].** Budgets for `/` on a phone, text gzipped, pinned in e2e:

- at most **300 KB before the loop's motion is fetched**;
- at most **800 KB in all**, once the motion has played.

How the page gets there:

- **The still is the loop's own first frame**, drawn from data. `public/title/loop-still.bin` holds the header, the glyph
  masks, every cell's colour and frame 0 (within 60 KB). `public/title/loop-motion.bin` holds frames 1 to 95 as deltas
  (within 450 KB). The PNG still goes.
  - The still is fetched as soon as the title's code runs on a phone, not by a `preload` link, which could not honour
    Save-Data; nothing is fetched where the title is hidden (a desktop holds it). [Call]
  - Without JavaScript, or without `DecompressionStream`, the page is white behind its plates. [Call] Before this
    amendment the still was a 267 KB image; `/minimal` is the page for no-JS visitors.
- **The desktop title loads only where it shows** (`DeskTitle.tsx`). The server still renders it whole, so a desktop's
  first paint is unchanged. Its code is fetched only when the phone query does not match, or stops matching. On a
  phone its HTML stays hidden and is never hydrated.
- **Phones don't fetch the desktop's fonts or headshot.** After the build, `/`'s font and image preloads get the
  desktop query as their `media`. Desktops preload exactly as before. The header's headshot is lazy, with its own
  desktop-only preload. WebKit loads the face of every element round the phone side, words or none (the theme's
  `display: contents` wrapper too), so on a phone those elements are set in the system's face.
- **The phone title imports nothing from the terminal or the world.** The terminal's phone view is fetched on the first
  tap of Terminal.

**The loop's cost.**

- It paints only cells that changed, are on screen, and are not under a plate or tile. Plates are opaque, so skipping
  the cells under them changes nothing you can see. [Call] Section 5.2's blank margin of one cell around each plate
  is dropped: the owner picked V10's look, which has none.
- It wakes once per loop frame, 12 times a second, not on every display refresh.
- It stops while the page is hidden.
- It starts after `load` and a quiet second.
- The loop starts below the top safe area, as section 5.2 says.
- A glyph pixel is a whole number of device pixels. Where 450 × 924 cannot cover the screen (a phone held sideways),
  it is drawn two or more times larger, so it still fills the screen edge to edge. [Call]
- The arrival plays once a page: the title coming back after the terminal stands still.

## 1. Why

On 2026-11-24 the owner said the phone's title read as AI-made:

- a centred, symmetric stack of a vector rose window, the name and a tagline;
- cards with double borders and corner quatrefoils;
- each way in said three times.

Over five rounds of drafts they chose a white page, the name in IM Fell, and four big tiles carrying the old flower.
The world becomes a slim side link that says what it costs to load.

On 2026-12-10 they added two asks: a background made with [living-ascii](https://github.com/yusen-dev/living-ascii),
and buttons that animate with easing curves.

The goal is a phone page that looks made by a person, keeps the site's symbols, and stays light and readable on a
low-end phone.

## 2. Goals, non-goals, anti-goals

**Goals:**

- Build round 5's layout on `/` for phones, with a living-ascii loop of the site's own world as its picture.
- Tiles press down and spring back up, on curves.
- Terminal opens the site's terminal full screen, its commands tappable.
- Hold the bar in section 7 in tests.

**Non-goals:**

- The desktop title is not touched.
- Neither is `/minimal`, nor the world itself.

**Anti-goals** (a failure even if it works):

- anything fades in or out;
- a word or button over a moving picture;
- the page gets heavy or slow on a cheap phone;
- the world's download starts from this page;
- the page reads as a template again.

## 3. The owner's picks [Owner]

| Pick | Chosen |
|---|---|
| Blurb | **G**: "Hi, I'm Daniel. I study computer science at Rice and build AI products, self-hosted systems, and tools for developers." |
| World link | **1, "Launch the world"**. Under it: "A dragon-flight game. 1.4 MB to start, up to 8.5 MB as you fly." |
| Type | **1, SF Pro** (the system stack) for everything but the name, which stays in IM Fell English. |
| Background | **C, behind the whole page** (section 5). This is against Claude's recommendation of A, a band, so readability over a busy picture is this design's main problem. |

The words live in `copy.ts` as one-line constants.

## 4. The page

From top to bottom, in one column with safe-area padding:

- **The name**, "Daniel Kuo": the page's one `h1`, IM Fell English 42 px, left aligned.
- **The blurb**: 18 px system text, ink.
- The loop runs behind all of it (section 5). The name, the blurb, the world link and the agents link stand on white
  plates; the tiles are solid already.
- **The ways in**, a `nav` named "Ways in", in the lower part of the screen:
  - **Four tiles** in a 2 × 2 grid, each with the flower top left and its label bottom left. Tiles are about 116 px
    tall (*tune*), with a 12 px gap or more.
    - **Read**: ink fill, white label, vermilion flower. Goes to `/minimal`.
    - **Projects**: goes to `/minimal#projects`. [Call]
    - **Contact**: goes to `/minimal#contact`. [Call]
    - **Terminal**: a button that opens the terminal (section 6).
  - **The world link**: a 2 px dashed border, the turn-the-phone symbol, the name (section 3), and the small print with
    the real sizes.
    - The sizes come from the build: `startBytes()` for "to start", and the whole shipped world for "as you fly".
    - The draft's numbers (1.4 MB and 8.5 MB) are what today's build gives.
  - **"agents.md, for AI"**: a quiet underlined link in deep vermilion `#a83420`.
    - It must clear the world link by at least 8 px. The draft had 6 px.
    - The draft's colour was overridden by another rule; here it must apply.

**Symbols.**

- The flower is the existing quatrefoil, `foilPath(8, 8, 3)` with its eye.
- The turn symbol is the existing `Turn`.
- Both are drawn as before; no new symbols are added.

**Held sideways** (the phone query's short, coarse screens): two columns. [Call]

- The name and blurb are on the left, and the ways in on the right.
- The loop stays behind both.

**Without JavaScript.**

- Everything is a link except Terminal, which shows but does nothing.
- The loop shows its still frame, and the plates stand on it as they do on the moving loop.

**What it replaces.**

- The rose headpiece, the cards, the rows and the tailpiece go.
- `RoseHeadpiece` stays exported if anything else uses it; nothing does today, so it goes too.

## 5. The background: the world behind the page

### 5.1 Approaches

| Approach | What it trades | Verdict |
|---|---|---|
| **Glyph data and a canvas player** | About 150–400 KB, lossless and crisp at any DPR. Needs about 150 lines of player code and a decompressor. | **Chosen** [Call] |
| Inline video (`<video muted loop playsinline>`) | For an 8 s band at glyph size: 1.4 MB at CRF 28 and 2.4 MB at CRF 23 in H.264 (HEVC 2.0 MB at CRF 26). It blurs every 5 × 7 glyph and needs a canvas anyway to scale it with hard pixels. | Too heavy, and soft |
| living-ascii live (three.js and the shader) | About 600 KB of three.js and a GPU at 30 fps the whole time the page is open. | Ruled out by the brief |

### 5.2 Placement: behind the whole page [Owner]

The loop fills the screen, edge to edge, behind everything. Words never stand on it.

- **Plates.**
  - The name, the blurb, the world link and the agents link each stand on a solid white plate, a little larger than the
    words, with at least one glyph cell of clear margin.
  - The tiles are solid already.
  - Text contrast is therefore measured against white on every frame, and the busiest frame cannot reach it.
- **Clearings on the cell grid.** The player leaves every cell blank that a plate or tile touches, plus one cell around
  it. Each word and tile then sits in a clearing whose edges follow the glyphs, as text set into ASCII art does, rather
  than a box laid over the picture.
  - The plates are real CSS backgrounds, so they hold even if the player misplaces a clearing, and on the still.
  - Focus rings (2 px, 3 px out) fall inside the clearing.
- **Under the status bar.** The loop starts below the top safe area, so the clock and the island stand on white.
- **Colour.**
  - The picture is drawn as coloured strokes on white, the image's own colour per cell.
  - Each stroke's weight comes from the image's darkness, so the page still reads as white with the world drawn on it.
  - How pale it is gets tuned on renders: the round 6 mock-up's version is the starting point (*tune*).
- **No scrims** and nothing that fades.

### 5.3 The picture

- A frame of the site's own world, rendered from the shipped world (seed 3) by the world's render harness or the
  flight page: the headland whose ravined slopes run down into the sea.
- The ravines give the strands one direction to sway along, which is what the tool needs.
- It is a portrait view, at the page's shape, so the coast runs down the screen (*tune*).
- The round 6 mock-up used an older seed 4 render; the shipped loop comes from the shipped world.

### 5.4 Rendering it

The loop is rendered offline with living-ascii (MIT, © 2026 Yusen), patched locally to dump each frame's cells: the
glyph index, and the cell's colour after the tool's grade.

- **Grid:** 90 × 132 cells (450 × 924 glyph px), enough for a 440 × 956 screen at one glyph pixel per CSS pixel. The loop
  runs 8 s at 12 fps (*tune*): 96 frames, seamless because every motion term in the tool is periodic in the loop.
  - If the weight or the frame time misses its budget, the remedies are fewer frames, then a coarser cell.
  - Each is measured before choosing.
- **Pixel scale:** one glyph pixel per CSS pixel. Glyph pixels are drawn as whole device pixels, `N = round(DPR)`, so 3 on
  every current iPhone.
- **Packing:** a packer in the repo, `scripts/phone-loop.ts`, turns the dumps into `public/title/loop.bin`:
  - a header;
  - each cell's colour, once: the picture's colour does not move, only the strokes do;
  - for each frame, every cell's glyph, delta-coded against the frame before and deflate-compressed.
- **Budget:** loop file ≤ 450 KB, poster ≤ 60 KB. The page itself already downloads about 0.7 MB on a phone over
  GitHub Pages' compression, and the loop comes after first paint.
  - The page's own HTML, CSS and JavaScript are unchanged in kind.
  - The whole landing page stays under about 1 MB on a phone, fonts included.
- **The tool stays outside the repo.** What is committed:
  - the patch;
  - the exact parameters, the source frame and the tool's commit;
  - the MIT notice;
  
  all in `scripts/phone-loop/README.md`, so the loop can be rebuilt.

### 5.5 Playing it

`src/components/title/phone/loop/`: a pure decoder, unit-tested in Node, and a small client component.

- **Before the player runs.**
  - The page first shows a still: the loop's first frame as an image, at glyph-pixel size with `image-rendering:
    pixelated`.
  - The player draws that same frame first, so the switch from still to motion is an invisible hard cut.
  - Under Save-Data the still is not loaded either: the page is plain white.
- **When it starts.**
  - It fetches the loop only after the page has painted: after `load`, then an idle moment.
  - It doesn't fetch at all under `prefers-reduced-motion: reduce`, with Save-Data, or without `DecompressionStream`.
    In those cases the still stays.
- **How it draws.**
  - It runs on `requestAnimationFrame`, so it stops while the page is hidden. The frame comes from the clock
    (`floor(t × 12) mod 120`).
  - It draws only cells that are on screen, outside the clearings, and changed since the frame before.
- **Cost:**
  - p95 ≤ 6 ms per frame under 4× CPU throttle and ≤ 8 ms under 6× (*tune*), measured with Puppeteer;
  - frame times checked in the iOS Simulator.

## 6. The Terminal tile

- **Opening.**
  - Terminal opens the site's own shell full screen on the same page.
  - The page's content becomes the terminal, and the document is its scroller.
  - A history entry is pushed, so Back closes it. So does a "close" button in its title row.
- **It revives the tap-to-run terminal built on 2026-11-19** (`Session.tsx`, `Doc.tsx`, `Lines.tsx`, `reveal.ts` and
  `transcript.ts` at commit `dd93645`, retired from `/minimal` when it became nano), with the rules its research found
  for Safari:
  - The prompt is the last line of a normally scrolling document. Nothing is fixed at the bottom.
  - A row of command buttons sits above the prompt: what Tab would offer, narrowing as the line is typed.
  - Names in `ls` and commands in `help` are buttons. A file is read, a directory is listed.
  - A tapped command never focuses the prompt, so the keyboard comes up only if the visitor asks for it.
  - Full-screen programs (`work`, `cbonsai`, `claude`) take the prompt's place, with a quit button.
- **Opening state.** It opens on `neofetch` (rich, set as HTML) and the prompt, with the command row.
- **Text size.** Its text is 17 px or more, as the bar asks. The shell lays out to whatever columns that gives (about 36).
- **Loading.** The terminal's code is already in `/`'s bundle through the desktop title. The phone's view is loaded on
  first tap, so the title's first paint does not wait for it.

## 7. The bar (pinned in `e2e/site/phone.spec.ts`)

On the phone projects (iPhone 17 in WebKit, Pixel 7 in Chromium), upright:

- **Targets.** Every link and button on the title is at least 48 × 48 px, and every two are at least 8 px apart
  (border boxes). The four tiles' centres are in the lower half of the viewport.
- **Text.** Every visible word is 17 px or more.
- **Contrast.** Every word against its own ground is at least 4.5 : 1. The blurb and the small print are at least 7 : 1.
  Bright vermilion `#cf3f2b` is only in symbols.
- **Safe areas.** With the iPhone's insets emulated in Chromium, every target and word lies inside them.
- **Hover.** Nothing works only on hover: every `:hover` rule in the title's CSS sits inside `@media (hover: hover)`
  and has a `:focus-visible` or pressed twin. This is a unit test on the CSS.
- **Motion.**
  - With reduced motion, a tile's transitions are 0 s.
  - Neither reduced motion nor Save-Data fetches the loop, and the still frame shows.
- **Weight.** The loop is fetched only after first contentful paint. The loop file and the poster are under budget
  (5.4).
- **Plates.** The name, the blurb, the world link and the agents link each have an opaque white background. Every
  word's ground is white or the Read tile's ink, so contrast holds on any frame of the loop.
- **Terminal.**
  - The tile opens it full screen.
  - `help` and `ls` run from buttons; an `ls` name runs `cat`; a program's quit returns to the prompt.
  - Back closes it, and focus returns to the tile.

`npm run a11y` already holds `/` at a phone's width, in light and dark: the title stays white in both.

## 8. Presses

- **The tile.**
  - Each tile has a 4 px hard key edge (`box-shadow: 0 4px 0 ink`).
  - A press sets `data-down` from `pointerdown`, so the press shows at once even on iOS, where `:active` waits.
  - It goes down 4 px in 70 ms on `cubic-bezier(.3, 0, .5, 1)`.
  - On release (`pointerup`, `pointercancel`, or leaving the tile) it comes back on a spring written as CSS `linear()`:
    damping 0.5, 2.6 Hz, 500 ms, peaking 16 % past rest, about 0.6 px.
  - Safari has `linear()` only from iOS 17.2, so the spring is given first as a `cubic-bezier` overshoot and then
    overridden with `linear()` inside `@supports`.
- **The flower.** It turns vermilion while the tile is held: a hard cut, not a fade.
- **Keyboard.** Space or Enter press the same way. `:focus-visible` draws a 2 px ink outline 3 px out.
- **The world link and the agents link** press on the same curves, without the edge: 2 px down.
- **Reduced motion.** No transitions; the pressed state is instant.
- **Nothing fades anywhere.**

## 9. Left to the builder

- Exact tile height, the loop's paleness and its length are marked *tune*: judge them on renders.
- The landscape layout's details.
- How the terminal's revived files are split between `src/components/terminal/` (shared) and the phone's own folder.
- The deflate container: raw deflate through `DecompressionStream("deflate-raw")`, or `"deflate"` if WebKit's raw
  support is missing.
