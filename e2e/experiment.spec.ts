import { readFileSync } from "node:fs";
import { expect, type Page, test } from "@playwright/test";
import { expectAccessible } from "./axe";

const PAGE = "/experiment/common-ground";

// Nothing outside this machine is contacted.
test.beforeEach(({ context }) =>
  context.route(
    (url) => url.hostname !== "127.0.0.1",
    (route) => route.abort(),
  ),
);

const tap = (page: Page, name: string) => page.getByRole("button", { name, exact: true }).click();
const names = (page: Page) => page.locator(".ng-rank h2").allTextContents();

async function open(page: Page) {
  await page.goto(PAGE);
  // The steps react only once the page has taken over from the server's HTML.
  await expect(async () => {
    await tap(page, "Say what matters to you");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("What matters to you here?", {
      timeout: 500,
    });
  }).toPass();
}
async function toRank(page: Page) {
  await open(page);
  await tap(page, "Skip, show me what others said");
  for (let i = 0; i < 7; i++) await tap(page, "Skip this one");
  await tap(page, "Rank the three plans");
}
/** Puts one plan first with its own button. */
async function first(page: Page, name: string) {
  const up = page.getByRole("button", { name: `Move ${name} up`, exact: true });
  while (await up.isEnabled()) await up.click();
}

for (const width of [360, 375, 768, 1440])
  for (const colorScheme of ["light", "dark"] as const)
    test.describe(`the experiment, ${width}px, ${colorScheme}`, () => {
      test.use({ viewport: { width, height: 900 }, colorScheme, hasTouch: width < 700 });
      test("all ten steps, then a second version", async ({ page }) => {
        const errors: string[] = [];
        page.on("pageerror", (e) => errors.push(e.message));
        page.on("console", (m) => {
          if (m.type() === "error" && !m.text().includes("ERR_FAILED")) errors.push(m.text());
        });
        const title = page.getByRole("heading", { level: 1 });

        await page.goto(PAGE);
        await expectAccessible(page);
        await open(page);
        await page.locator("#own-concern").fill("<b>Parking</b>");
        await page.locator("#own-idea").fill("A free bus");
        await expectAccessible(page);
        await tap(page, "Done, show me what others said");

        // One thought at a time, and nothing about how others rated it.
        for (let i = 0; i < 7; i++) {
          if (!i) await expectAccessible(page);
          await expect(page.locator(".ng-thought")).not.toContainText(/ of 5/);
          const scale = page.locator(".ng-scale button");
          if (i === 6) await tap(page, "Skip this one");
          else await scale.nth(4).click();
        }
        await expect(page.locator("#thought")).toHaveText("You rated 6 and skipped 1.");
        await tap(page, "Rank the three plans");

        await first(page, "Commercial development");
        await expect(page.locator(".ng-rank li")).toHaveCount(3);
        await expectAccessible(page);
        await expect(page.getByText("Health aide")).toHaveCount(0);
        await tap(page, "Confirm my ranking");

        // Acceptance is asked before the group shows, and no answer is filled in from the ranking.
        await expect(title).toHaveText("Could you live with each plan?");
        await expect(title).toBeFocused();
        await expect(page.locator(".ng-four input:checked")).toHaveCount(0);
        const answer = (n: number, name: string) =>
          page.locator(".ng-four").nth(n).getByRole("radio", { name, exact: true }).check();
        await answer(0, "I need something changed");
        await page.locator(".ng-live textarea").fill("Keep the shore open");
        await answer(1, "I need more information");
        await expectAccessible(page);
        await tap(page, "Show me the group");

        await expect(page.locator(".ng-lines").first()).toContainText(
          "Commercial development has the most first choices, with 3 of 5.",
        );
        await expectAccessible(page);
        await tap(page, "See how it all connects");

        // Wide screens start with the map and phones with the list. Both are there on every size.
        await expect(
          page.getByRole("button", { name: width >= 900 ? "Map" : "List", exact: true }),
        ).toHaveAttribute("aria-pressed", "true");
        await tap(page, "List");
        await page.locator("#node-captain").click();
        await expect(page.locator(".ng-links")).toContainText("Public waterfront park");
        await expectAccessible(page);
        await tap(page, "Map");
        await page.locator(".ng-node", { hasText: "Ferry captain" }).focus();
        await page.keyboard.press("Enter");
        await expect(page.locator(".ng-mapwrap .ng-panel h2")).toHaveText("Ferry captain");
        await expectAccessible(page);
        await tap(page, "Build a plan of your own");

        await tap(page, "Use this Morph");
        await expect(page.getByRole("alert")).toHaveText("Choose at least two parts first.");
        for (const part of ["Affordable apartments", "A public trail", "A free bus"])
          await page.getByRole("checkbox", { name: part }).check();
        await expect(page.getByRole("checkbox", { name: "A fishing pier" })).toBeDisabled();
        await page.locator("#mname").fill("<i>Shoreline</i> Commons");
        await expectAccessible(page);
        await tap(page, "Use this Morph");

        await expect(page.getByRole("button", { name: "Confirm my ranking" })).toHaveCount(0);
        await page.getByRole("radio", { name: "Commercial development" }).check();
        await first(page, "<i>Shoreline</i> Commons");
        await expectAccessible(page);
        await tap(page, "Confirm my ranking");

        await expect(page.locator(".ng-lines").first()).toContainText(
          "your old first choice could not stay first",
        );
        await expect(page.locator(".ng-four input:checked")).toHaveCount(0);
        await answer(0, "I can live with this");
        await expectAccessible(page);
        await tap(page, "See how it unfolded");

        const row = (name: string) => page.locator(".ng-table").first().getByRole("row", { name });
        await expect(row("Shoreline")).toContainText("Not built yet");
        await expect(row("Shoreline")).toContainText("I can live with this");
        await expect(row("Commercial")).toContainText("Keep the shore open");
        await expect(row("Commercial")).toContainText("Not in this round");
        await expect(page.locator(".ng-time")).toContainText("Still open: 5 concerns");
        await expectAccessible(page);

        // A new version is a new plan: it is ranked and answered again, and the first one stays in the history.
        await tap(page, "Change the Morph");
        await page.getByRole("checkbox", { name: "A free bus" }).uncheck();
        await tap(page, "Use this version");
        await page.getByRole("radio", { name: "Affordable housing" }).check();
        await tap(page, "Confirm my ranking");
        await expect(page.locator(".ng-four input:checked")).toHaveCount(0);
        await tap(page, "See how it unfolded");
        await expect(page.locator(".ng-table").last()).toContainText("Round 3");
        await expect(page.locator(".ng-copy pre")).toContainText("Ranking 3:");
        await expectAccessible(page);

        const saving = page.waitForEvent("download");
        await tap(page, "Download it");
        const saved = await saving;
        expect(saved.suggestedFilename()).toBe("the-option-nobody-chose.txt");
        expect(readFileSync(await saved.path(), "utf8")).toContain("Parking");

        expect(
          await page.evaluate(() => JSON.stringify({ ...localStorage, ...sessionStorage })),
        ).not.toContain("Parking");
        expect(errors).toEqual([]);
      });
    });

