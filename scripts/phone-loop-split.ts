// Splits a combined living-ascii loop into the still and the motion the phone title fetches.
//
//   node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON scripts/phone-loop-split.ts <combined.bin>

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { deflateRawSync, inflateRawSync } from "node:zlib";
import { splitLoop } from "../src/components/title/phone/loop/loop.ts";

const file = process.argv[2];
if (file === undefined) {
  throw new Error("usage: node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON scripts/phone-loop-split.ts <combined.bin>");
}

const inflated = inflateRawSync(readFileSync(file));
const { still, motion } = splitLoop(new Uint8Array(inflated.buffer, inflated.byteOffset, inflated.byteLength));
const stillPath = fileURLToPath(new URL("../public/title/loop-still.bin", import.meta.url));
const motionPath = fileURLToPath(new URL("../public/title/loop-motion.bin", import.meta.url));
mkdirSync(dirname(stillPath), { recursive: true });
const stillOut = deflateRawSync(still, { level: 9 });
const motionOut = deflateRawSync(motion, { level: 9 });
writeFileSync(stillPath, stillOut);
writeFileSync(motionPath, motionOut);
console.log(`public/title/loop-still.bin ${stillOut.length}`);
console.log(`public/title/loop-motion.bin ${motionOut.length}`);
