// After `next build`: gives the home page's font and image preloads the desktop query, so a phone fetches none of the
// desktop title's fonts or its headshot (src/components/title/phone/preloads.ts). Runs as npm's postbuild.

import { readFileSync, writeFileSync } from "node:fs";
import { DESK_QUERY } from "../src/components/title/phone/phone.ts";
import { gatePreloads } from "../src/components/title/phone/preloads.ts";

const file = new URL("../out/index.html", import.meta.url);
const { html, gated } = gatePreloads(readFileSync(file, "utf8"), DESK_QUERY);
writeFileSync(file, html);
console.log(`phone-preloads: ${gated} preload(s) on / kept for desktops`);