test("a card can be dragged by its dots, and every control is at least 44px", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1100 });
  await toRank(page);
  const [a, b, c] = await names(page);
  const from = (await page.locator(".ng-rank .qgrip").first().boundingBox())!;
  const last = (await page.locator(".ng-rank li").last().boundingBox())!;
  // Dragging loads a moment after the cards.
  await expect(async () => {
    await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
    await page.mouse.down();
    await page.mouse.move(from.x + 20, last.y + last.height - 10, { steps: 12 });
    await page.mouse.up();
    await expect.poll(() => names(page), { timeout: 600 }).toEqual([b, c, a]);
  }).toPass();
  await expect(page.getByRole("status")).toHaveText(`${a} is now number 3 of 3.`);
  // The buttons still work on the cards that were dragged.
  await page.getByRole("button", { name: `Move ${a} up` }).click();
  await expect.poll(() => names(page)).toEqual([b, a, c]);

  await page.setViewportSize({ width: 360, height: 740 });
  const small = await page.locator("main button:visible, header a:visible").evaluateAll((all) =>
    all.flatMap((e) => {
      const r = e.getBoundingClientRect();
      return r.width < 44 || r.height < 44 ? [`${e.textContent} ${r.width}x${r.height}`] : [];
    }),
  );
  expect(small).toEqual([]);
});

