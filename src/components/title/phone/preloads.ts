// The home page's HTML holds both titles, and Next preloads the desktop's fonts and headshot for every visitor. After
// the build, those preloads get the desktop query as their `media`, so a phone never fetches them (spec 2026-12-10,
// section 0). scripts/phone-preloads.ts applies it to out/index.html.

/** Gives every font and image preload without a `media` of its own the `media` given. Returns the HTML and the count. */
export function gatePreloads(html: string, media: string): { html: string; gated: number } {
  let gated = 0;
  const out = html.replace(/<link\b[^>]*>/g, (tag) => {
    if (!/\brel="preload"/.test(tag) || !/\bas="(font|image)"/.test(tag) || /\bmedia=/.test(tag)) return tag;
    gated++;
    return tag.replace(/^<link\b/, `<link media="${media}"`);
  });
  return { html: out, gated };
}
