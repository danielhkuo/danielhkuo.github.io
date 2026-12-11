import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { test } from "node:test";
import { inflateRawSync } from "node:zlib";
import { CELL_H, CELL_W, coverMask, painter, readMotion, readStill, solve, splitLoop, visibleRegion } from "./loop.ts";

// A tiny loop to test against: 3 × 2 cells, 4 frames at 12 fps, 3 glyphs. Glyph 0 is blank, glyph 1 inks the cell's
// top-left pixel, glyph 2 inks its whole top row.
const COLS = 3;
const ROWS = 2;
const N = COLS * ROWS;
const FRAMES = [
  [0, 1, 2, 0, 1, 2],
  [1, 1, 2, 0, 1, 2],
  [1, 2, 2, 2, 1, 0],
  [0, 1, 2, 0, 1, 1],
];
const MASKS = new Uint8Array(3 * 35);
MASKS[1 * 35 + 0] = 1;
for (let x = 0; x < 5; x++) MASKS[2 * 35 + x] = 1;
const COLOUR = Uint8Array.from([255, 255, 255, 51, 128, 77, 230, 217, 179, 13, 26, 102, 0, 0, 0, 128, 128, 128]);

function header(frames: number): number[] {
  return [COLS, 0, ROWS, 0, frames, 0, 12, 3];
}

/** The loop as the variations shipped it, inflated: header, masks, colours, then every frame as a delta. */
function combined(): Uint8Array {
  const cells: number[] = [];
  FRAMES.forEach((f, i) => f.forEach((g, k) => cells.push(i === 0 ? g : (g - FRAMES[i - 1][k] + 256) & 255)));
  return Uint8Array.from([...header(FRAMES.length), ...MASKS, ...COLOUR, ...cells]);
}

/** The still file, inflated: header, masks, colours, frame 0. */
function still(): Uint8Array {
  return Uint8Array.from([...header(FRAMES.length), ...MASKS, ...COLOUR, ...FRAMES[0]]);
}

/** The motion file, inflated: frames 1 on, each as its difference from the frame before, mod 256. */
function motion(): Uint8Array {
  const cells: number[] = [];
  for (let i = 1; i < FRAMES.length; i++) FRAMES[i].forEach((g, k) => cells.push((g - FRAMES[i - 1][k] + 256) & 255));
  return Uint8Array.from(cells);
}

test("readStill reads the header, the glyph masks, the colours and the first frame", () => {
  const s = readStill(still());
  assert.deepEqual(
    { cols: s.cols, rows: s.rows, frames: s.frames, fps: s.fps, glyphs: s.glyphs },
    { cols: COLS, rows: ROWS, frames: 4, fps: 12, glyphs: 3 },
  );
  assert.deepEqual([...s.masks], [...MASKS]);
  assert.deepEqual([...s.colour], [...COLOUR]);
  assert.deepEqual([...s.first], FRAMES[0]);
});

test("readStill refuses a file shorter than its header says", () => {
  assert.throws(() => readStill(still().subarray(0, 20)));
});

test("readMotion gives every frame's glyphs, frame 0 first, rebuilt from the deltas", () => {
  const cells = readMotion(readStill(still()), motion());
  assert.equal(cells.length, FRAMES.length * N);
  FRAMES.forEach((f, i) => assert.deepEqual([...cells.subarray(i * N, (i + 1) * N)], f, `frame ${i}`));
});

test("readMotion refuses a motion file of the wrong length", () => {
  assert.throws(() => readMotion(readStill(still()), motion().subarray(1)));
});

test("splitLoop turns the shipped single file into the still and the motion", () => {
  const { still: s, motion: m } = splitLoop(combined());
  assert.deepEqual([...s], [...still()]);
  assert.deepEqual([...m], [...motion()]);
});

test("solve is living-ascii's colour solve: the stroke's colour and the ground's, 0 to 255", () => {
  const near = (got: readonly number[], want: number[]) =>
    want.forEach((w, i) => assert.ok(Math.abs(got[i] - w) < 0.01, `channel ${i}: ${got[i]} vs ${w}`));
  near(solve(0.2, 0.5, 0.3, 12 / 35), [100.924, 213.387, 133.384, 24.673, 61.681, 37.009]);
  near(solve(0.9, 0.85, 0.7, 6 / 35), [253.393, 240.813, 198.02, 221.537, 209.23, 172.307]);
  near(solve(0.05, 0.1, 0.4, 20 / 35), [18.296, 36.593, 146.37, 0, 0, 0]);
  near(solve(1, 1, 1, 1), [255.968, 252.45, 236.62, 0, 0, 0]);
  near(solve(0, 0, 0, 0.5), [0, 0, 0, 0, 0, 0]);
});

