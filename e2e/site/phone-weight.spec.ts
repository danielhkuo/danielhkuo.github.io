// What the home page costs (spec 2026-12-10, section 0). On a phone, `/` fetches none of the desktop title's code,
// fonts or headshot, and stays within 300 KB before the loop's motion and 800 KB in all, text counted gzipped as
// GitHub Pages serves it. On a desktop the title is styled before its code arrives, and a window that opens narrow
// and then widens gets a desktop title that works.

import { gzipSync } from "node:zlib";
import { expect, offline, skipLesson, test } from "../support";

const TEXT = /javascript|css|html|json|text|svg|x-component/;
const MOTION = "/title/loop-motion.bin";

test("a phone fetches only the phone title, within its budgets", { tag: "@phone" }, async ({ page }) => {
  const size = page.viewportSize();
  test.skip(!size || size.width >= 700, "phones only");
  await offline(page);
  const fetched: { path: string; bytes: number }[] = [];
  page.on("response", async (res) => {
    try {
      const body = await res.body();
      const text = TEXT.test(res.headers()["content-type"] ?? "");
      fetched.push({ path: new URL(res.url()).pathname, bytes: text ? gzipSync(body).length : body.length });
    } catch {
      // A redirect or a cancelled fetch has no body to count.
    }
  });
  const motion = page.waitForResponse((r) => new URL(r.url()).pathname === MOTION, { timeout: 15_000 });
  await page.goto("/");
  await motion;
  await page.waitForTimeout(500);

  const paths = fetched.map((f) => f.path);
  expect(paths.filter((p) => p.endsWith(".woff2")), "web fonts").toEqual([]);
  expect(paths, "the desktop header's headshot").not.toContain("/headshot.webp");
  const kb = (list: readonly { bytes: number }[]) => list.reduce((sum, f) => sum + f.bytes, 0) / 1024;
  expect(kb(fetched.filter((f) => f.path !== MOTION)), "KB before the loop's motion").toBeLessThanOrEqual(300);
  expect(kb(fetched), "KB in all").toBeLessThanOrEqual(800);
});

test("a desktop's title is styled before any of its code runs", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();
  await page.goto("/");
  const title = page.locator("[data-title]");
  await expect(title).toBeVisible();
  // The title's own rule (title.module.css) holds it over the whole window: its stylesheet came with the HTML.
  expect(await title.evaluate((el) => getComputedStyle(el).position)).toBe("fixed");
  await context.close();
});

test("a window that opens narrow and then widens gets a desktop title that works", async ({ page }) => {
  await offline(page);
  await skipLesson(page);
  await page.setViewportSize({ width: 600, height: 800 });
  await page.goto("/?stats&time=noon&weather=clear");
  await expect(page.locator("[data-side=phone] h1")).toBeVisible();
  await page.setViewportSize({ width: 1280, height: 800 });
  // The title's code arrives and it settles as it does on a desktop load (title.spec.ts).
  await expect(page.locator("[data-title]")).toHaveAttribute("data-title", "title", { timeout: 30_000 });
  await expect(page.locator("[data-arrival]")).toHaveAttribute("data-arrived", "true", { timeout: 30_000 });
  // A click on the window makes the prompt live, which only the desktop title's code can do.
  await page.locator("header#about .nf-face-path").click();
  await expect(page.locator("header#about").getByRole("textbox", { name: "terminal input" })).toBeFocused();
});
