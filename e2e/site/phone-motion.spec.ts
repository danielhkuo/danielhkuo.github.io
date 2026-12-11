// The phone title's motion (spec 2026-12-10, section 0). The arrival plays on the first load in a tab and never
// again; reduced motion turns every transition and animation off; a tapped tile's growth is gone after Back; Space and
// Enter press a tile as a finger does.

import type { Page } from "@playwright/test";
import { expect, offline, test } from "../support";

const tile = (page: Page, id: string) => page.locator(`[data-side=phone] [data-tile=${id}]`);

/** The names of the animations running on the phone title. */
function animations(page: Page): Promise<string[]> {
  return page.evaluate(() =>
    document
      .getAnimations()
      .filter((a) => a.effect instanceof KeyframeEffect && a.effect.target?.closest("[data-side=phone]"))
      .map((a) => (a as CSSAnimation).animationName ?? ""),
  );
}

test.describe("the phone title's motion", { tag: "@phone" }, () => {
  test.beforeEach(async ({ page }) => {
    const size = page.viewportSize();
    test.skip(!size || size.width >= 700, "phones only");
    await offline(page);
  });

  test("the arrival plays on the first load in a tab, and not on the next", async ({ page }) => {
    await page.goto("/");
    expect(await animations(page)).toEqual(expect.arrayContaining([expect.stringContaining("slide-in"), expect.stringContaining("rise")]));
    await page.waitForTimeout(800);
    await page.reload();
    expect(await animations(page)).toEqual([]);
  });

  test("the title coming back after the terminal does not arrive again", async ({ page }) => {
    await page.goto("/");
    await page.waitForTimeout(900);
    await tile(page, "terminal").click();
    await expect(page.getByRole("region", { name: "Terminal" })).toBeVisible();
    await page.goBack();
    await expect(tile(page, "read")).toBeVisible();
    expect(await animations(page)).toEqual([]);
  });

  test("on the first load the world cuts in once the arrival has landed, not behind a moving plate", async ({ page }) => {
    await page.goto("/");
    const canvas = page.locator("[data-side=phone] canvas");
    // While the arrival plays the canvas stays hidden, however soon its still is drawn.
    await expect(page.locator("html")).toHaveAttribute("data-intro", "play");
    expect(await canvas.getAttribute("data-drawn")).toBeNull();
    await expect(page.locator("html")).not.toHaveAttribute("data-intro", "play", { timeout: 5_000 });
    await expect(canvas).toHaveAttribute("data-drawn", "");
  });

  test("a tapped tile's growth starts as the tile's own box, and fills the screen in three steps", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("html")).not.toHaveAttribute("data-intro", "play", { timeout: 5_000 });
    await page.route("**/minimal**", (route) => setTimeout(() => route.continue().catch(() => undefined), 5_000));
    const contact = tile(page, "contact");
    const box = await contact.boundingBox();
    const size = page.viewportSize();
    if (!box || !size) throw new Error("no box");
    await contact.click({ noWaitAfter: true });
    const growth = page.locator("[data-growth]");
    await expect(growth).toHaveCount(1);
    const clipAt = (t: number) =>
      growth.evaluate((el, t) => {
        for (const a of el.getAnimations()) {
          a.pause();
          a.currentTime = t;
        }
        return getComputedStyle(el).clipPath;
      }, t);
    // The clip's four insets, against the tile's box as insets from the screen's edges, to a tenth of a pixel.
    const insets = (clip: string) => [...clip.matchAll(/-?[\d.]+/g)].map((m) => Number(m[0]));
    const tileBox = [box.y, size.width - box.x - box.width, size.height - box.y - box.height, box.x];
    for (const t of [0, 49]) {
      const got = insets(await clipAt(t));
      expect(got, `at ${t} ms`).toHaveLength(4);
      got.forEach((v, i) => expect(Math.abs(v - tileBox[i]), `at ${t} ms, inset ${i}`).toBeLessThan(0.1));
    }
    expect(await clipAt(150)).toMatch(/^inset\(0(px)?\)$/);
  });

  test("with reduced motion nothing moves: no arrival, and presses have no transition", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    expect(await animations(page)).toEqual([]);
    const read = tile(page, "read");
    expect(await read.evaluate((el) => getComputedStyle(el).transitionDuration)).toBe("0s");
    await read.dispatchEvent("pointerdown");
    expect(await read.evaluate((el) => getComputedStyle(el).transform)).toBe("matrix(0.94, 0, 0, 0.94, 0, 0)");
  });

  test("a tapped tile's growth is gone when Back returns to the title", async ({ page }) => {
    await page.goto("/");
    await tile(page, "read").click();
    await expect(page).toHaveURL(/\/minimal$/);
    await page.goBack();
    await expect(tile(page, "read")).toBeVisible();
    await expect(page.locator("[data-growth]")).toHaveCount(0);
  });

  test("Space and Enter press a focused tile, and Space on a link opens it", async ({ page }) => {
    await page.goto("/");
    const projects = tile(page, "projects");
    await projects.focus();
    await page.keyboard.down("Enter");
    await expect(projects).toHaveAttribute("data-down", "");
    await page.keyboard.up("Enter");
    await expect(page).toHaveURL(/\/minimal#projects$/);
    await page.goBack();
    const contact = tile(page, "contact");
    await contact.focus();
    await page.keyboard.down(" ");
    await expect(contact).toHaveAttribute("data-down", "");
    await page.keyboard.up(" ");
    await expect(page).toHaveURL(/\/minimal#contact$/);
  });
});