test("the painter draws each cell's glyph in its stroke and ground colours, opaque", () => {
  const s = readStill(still());
  const width = COLS * CELL_W;
  const rgba = new Uint8ClampedArray(width * ROWS * CELL_H * 4);
  painter(s, rgba).paint(Uint8Array.from(FRAMES[1]));
  const px = (x: number, y: number) => [...rgba.subarray((y * width + x) * 4, (y * width + x) * 4 + 4)];
  // Cell 1 (glyph 1, colour 51 128 77): its top-left pixel is the stroke, the pixel beside it the ground.
  const c = solve(51 / 255, 128 / 255, 77 / 255, 1 / 35);
  const round = (v: number) => Math.min(255, Math.max(0, Math.round(v)));
  assert.deepEqual(px(5, 0), [round(c[0]), round(c[1]), round(c[2]), 255]);
  assert.deepEqual(px(6, 0), [round(c[3]), round(c[4]), round(c[5]), 255]);
  // Every pixel of every cell is painted and opaque.
  for (let i = 3; i < rgba.length; i += 4) assert.equal(rgba[i], 255);
});

test("the painter paints only cells whose glyph changed, and says how many", () => {
  const s = readStill(still());
  const rgba = new Uint8ClampedArray(COLS * CELL_W * ROWS * CELL_H * 4);
  const p = painter(s, rgba);
  assert.equal(p.paint(Uint8Array.from(FRAMES[0])), N);
  assert.equal(p.paint(Uint8Array.from(FRAMES[0])), 0);
  assert.equal(p.paint(Uint8Array.from(FRAMES[1])), 1);
  assert.equal(p.paint(Uint8Array.from(FRAMES[2])), 3);
});

test("the painter leaves cells outside its region for later, and paints them once they are in it", () => {
  const s = readStill(still());
  const rgba = new Uint8ClampedArray(COLS * CELL_W * ROWS * CELL_H * 4);
  const p = painter(s, rgba);
  // Only the first column: two cells.
  assert.equal(p.paint(Uint8Array.from(FRAMES[0]), { x0: 0, y0: 0, x1: 1, y1: ROWS }), 2);
  assert.equal(rgba[(0 * COLS * CELL_W + CELL_W) * 4 + 3], 0, "cell 1 is not painted yet");
  // The whole grid: the four cells left out before, and nothing twice.
  assert.equal(p.paint(Uint8Array.from(FRAMES[0])), 4);
});

test("the painter leaves cells it is told to skip, and paints them once they are not", () => {
  const s = readStill(still());
  const rgba = new Uint8ClampedArray(COLS * CELL_W * ROWS * CELL_H * 4);
  const p = painter(s, rgba);
  const skip = new Uint8Array(N);
  skip[1] = 1;
  skip[4] = 1;
  assert.equal(p.paint(Uint8Array.from(FRAMES[0]), undefined, skip), N - 2);
  assert.equal(p.paint(Uint8Array.from(FRAMES[0])), 2);
});

test("the visible region: the cells a viewport shows of a canvas set partly off it", () => {
  // The shipped grid, 450 x 924 glyph px at 1 CSS px each, on a 402 x 874 screen, as the page places it.
  assert.deepEqual(visibleRegion(-24, -20, 402, 874, 90, 132, 1), { x0: 4, y0: 2, x1: 86, y1: 128 });
  // At 2 CSS px a glyph pixel the cells are 10 x 14.
  assert.deepEqual(visibleRegion(0, 0, 100, 140, 90, 132, 2), { x0: 0, y0: 0, x1: 10, y1: 10 });
});

test("the cover mask holds the cells wholly under a box, less a margin", () => {
  // A 10 x 10 grid of 5 x 7 cells; a box from (10, 14) to (40, 56) wholly holds cells x 2..7, y 2..7.
  const mask = coverMask([{ left: 10, top: 14, right: 40, bottom: 56 }], 10, 10, 1, 0);
  const at = (x: number, y: number) => mask[y * 10 + x];
  assert.equal(at(2, 2), 1);
  assert.equal(at(7, 7), 1);
  assert.equal(at(1, 2), 0);
  assert.equal(at(8, 7), 0);
  assert.equal([...mask].filter(Boolean).length, 36);
  // A cell's width in from each side.
  const inner = coverMask([{ left: 10, top: 14, right: 40, bottom: 56 }], 10, 10, 1, 1);
  assert.equal([...inner].filter(Boolean).length, 16);
  // A box narrower than its margins hides nothing.
  assert.equal([...coverMask([{ left: 10, top: 14, right: 20, bottom: 28 }], 10, 10, 1, 2)].filter(Boolean).length, 0);
});

test("the shipped loop: 90 × 132 cells, 96 frames at 12 fps, a still within 60 KB and motion within 450 KB", () => {
  const stillFile = new URL("../../../../../public/title/loop-still.bin", import.meta.url);
  const motionFile = new URL("../../../../../public/title/loop-motion.bin", import.meta.url);
  assert.ok(statSync(stillFile).size <= 60 * 1024, `still: ${statSync(stillFile).size} bytes`);
  assert.ok(statSync(motionFile).size <= 450 * 1024, `motion: ${statSync(motionFile).size} bytes`);
  const s = readStill(new Uint8Array(inflateRawSync(readFileSync(stillFile))));
  assert.deepEqual([s.cols, s.rows, s.frames, s.fps], [90, 132, 96, 12]);
  const cells = readMotion(s, new Uint8Array(inflateRawSync(readFileSync(motionFile))));
  assert.equal(cells.length, 96 * 90 * 132);
  assert.ok(cells.every((g) => g < s.glyphs), "every glyph is in the atlas");
});
