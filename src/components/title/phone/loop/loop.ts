// The phone title's living-ascii loop, as inflated bytes.
//
// Header, little-endian: u16 cols, u16 rows, u16 frames, u8 fps, u8 glyphs. Then each glyph's mask, 5 x 7,
// row-major, 1 where the glyph is inked. Then each cell's colour, three bytes RGB. Then the glyphs: frame 0 is
// itself, and every later frame is (glyph - the previous frame's glyph) mod 256. A still is the header, the
// masks, the colours and frame 0. Motion is the later frames.

export const CELL_W = 5;
export const CELL_H = 7;
const CELL = CELL_W * CELL_H;

export interface Still {
  cols: number;
  rows: number;
  frames: number;
  fps: number;
  glyphs: number;
  masks: Uint8Array;
  colour: Uint8Array;
  first: Uint8Array;
}

/** A half-open rectangle of cells: [x0, x1) by [y0, y1). */
export interface Region {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

function readHeader(bytes: Uint8Array): Pick<Still, "cols" | "rows" | "frames" | "fps" | "glyphs"> {
  if (bytes.length < 8) throw new Error("loop: header is 8 bytes");
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  return {
    cols: view.getUint16(0, true),
    rows: view.getUint16(2, true),
    frames: view.getUint16(4, true),
    fps: bytes[6],
    glyphs: bytes[7],
  };
}

/** Bytes before the glyphs: header, masks and colours. */
function prefix(glyphs: number, cells: number): number {
  return 8 + glyphs * CELL + cells * 3;
}

export function readStill(bytes: Uint8Array): Still {
  const head = readHeader(bytes);
  const cells = head.cols * head.rows;
  const want = prefix(head.glyphs, cells) + cells;
  if (bytes.length !== want) throw new Error(`still: ${bytes.length} bytes, the header says ${want}`);
  let at = 8;
  const masks = bytes.subarray(at, (at += head.glyphs * CELL));
  const colour = bytes.subarray(at, (at += cells * 3));
  const first = bytes.subarray(at, at + cells);
  return { ...head, masks, colour, first };
}

/** Every frame's glyph per cell, frame 0 first, rebuilt by adding each delta to the frame before. */
export function readMotion(still: Still, bytes: Uint8Array): Uint8Array {
  const cells = still.cols * still.rows;
  const want = (still.frames - 1) * cells;
  if (bytes.length !== want) throw new Error(`motion: ${bytes.length} bytes, the header says ${want}`);
  const out = new Uint8Array(still.frames * cells);
  out.set(still.first);
  for (let frame = 1; frame < still.frames; frame++) {
    const from = (frame - 1) * cells;
    for (let i = 0; i < cells; i++) out[from + cells + i] = (out[from + i] + bytes[from + i]) & 255;
  }
  return out;
}

/** The combined file, as the variations shipped it, split into the still and the motion. */
export function splitLoop(combined: Uint8Array): { still: Uint8Array; motion: Uint8Array } {
  const head = readHeader(combined);
  const cells = head.cols * head.rows;
  const stillEnd = prefix(head.glyphs, cells) + cells;
  const want = stillEnd + (head.frames - 1) * cells;
  if (combined.length !== want) throw new Error(`loop: ${combined.length} bytes, the header says ${want}`);
  return { still: combined.subarray(0, stillEnd), motion: combined.subarray(stillEnd) };
}

const luma = (r: number, g: number, b: number) => 0.2126 * r + 0.7152 * g + 0.0722 * b;

function smooth(a: number, b: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

// living-ascii's solve (ascii.js): a cell's colour and how much of its glyph is ink become a stroke and a ground,
// in 0..255, unclamped. Writes six numbers into `out`, so a frame can reuse one buffer.
function solveInto(r: number, g: number, b: number, cover: number, out: Float64Array): void {
  const l = luma(r, g, b);
  const target = l * (0.82 + 0.17 * smooth(0.15, 0.7, l));
  const mx = Math.max(r, g, b, 1e-4);
  const hr = r / mx;
  const hg = g / mx;
  const hb = b / mx;
  const boost = 2 - 0.7 * smooth(0.2, 0.7, l);
  const gv = Math.min(Math.min(1, mx * boost), target / Math.max(cover * Math.max(luma(hr, hg, hb), 1e-4), 1e-4));
  let ir = hr * gv;
  let ig = hg * gv;
  let ib = hb * gv;
  const shoulder = 0.35 * smooth(0.75, 1, gv);
  const li = luma(ir, ig, ib);
  ir += (li * 1.04 - ir) * shoulder;
  ig += (li - ig) * shoulder;
  ib += (li * 0.82 - ib) * shoulder;
  const lg = luma(ir, ig, ib);
  const glow =
    cover < 0.999 ? Math.min(Math.max((target - cover * lg) / ((1 - cover) * Math.max(l, 1e-4)), 0), 1 / mx) : 0;
  out[0] = ir * 255;
  out[1] = ig * 255;
  out[2] = ib * 255;
  out[3] = r * glow * 255;
  out[4] = g * glow * 255;
  out[5] = b * glow * 255;
}

/** The stroke's colour and the ground's, six numbers in 0..255, unclamped. */
export function solve(r: number, g: number, b: number, cover: number): readonly number[] {
  const out = new Float64Array(6);
  solveInto(r, g, b, cover, out);
  return [out[0], out[1], out[2], out[3], out[4], out[5]];
}

function channel(v: number): number {
  return Math.min(255, Math.max(0, Math.round(v)));
}

/** Packed RGBA, little-endian in memory: 0xAABBGGRR. */
function pack(r: number, g: number, b: number): number {
  return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
}

/**
 * Paints cells into `rgba` (cols * 5 pixels wide). A cell keeps the glyph it was drawn with, starting as none, so
 * a call paints only cells whose glyph changed, that lie in the region, and that `skip` (one byte a cell, non-zero
 * for a cell hidden under something opaque) leaves out. Cells left out stay for later.
 */
export function painter(
  still: Still,
  rgba: Uint8ClampedArray,
): { paint(frame: Uint8Array, region?: Region, skip?: Uint8Array): number } {
  const cells = still.cols * still.rows;
  const masks = still.masks;
  const colour = still.colour;
  const glyphs = still.glyphs;
  const covers = new Float64Array(glyphs);
  for (let g = 0; g < glyphs; g++) {
    let inked = 0;
    const at = g * CELL;
    for (let k = 0; k < CELL; k++) if (masks[at + k]) inked++;
    covers[g] = inked / CELL;
  }
  // A glyph index is at most 254, so 255 means the cell has not been drawn.
  const drawn = new Uint8Array(cells).fill(255);
  const pixels = new Uint32Array(rgba.buffer, rgba.byteOffset, rgba.byteLength >>> 2);
  const pitch = still.cols * CELL_W;
  const solved = new Float64Array(6);
  const cols = still.cols;
  const rows = still.rows;

  return {
    paint(frame: Uint8Array, region?: Region, skip?: Uint8Array): number {
      const x0 = Math.max(0, region ? region.x0 : 0);
      const y0 = Math.max(0, region ? region.y0 : 0);
      const x1 = Math.min(cols, region ? region.x1 : cols);
      const y1 = Math.min(rows, region ? region.y1 : rows);
      let painted = 0;
      for (let row = y0; row < y1; row++) {
        for (let col = x0; col < x1; col++) {
          const i = row * cols + col;
          const glyph = frame[i];
          if (glyph === drawn[i] || glyph >= glyphs || (skip !== undefined && skip[i] !== 0)) continue;
          const c = i * 3;
          solveInto(colour[c] / 255, colour[c + 1] / 255, colour[c + 2] / 255, covers[glyph], solved);
          const stroke = pack(channel(solved[0]), channel(solved[1]), channel(solved[2]));
          const ground = pack(channel(solved[3]), channel(solved[4]), channel(solved[5]));
          const maskAt = glyph * CELL;
          let p = row * CELL_H * pitch + col * CELL_W;
          for (let y = 0; y < CELL_H; y++) {
            const m = maskAt + y * CELL_W;
            for (let x = 0; x < CELL_W; x++) pixels[p + x] = masks[m + x] ? stroke : ground;
            p += pitch;
          }
          drawn[i] = glyph;
          painted++;
        }
      }
      return painted;
    },
  };
}

/** A box in CSS px. */
export interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/**
 * The cells of a canvas that a viewport `width` by `height` shows. The canvas's top left is at (`left`, `top`), and a
 * glyph pixel is `px` CSS px.
 */
export function visibleRegion(left: number, top: number, width: number, height: number, cols: number, rows: number, px: number): Region {
  const cw = CELL_W * px;
  const ch = CELL_H * px;
  return {
    x0: Math.max(0, Math.floor(-left / cw)),
    y0: Math.max(0, Math.floor(-top / ch)),
    x1: Math.min(cols, Math.ceil((width - left) / cw)),
    y1: Math.min(rows, Math.ceil((height - top) / ch)),
  };
}

/**
 * The cells hidden under opaque boxes, one byte a cell: those wholly inside a box, less `margin` cells all round, so
 * a box that shrinks a little (a pressed tile) never shows a cell left unpainted. Boxes are relative to the canvas's
 * top left, and a glyph pixel is `px` CSS px.
 */
export function coverMask(boxes: readonly Box[], cols: number, rows: number, px: number, margin: number): Uint8Array {
  const mask = new Uint8Array(cols * rows);
  const cw = CELL_W * px;
  const ch = CELL_H * px;
  for (const box of boxes) {
    const x0 = Math.max(0, Math.ceil(box.left / cw) + margin);
    const y0 = Math.max(0, Math.ceil(box.top / ch) + margin);
    const x1 = Math.min(cols, Math.floor(box.right / cw) - margin);
    const y1 = Math.min(rows, Math.floor(box.bottom / ch) - margin);
    for (let y = y0; y < y1; y++) mask.fill(1, y * cols + x0, y * cols + Math.max(x0, x1));
  }
  return mask;
}
