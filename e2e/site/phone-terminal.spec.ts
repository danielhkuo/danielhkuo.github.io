// The phone title's Terminal tile (spec 2026-12-10, sections 6 and 7): the site's own shell, full screen on the same
// page, run by tapping. It opens on neofetch and the prompt, with a row of suggestions; help and ls run from buttons,
// a name in ls's output runs cat, a full-screen program quits back to the prompt, and Back or Close shuts it with the
// focus back on the tile.

import type { Page } from "@playwright/test";
import { expect, offline, test } from "../support";

function terminal(page: Page) {
  return page.getByRole("region", { name: "Terminal" });
}

async function open(page: Page) {
  await offline(page);
  await page.goto("/");
  await page.locator("[data-side=phone] [data-tile=terminal]").click();
  await expect(terminal(page)).toBeVisible();
}

test.describe("the phone's terminal", { tag: "@phone" }, () => {
  test.beforeEach(({ page }) => {
    const size = page.viewportSize();
    test.skip(!size || size.width >= 700, "phones only");
  });

  test("Terminal opens the shell full screen, on neofetch and the prompt", async ({ page }) => {
    await open(page);
    const box = await terminal(page).boundingBox();
    expect(box?.width).toBeGreaterThanOrEqual((page.viewportSize()?.width ?? 0) - 1);
    // The title's tiles are gone while it is open.
    await expect(page.locator("[data-side=phone] [data-tile=read]")).toBeHidden();
    await expect(terminal(page).getByText("daniel@portfolio").first()).toBeVisible();
    await expect(terminal(page).getByRole("textbox")).toBeVisible();
    await expect(terminal(page).getByRole("toolbar", { name: "Suggestions" })).toBeVisible();
  });

  test("help and ls run from buttons, and a tapped command leaves the keyboard down", async ({ page }) => {
    await open(page);
    const offers = terminal(page).getByRole("toolbar", { name: "Suggestions" });
    await offers.getByRole("button", { name: "help", exact: true }).click();
    await expect(terminal(page).getByText("help", { exact: true }).last()).toBeVisible();
    await expect(terminal(page).getByRole("textbox")).not.toBeFocused();
    const before = await terminal(page).getByRole("button").count();
    await offers.getByRole("button", { name: "ls", exact: true }).click();
    // ls sets its names as buttons.
    await expect.poll(() => terminal(page).getByRole("button").count()).toBeGreaterThan(before);
    await expect(terminal(page).getByRole("textbox")).not.toBeFocused();
  });

  test("a name in ls's output runs cat on it", async ({ page }) => {
    await open(page);
    await terminal(page).getByRole("toolbar", { name: "Suggestions" }).getByRole("button", { name: "ls", exact: true }).click();
    const name = terminal(page).locator("[data-ls-name]").filter({ hasNotText: /\/$/ }).first();
    await expect(name).toBeVisible();
    const file = (await name.textContent())?.trim() ?? "";
    await name.click();
    await expect(terminal(page).getByText(`cat ${file}`).last()).toBeVisible();
  });

  test("a full-screen program's quit returns to the prompt", async ({ page }) => {
    await open(page);
    const prompt = terminal(page).getByRole("textbox");
    await prompt.fill("cbonsai");
    await prompt.press("Enter");
    const quit = terminal(page).getByRole("button", { name: /^quit/ });
    await expect(quit).toBeVisible();
    await quit.click();
    await expect(terminal(page).getByRole("textbox")).toBeVisible();
  });

  test("Back closes it, and the focus returns to the tile", async ({ page }) => {
    await open(page);
    await page.goBack();
    await expect(terminal(page)).toHaveCount(0);
    await expect(page.locator("[data-side=phone] [data-tile=terminal]")).toBeFocused();
    expect(new URL(page.url()).pathname).toBe("/");
  });

  test("Close closes it, and the focus returns to the tile", async ({ page }) => {
    await open(page);
    await terminal(page).getByRole("button", { name: "Close", exact: true }).click();
    await expect(terminal(page)).toHaveCount(0);
    await expect(page.locator("[data-side=phone] [data-tile=terminal]")).toBeFocused();
  });
});
