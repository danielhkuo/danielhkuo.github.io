"use client";

// The living-ascii loop behind the phone title (spec 2026-12-10, sections 0, 5.2 and 5.5). It was rendered offline
// with living-ascii (https://github.com/yusen-dev/living-ascii, MIT, © 2026 Yusen) from a frame of the site's world;
// the colour solve in loop.ts is ported from its ascii.js.
//
// The still is the loop's first frame, drawn from a 38 KB file; on the first load in a tab it cuts in once the
// title's arrival has landed. The motion, frames 1 to 95, comes after `load` and a quiet second, and never under
// reduced motion. With Save-Data, or without DecompressionStream, neither is fetched
// and the page is white behind its plates. Nothing is fetched where the phone title is not on screen (a desktop holds
// it hidden). The player paints only changed cells that the screen shows and the plates leave bare, wakes once per loop
// frame, and stops while the page is hidden.

import { useEffect, useRef } from "react";
import { PHONE_QUERY } from "../phone";
import { CELL_H, CELL_W, coverMask, painter, readMotion, readStill, visibleRegion, type Still } from "./loop";
import styles from "./PhoneLoop.module.css";

const STILL = "/title/loop-still.bin";
const MOTION = "/title/loop-motion.bin";
/** After `load`, how long the page stays quiet before the motion is fetched. */
const QUIET_MS = 1000;
/** Cells kept painted inside each plate's edge, so a pressed tile's shrinking never shows a stale cell. */
const MARGIN = 2;

async function inflated(url: string): Promise<Uint8Array> {
  const res = await fetch(url);
  if (!res.ok || !res.body) throw new Error(`${url}: ${res.status}`);
  const stream = res.body.pipeThrough(new DecompressionStream("deflate-raw"));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

// Read once a page: the title mounts again when the terminal closes.
let stillOnce: Promise<Still> | null = null;
let framesOnce: Promise<Uint8Array> | null = null;
const getStill = () => (stillOnce ??= inflated(STILL).then(readStill));
const getFrames = (still: Still) => (framesOnce ??= inflated(MOTION).then((bytes) => readMotion(still, bytes)));

/** Whether this browser may have the loop at all. */
function allowed(): boolean {
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
  return typeof DecompressionStream !== "undefined" && !saveData;
}

// On a phone the still is fetched as soon as this code runs, before the page hydrates.
if (typeof window !== "undefined" && allowed() && window.matchMedia(PHONE_QUERY).matches) void getStill().catch(() => undefined);

/** Resolves after `load` and a quiet second; never, once `signal` aborts. */
function quiet(signal: AbortSignal): Promise<void> {
  return new Promise((resolve) => {
    let timer = 0;
    const wait = () => {
      timer = window.setTimeout(resolve, QUIET_MS);
    };
    if (document.readyState === "complete") wait();
    else window.addEventListener("load", wait, { once: true, signal });
    signal.addEventListener("abort", () => window.clearTimeout(timer), { once: true });
  });
}

type Painter = ReturnType<typeof painter>;

/**
 * Shows the drawn canvas with a hard cut: at once, or, while the title is still arriving (the head script's
 * data-intro), once its last plate has landed, so the world appears once and never behind a moving plate.
 */
function reveal(canvas: HTMLCanvasElement, signal: AbortSignal): void {
  const html = document.documentElement;
  const show = () => {
    canvas.dataset.drawn = "";
  };
  if (html.dataset.intro !== "play") {
    show();
    return;
  }
  const watch = new MutationObserver(() => {
    if (html.dataset.intro === "play") return;
    watch.disconnect();
    show();
  });
  watch.observe(html, { attributes: true, attributeFilter: ["data-intro"] });
  signal.addEventListener("abort", () => watch.disconnect(), { once: true });
}

/** CSS px to a glyph pixel: whole device pixels, and the fewest that cover the screen (two or more held sideways). */
function scaleFor(cols: number, rows: number): number {
  const dpr = window.devicePixelRatio || 1;
  const base = Math.max(1, Math.round(dpr)) / dpr;
  const times = Math.max(
    1,
    Math.ceil(window.innerWidth / (cols * CELL_W * base)),
    Math.ceil(window.innerHeight / (rows * CELL_H * base)),
  );
  return times * base;
}

/**
 * Plays `frames` on `canvas` from its clock, through the painter that drew the still into `image`; `scale` holds the
 * CSS px to a glyph pixel. Returns a function that stops it, and one that reads the layout again.
 */
function play(
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  image: ImageData,
  paint: Painter,
  still: Still,
  frames: Uint8Array,
  scale: { px: number },
): { stop: () => void; measure: () => void } {
  const n = still.cols * still.rows;

  // What the screen shows of the canvas, and what the plates hide: read again when the layout changes.
  let region = visibleRegion(0, 0, 0, 0, still.cols, still.rows, scale.px);
  let skip: Uint8Array = new Uint8Array(n);
  const measure = () => {
    const px = scale.px;
    const at = canvas.getBoundingClientRect();
    region = visibleRegion(at.left, at.top, window.innerWidth, window.innerHeight, still.cols, still.rows, px);
    const plates = [...document.querySelectorAll<HTMLElement>("[data-plate]")]
      .filter((el) => el.getClientRects().length > 0)
      .map((el) => {
        const box = el.getBoundingClientRect();
        return { left: box.left - at.left, top: box.top - at.top, right: box.right - at.left, bottom: box.bottom - at.top };
      });
    skip = coverMask(plates, still.cols, still.rows, px, MARGIN);
  };
  measure();

  const start = performance.now();
  let shown = 0;
  let timer = 0;
  let raf = 0;
  const frameAt = (now: number) => Math.floor(((now - start) / 1000) * still.fps) % still.frames;
  const draw = () => {
    raf = 0;
    const frame = frameAt(performance.now());
    if (frame !== shown) {
      shown = frame;
      if (paint.paint(frames.subarray(frame * n, (frame + 1) * n), region, skip) > 0) {
        const x = region.x0 * CELL_W;
        const y = region.y0 * CELL_H;
        ctx.putImageData(image, 0, 0, x, y, region.x1 * CELL_W - x, region.y1 * CELL_H - y);
      }
    }
    next();
  };
  // One wake per loop frame. requestAnimationFrame does not run while the page is hidden, so neither does a draw.
  const next = () => {
    const t = ((performance.now() - start) / 1000) * still.fps;
    timer = window.setTimeout(() => {
      if (raf === 0) raf = requestAnimationFrame(draw);
    }, ((Math.floor(t) + 1 - t) * 1000) / still.fps);
  };
  next();
  return {
    stop: () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(raf);
    },
    measure,
  };
}

