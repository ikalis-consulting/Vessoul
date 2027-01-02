import { expect, type Page, test } from "@playwright/test";
import { CHAPTERS } from "../src/experiment/shelf";
import { expectAccessible } from "./axe";

// Nothing outside this machine is contacted.
test.beforeEach(({ context }) =>
  context.route(
    (url) => url.hostname !== "127.0.0.1",
    (route) => route.abort(),
  ),
);
const tap = (page: Page, name: string) => page.getByRole("button", { name, exact: true }).click();

for (const [width, colorScheme] of [
  [360, "dark"],
  [1440, "light"],
] as const)
  test.describe(`a chapter, ${width}px, ${colorScheme}`, () => {
    test.use({ viewport: { width, height: 900 }, colorScheme, hasTouch: width < 700 });
    test("the sources, the empty chair, sharing the land, and on to another book", async ({
      page,
    }) => {
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      const title = page.getByRole("heading", { level: 1 });
      await page.goto("/experiment/portland-stadium");
      await expect(title).toHaveText("The last working waterfront");
      await expectAccessible(page);

      await expect(async () => {
        await tap(page, "Facts and sources");
        await expect(page.getByRole("dialog")).toBeVisible({ timeout: 500 });
      }).toPass();
      await expect(page.getByRole("dialog")).toContainText("4 to 3");
      await expect(page.getByRole("dialog")).toContainText("Nobody in the real place said any");
      await expectAccessible(page);
      await page.keyboard.press("Escape");
      await expect(page.getByRole("button", { name: "Facts and sources" })).toBeFocused();

      await tap(page, "Say what matters to you");
      await page.getByRole("radio", { name: /From the empty chair/ }).check();
      await expectAccessible(page);
      await tap(page, "Skip, show me what others said");
      for (let i = 0; i < 7; i++) await page.locator(".ng-scale button").nth(3).click();
      await tap(page, "Rank the three plans");
      await tap(page, "Confirm my ranking");
      await tap(page, "Show me the group");

      // The buttons and the map do the same thing, and nobody's request is called an agreement.
      const split = page.locator(".ng-split");
      const more = split.getByRole("button", { name: "More for Protect industrial land" });
      for (let i = 0; i < 4; i++) await more.click();
      await split.getByRole("radio", { name: /Protect industrial land/ }).check();
      await split.getByRole("button", { name: "Plot 12: empty" }).click();
      await expect(split.getByRole("status")).toHaveText("7 acres left of 12 acres.");
      await expect(split).toContainText("You gave that much.");
      await expect(split).not.toContainText(/accepts this plan|consensus/i);
      await expectAccessible(page);

      await tap(page, "See how it all connects");
      await tap(page, "Build a plan of your own");
      await page.getByRole("checkbox", { name: "A repaired cargo pier" }).check();
      await page.getByRole("checkbox", { name: "A public path to the water" }).check();
      await expect(page.locator("#mtext")).toHaveValue(
        "A point with a repaired cargo pier and a public path to the water.",
      );
      await tap(page, "Use this Morph");
      await page.getByRole("radio", { name: "Develop the stadium" }).check();
      await tap(page, "Confirm my ranking");
      await tap(page, "See how it unfolded");
      await expect(page.locator(".ng-time")).toContainText("Protect industrial land: 5 acres");
      await expect(page.locator(".ng-copy pre")).toContainText("I answered from the empty chair");
      await expectAccessible(page);

      await page.getByRole("link", { name: /Washington, D\.C\.: 180 acres/ }).click();
      await expect(title).toHaveText("180 acres, one city");
      expect(new URL(page.url()).pathname).toBe("/experiment/rfk-campus");
      expect(await page.evaluate(() => scrollY)).toBe(0);
      await tap(page, "Say what matters to you");
      await expect(page.getByRole("radio", { name: "As myself" })).toBeChecked();
      expect(errors).toEqual([]);
    });
  });

test("a book leads to its chapters, and a wrong address says so", async ({ page }) => {
  await page.goto("/");
  await expect(async () => {
    await page.locator(".slot.ME").click();
    await expect(page.locator(".chp a").first()).toBeVisible({ timeout: 1500 });
  }).toPass();
  await page.getByRole("link", { name: /The last working waterfront/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("The last working waterfront");
  expect((await page.goto("/experiment/nowhere"))?.status()).toBe(404);
});

test.describe("every chapter, 360px", () => {
  test.use({ viewport: { width: 360, height: 900 } });
  for (const { id, title } of CHAPTERS)
    test(`${id} opens, fits and passes the accessibility scan`, async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.goto(`/experiment/${id}`);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
      await expectAccessible(page);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
      expect(errors).toEqual([]);
    });
});

test("a closer look: the day slider, the now-and-later slider, and four points of view", async ({
  page,
}) => {
  const look = page.locator(".ng-closer");
  await page.goto("/experiment/biddeford-parking");
  await expect(async () => {
    await look.getByRole("slider").fill("4");
    await expect(look).toContainText("225 cars want 200 spaces. 25 cars can’t find one.", {
      timeout: 500,
    });
  }).toPass();

  await page.goto("/experiment/berkeley-street");
  await expect(async () => {
    await look.getByRole("radio", { name: "Adapt and expand" }).check();
    await look.getByRole("slider").fill("0");
    await expect(look.getByRole("slider")).toHaveAttribute(
      "aria-valuetext",
      "All of it shows Adapt and expand",
      { timeout: 500 },
    );
  }).toPass();

  await page.goto("/experiment/allentown-streets");
  await expect(async () => {
    await look.getByRole("radio", { name: "A parent" }).check();
    await expect(look).toContainText("Nowhere to stop in the middle", { timeout: 500 });
  }).toPass();
});