test("the experiment works with only the keyboard, up to the group", async ({ page }) => {
  await open(page);
  const press = async (name: string) => {
    await page.getByRole("button", { name, exact: true }).focus();
    await page.keyboard.press("Enter");
  };
  await press("Skip, show me what others said");
  for (let i = 0; i < 7; i++) {
    await page
      .locator(".ng-scale button")
      .nth(i % 5)
      .focus();
    await page.keyboard.press("Space");
    await expect(page.locator("#thought")).toBeFocused();
  }
  await press("Rank the three plans");
  const [a, b] = await names(page);
  await press(`Move ${a} down`);
  expect((await names(page)).slice(0, 2)).toEqual([b, a]);
  // Focus stays on the button that was pressed, until the card reaches the end and that button switches off.
  await expect(page.getByRole("button", { name: `Move ${a} down` })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: `Move ${a} up` })).toBeFocused();
  await press("Confirm my ranking");
  await press("Show me the group");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Five people, three plans");
});

test("starting over asks first, then clears everything", async ({ page }) => {
  await toRank(page);
  await tap(page, "Start over");
  await tap(page, "Keep it");
  await tap(page, "Start over");
  await tap(page, "Clear it");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("The option nobody chose");
  await tap(page, "Say what matters to you");
  await expect(page.getByRole("button", { name: "Skip, show me what others said" })).toBeVisible();
});

test("the experiment stays out of search engines while it is a trial", async ({
  page,
  request,
}) => {
  await page.goto(PAGE);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");
  expect(await (await request.get("/sitemap.xml")).text()).not.toContain("/experiment");
});

test("the browser's Back and Forward buttons move between steps and keep the answers", async ({
  page,
}) => {
  const title = page.getByRole("heading", { level: 1 });
  await open(page);
  await expect(page).toHaveURL(/#share$/);
  await page.locator("#own-idea").fill("A free bus");
  await tap(page, "Done, show me what others said");
  await expect(page).toHaveURL(/#discover$/);
  await page.goBack();
  await expect(title).toHaveText("What matters to you here?");
  await expect(page.locator("#main")).toContainText("A free bus");
  await page.goBack();
  await expect(page).toHaveURL(/common-ground$/);
  await expect(page.getByRole("button", { name: "Say what matters to you" })).toBeVisible();
  await page.goForward();
  await page.goForward();
  await expect(page).toHaveURL(/#discover$/);
  await expect(page.getByRole("button", { name: "Skip this one" })).toBeVisible();
});

test("an address for a step that isn't open yet starts at the story", async ({ page }) => {
  await page.goto(`${PAGE}#morph`);
  await expect(page).toHaveURL(/common-ground$/);
  await expect(page.getByRole("button", { name: "Say what matters to you" })).toBeVisible();
  await page.goto("/experiment");
  await expect(page).toHaveURL(/\/experiment\/common-ground$/);
});

for (const width of [360, 1100, 1440])
  test(`the map and every menu lead to the experiment and back, ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const wide = () =>
      page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
    // Until the page has taken over, the Menu button does nothing, so press it until it opens.
    const menu = async () => {
      const button = page.getByRole("button", { name: "Menu", exact: true });
      if (width >= 1100) return;
      await expect(async () => {
        if ((await button.getAttribute("aria-expanded")) !== "true") await button.click();
        await expect(button).toHaveAttribute("aria-expanded", "true", { timeout: 500 });
      }).toPass();
    };
    const link = (name: string) =>
      page.getByRole("navigation", { name: "Pages" }).getByRole("link", { name, exact: true });
    const openStudio = async () => {
      const group = page.locator('details[data-section="studio"]');
      if ((await group.getAttribute("open")) === null) await group.locator("summary").click();
    };

    await page.goto("/map");
    await page.getByRole("link", { name: /The option nobody chose/ }).click();
    await expect(page).toHaveURL(/common-ground$/);
    await menu();
    await openStudio();
    await expect(link("Experiment")).toHaveAttribute("aria-current", "page");
    expect(await wide()).toBeLessThanOrEqual(0);
    await link("Map").click();
    await expect(page).toHaveURL(/\/map/);
    await menu();
    await openStudio();
    expect(await wide()).toBeLessThanOrEqual(0);
    await link("Experiment").click();
    await expect(page).toHaveURL(/common-ground$/);
  });
