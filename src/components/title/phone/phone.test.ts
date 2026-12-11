import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { TEXT_PAGE } from "../../../lib/site-content.ts";
import { PHONE_QUERY } from "./phone.ts";
import { COPY, MINIMAL_PAGE, TILES } from "./copy.ts";
import { insetsOf, plainClick } from "./leave.ts";

test("the switch's CSS uses the phone query, and hides the other side with display: none", () => {
  const css = readFileSync(new URL("./PhoneSwitch.module.css", import.meta.url), "utf8");
  assert.ok(css.includes(`@media ${PHONE_QUERY} {`), "the media query matches PHONE_QUERY");
  // Outside the query the phone side is display: none; inside it the desktop side is.
  assert.match(css, /\.phone \{\s*display: none;/);
  assert.match(css, /@media[^{]+\{[\s\S]*\.desk \{\s*display: none;/);
  // The desktop side is display: contents, so the page lays out exactly as it did without the switch.
  assert.match(css, /\.desk \{\s*display: contents;/);
});

test("the four tiles: Read leads to the minimal version, Projects and Contact to its sections, Terminal opens here", () => {
  assert.deepEqual(TILES.map((t) => t.label), ["Read", "Projects", "Contact", "Terminal"]);
  assert.equal(TILES[0].href, MINIMAL_PAGE);
  // The page itself, not the old address that forwards to it.
  assert.equal(MINIMAL_PAGE, TEXT_PAGE);
  assert.equal(TILES[1].href, `${MINIMAL_PAGE}#projects`);
  assert.equal(TILES[2].href, `${MINIMAL_PAGE}#contact`);
  assert.equal(TILES[3].href, null);
  assert.deepEqual(TILES.filter((t) => t.main).map((t) => t.id), ["read"]);
});

test("the owner's words: blurb G, the world link's three lines and the agents link", () => {
  assert.equal(
    COPY.blurb,
    "Hi, I'm Daniel. I study computer science at Rice and build AI products, self-hosted systems, and tools for developers.",
  );
  assert.deepEqual(
    [COPY.world.label, COPY.world.line, COPY.world.small, COPY.world.href],
    ["Launch the world", "Open the interactive portfolio game", "Wi-Fi connection recommended", "/world"],
  );
  assert.deepEqual([COPY.agents.label, COPY.agents.href], ["agents.md, for AI", "/agents.md"]);
});

test("the growth starts from the tile's box, clamped to the screen", () => {
  assert.deepEqual(insetsOf({ top: 500, right: 190, bottom: 608, left: 16 }, 402, 874), {
    top: 500,
    right: 212,
    bottom: 266,
    left: 16,
  });
  assert.deepEqual(insetsOf({ top: -20, right: 500, bottom: 900, left: -5 }, 402, 874), {
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  });
});

test("only a plain primary click leaves with a growth", () => {
  const click = { button: 0, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false, defaultPrevented: false };
  assert.equal(plainClick(click), true);
  assert.equal(plainClick({ ...click, metaKey: true }), false);
  assert.equal(plainClick({ ...click, button: 1 }), false);
  assert.equal(plainClick({ ...click, defaultPrevented: true }), false);
});

test("the phone title's CSS never fades: no opacity in a transition or a keyframe", () => {
  const css = readFileSync(new URL("./PhoneTitle.module.css", import.meta.url), "utf8");
  assert.doesNotMatch(css, /opacity/);
  assert.doesNotMatch(css, /transition[^;]*\ball\b/);
});
