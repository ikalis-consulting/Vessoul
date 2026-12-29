import { expect, test } from "@playwright/test";
import { expectAccessible } from "./axe";

const PAGES = ["/", "/map", "/rank", "/decision-room", "/results", "/example"];
const SIZES = [
  { width: 360, height: 740 },
  { width: 390, height: 844 },
  { width: 1440, height: 900 },
];

// Nothing outside this machine is contacted.
test.beforeEach(({ context }) =>
  context.route(
    (url) => url.hostname !== "127.0.0.1",
    (route) => route.abort(),
  ),
);

for (const size of SIZES)
  for (const colorScheme of ["light", "dark"] as const)
    test.describe(`${size.width}px, ${colorScheme}`, () => {
      test.use({ viewport: size, colorScheme });
      for (const path of PAGES)
        test(`${path} opens and passes the accessibility scan`, async ({ page }) => {
          const errors: string[] = [];
          page.on("pageerror", (e) => errors.push(e.message));
          await page.goto(path);
          await expect(page.locator("#main h1").first()).toBeVisible();
          // The engine has taken over once it reports on saved answers.
          await expect(page.locator("#status")).not.toBeEmpty();
          await expectAccessible(page);
          expect(errors).toEqual([]);
        });
    });

test("the home page says what it is for before any script runs", async ({ request }) => {
  const html = await (await request.get("/")).text();
  expect(html).toContain("A vote tells you who won.");
  expect(html).toContain("needs JavaScript");
});

test("Results is kept out of search engines (PAGE-01)", async ({ page, request }) => {
  await page.goto("/results");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");
  expect(await (await request.get("/sitemap.xml")).text()).not.toContain("/results");
});

test("the map draws its counties and offers local questions", async ({ page }) => {
  await page.goto("/map");
  await expect(page.locator("#svg .cty")).not.toHaveCount(0);
  await expect(page.locator("#info")).toContainText("Questions that fit");
  await page.locator('[data-a="lquse"]').first().click();
  await expect(page.locator("#f-q")).not.toHaveValue("");
  await expect(page.locator("#f-c")).not.toHaveValue("");
});

test("the home page does not download the county data", async ({ page }) => {
  const asked: string[] = [];
  page.on("request", (r) => asked.push(r.url()));
  await page.goto("/");
  await expect(page.locator("#shelf")).toBeVisible();
  expect(asked.filter((u) => /geo\.json|county-/.test(u))).toEqual([]);
});

test("a visitor finishes the 3-minute challenge with only the keyboard", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#shelf")).toBeVisible();
  const press = async (selector: string) => {
    await page.locator(selector).focus();
    await page.keyboard.press("Enter");
  };
  await press('.hero [data-v="demo"]');
  await expect(page).toHaveURL(/\/example/);
  await press('[data-a="dm"].p');
  for (const id of ["a", "c", "b"]) await press(`[data-a="dmpick"][data-v="demo-${id}"]`);
  await press('[data-a="dmseal"][data-v="mine"]');
  await expect(page.locator(".turn")).toContainText("You broke a tie");
  await expectAccessible(page);
  await press('[data-a="dm"].p');
  await press('[data-a="dmlive"][data-v="no"]');
  await expect(page.locator("#demostep .tally")).toHaveText("3 of 5");
  await expectAccessible(page);
  await press('[data-a="dm"].p');
  await expectAccessible(page);
  await press('[data-a="dm"].p');
  await expectAccessible(page);
  await press('[data-a="dmplan"][data-v="1"]');
  await expect(page.locator(".rounds")).toContainText("Round 2, just opened");
  await expectAccessible(page);
});
