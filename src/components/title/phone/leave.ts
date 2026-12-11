// Leaving the phone title: the tapped tile's ink grows to fill the screen in hard steps while the next page loads
// (spec 2026-12-10, section 0). These are the growth's pure parts; PhoneTitle.module.css draws it.

/** Three steps, 50 ms apart: the tile's box, then a third of the way, two thirds, and the whole screen at 150 ms. */
export const GROW_STEPS = 3;
export const GROW_MS = 150;

/** Where the growth starts: the tile's box as distances in from the viewport's edges, in CSS px. */
export interface Insets {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export function insetsOf(
  box: { top: number; right: number; bottom: number; left: number },
  width: number,
  height: number,
): Insets {
  const clamp = (v: number, max: number) => Math.min(max, Math.max(0, v));
  return {
    top: clamp(box.top, height),
    right: clamp(width - box.right, width),
    bottom: clamp(height - box.bottom, height),
    left: clamp(box.left, width),
  };
}

/** A plain tap or click: the primary button with no modifier, so it leaves this page rather than opening another. */
export function plainClick(e: {
  button: number;
  metaKey: boolean;
  ctrlKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
  defaultPrevented: boolean;
}): boolean {
  return e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && !e.defaultPrevented;
}
