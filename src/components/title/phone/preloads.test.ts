import assert from "node:assert/strict";
import { test } from "node:test";
import { DESK_QUERY } from "./phone.ts";
import { gatePreloads } from "./preloads.ts";

const HEAD = [
  '<link rel="preload" href="/_next/static/media/a.woff2" as="font" crossorigin="" type="font/woff2"/>',
  '<link rel="preload" as="image" href="/headshot.webp"/>',
  '<link rel="preload" as="script" fetchPriority="low" href="/_next/static/chunks/x.js"/>',
  '<link rel="stylesheet" href="/_next/static/chunks/y.css" data-precedence="next"/>',
  '<link rel="preload" href="/title/loop-still.bin" as="fetch" crossorigin="anonymous" media="(max-width: 699px)"/>',
  '<link rel="preload" as="image" href="/b.webp" media="(min-width: 1px)"/>',
].join("");

test("font and image preloads get the desktop query; scripts, stylesheets and links with a media of their own do not", () => {
  const { html, gated } = gatePreloads(HEAD, DESK_QUERY);
  assert.equal(gated, 2);
  assert.ok(html.includes(`<link media="${DESK_QUERY}" rel="preload" href="/_next/static/media/a.woff2"`));
  assert.ok(html.includes(`<link media="${DESK_QUERY}" rel="preload" as="image" href="/headshot.webp"/>`));
  assert.ok(html.includes('<link rel="preload" as="script" fetchPriority="low" href="/_next/static/chunks/x.js"/>'));
  assert.ok(html.includes('<link rel="stylesheet" href="/_next/static/chunks/y.css" data-precedence="next"/>'));
  assert.ok(html.includes('media="(max-width: 699px)"/>'));
  assert.ok(html.includes('<link rel="preload" as="image" href="/b.webp" media="(min-width: 1px)"/>'));
});

test("gating twice changes nothing more", () => {
  const once = gatePreloads(HEAD, DESK_QUERY).html;
  const twice = gatePreloads(once, DESK_QUERY);
  assert.equal(twice.gated, 0);
  assert.equal(twice.html, once);
});

test("the desktop query is the phone query turned round", () => {
  // Every clause is wide; the phone query's sideways clause (coarse and short) is excluded by either of the others.
  assert.ok(DESK_QUERY.split(", ").every((clause) => clause.startsWith("(min-width: 700px) and ")));
  assert.match(DESK_QUERY, /\(min-height: 500px\)/);
  assert.match(DESK_QUERY, /\(pointer: fine\)/);
  assert.match(DESK_QUERY, /\(pointer: none\)/);
});
