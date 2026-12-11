import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

test("the shell's CSS keeps the prompt in the document: no fixed or sticky bar, and nothing fades", () => {
  const css = readFileSync(new URL("./shell.module.css", import.meta.url), "utf8");
  assert.doesNotMatch(css, /opacity/);
  assert.doesNotMatch(css, /position:\s*(fixed|sticky)/);
  assert.match(css, /font-size:\s*17px/);
  assert.match(css, /min-height:\s*48px/);
  assert.match(css, /min-width:\s*48px/);
});