export default function PhoneLoop() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !allowed()) return;
    const ended = new AbortController();
    let gone = false;
    let playing: ReturnType<typeof play> | null = null;
    const scale = { px: 1 };
    // Sized to the screen again when it turns or resizes.
    const fit = () => {
      scale.px = scaleFor(canvas.width / CELL_W, canvas.height / CELL_H);
      canvas.style.setProperty("--w", `${canvas.width * scale.px}px`);
      canvas.style.setProperty("--h", `${canvas.height * scale.px}px`);
      playing?.measure();
    };

    const run = async () => {
      const still = await getStill();
      if (gone) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      canvas.width = still.cols * CELL_W;
      canvas.height = still.rows * CELL_H;
      fit();
      window.addEventListener("resize", fit, { signal: ended.signal });
      const image = ctx.createImageData(canvas.width, canvas.height);
      const paint = painter(still, image.data);
      paint.paint(still.first);
      ctx.putImageData(image, 0, 0);
      reveal(canvas, ended.signal);
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      await quiet(ended.signal);
      if (gone) return;
      const frames = await getFrames(still);
      if (gone) return;
      playing = play(canvas, ctx, image, paint, still, frames, scale);
    };

    // Only where the title is on screen: a desktop holds it hidden, until a narrow window makes it the one shown.
    const query = window.matchMedia(PHONE_QUERY);
    const begin = () => {
      if (canvas.getClientRects().length === 0) return false;
      query.removeEventListener("change", change);
      void run().catch(() => undefined);
      return true;
    };
    const change = () => void begin();
    if (!begin()) query.addEventListener("change", change, { signal: ended.signal });

    // Every listener above ends with the signal.
    return () => {
      gone = true;
      ended.abort();
      playing?.stop();
    };
  }, []);

  return (
    <div className={styles.loop} aria-hidden="true">
      <canvas ref={ref} className={styles.canvas} />
    </div>
  );
}
