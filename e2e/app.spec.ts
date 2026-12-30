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
  expect(html).toContain("What happens when nobody gets their first choice?");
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

for (const size of SIZES)
  for (const colorScheme of ["light", "dark"] as const)
    test(`the map shows a town's rent, ${size.width}px, ${colorScheme}`, async ({ page }) => {
      await page.setViewportSize(size);
      await page.emulateMedia({ colorScheme });
      await page.goto("/map");
      const biddeford = page.locator("#lqr-t");
      // A map pin covers the middle of the county, so the click is sent to the county itself.
      await page.locator('#svg .cty[data-v="23031"]').dispatchEvent("click");
      await expect(page.locator(".lq-rent h3")).toContainText("York County");
      await biddeford.focus();
      await biddeford.selectOption("Biddeford");
      await expect(page.locator(".lq-rent")).toContainText("$1,792 a month for 2 bedrooms");
      await expect(biddeford).toBeFocused();
      await expectAccessible(page);
      if (process.env["SHOTS"])
        await page
          .locator(".lq-rent")
          .screenshot({ path: `${process.env["SHOTS"]}/rent-${size.width}-${colorScheme}.png` });
    });

for (const size of SIZES)
  for (const colorScheme of ["light", "dark"] as const)
    test(`the home page example can be worked through, ${size.width}px, ${colorScheme}`, async ({
      page,
    }) => {
      await page.setViewportSize(size);
      await page.emulateMedia({ colorScheme });
      await page.goto("/");
      await expect(page.locator("#h05")).toBeVisible();
      const out = page.locator(".hout");
      // The whole example fits on one screen, and the headline comes before Ask Arti.
      const at = await page.evaluate(() => {
        const box = (q: string) => document.querySelector(q)!.getBoundingClientRect();
        return { example: box(".hx").height, top: box(".hx").top, arti: box("#apbtn").top };
      });
      expect(at.example).toBeLessThan(size.height - 60);
      if (size.width < 700) expect(at.arti).toBeGreaterThan(at.top);
      // Wherever the pieces stand, the arrows stay put under a thumb.
      const top = () =>
        page.evaluate(() => {
          const y = (q: string) => document.querySelector(q)!.getBoundingClientRect().top;
          return Math.round(y(".hrank ol") - y(".hx"));
        });
      const before = await top();
      await expect(out).toContainText("4 of 5");
      const up = page.locator('[data-a="hup"][data-v="summer"]');
      await up.focus();
      await page.keyboard.press("Enter");
      await expect(up).toBeFocused();
      await page.keyboard.press("Enter");
      await expect(page.locator(".yard .on")).toContainText("Car-free all summer");
      expect(await top()).toBe(before);
      await expect(out).toContainText("2 of 5");
      await expect(page.locator("#hlive")).toContainText("Car-free all summer leads");
      await page.getByRole("button", { name: "Whole rankings" }).click();
      await expect(page.locator(".hbal")).not.toContainText("Not counted");
      await page.locator('[data-a="hadd"][data-v="0"]').click();
      await page.getByRole("button", { name: "Ask everyone again" }).click();
      await expect(page.locator("#hnew")).toContainText("nobody gets their first choice");
      await expectAccessible(page);
      for (const b of await page.locator(".hx button, .hs button").all())
        expect((await b.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      // Nothing about the example is kept in the browser.
      expect(
        await page.evaluate(() => JSON.stringify({ ...localStorage, ...sessionStorage })),
      ).not.toContain("summer");
    });

test("buttons pressed before the page has finished loading still work", async ({ page }) => {
  await page.route(/\/atlas\/engine\.js/, async (route) => {
    await new Promise((done) => setTimeout(done, 1500));
    await route.continue();
  });
  await page.goto("/", { waitUntil: "commit" });
  const up = page.locator('[data-a="hup"][data-v="summer"]');
  await up.click();
  await up.click();
  await expect(page.locator("#h05")).toHaveCount(0);
  await expect(page.locator("#h05")).toBeVisible();
  await expect(page.locator(".yard .on")).toContainText("Car-free all summer");
});

test("at tablet widths the top bar stays on one row and nothing scrolls sideways", async ({
  page,
}) => {
  for (const width of [700, 768, 859, 860, 1024]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    await expect(page.locator("#h05")).toBeVisible();
    const height = await page.evaluate(() => document.querySelector("header")!.offsetHeight);
    expect(height, `${width}`).toBeLessThan(90);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  }
});

test("on a phone, Ask Arti opens from the Menu and closes again", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.locator("#h05")).toBeVisible();
  await page.getByRole("button", { name: "Menu" }).click();
  await page.locator(".artim").click();
  await expect(page.locator("#appanel")).toBeInViewport();
  await expectAccessible(page);
  await page.locator("#appanel .aphead button").click();
  await expect(page.locator("#appanel")).toHaveCount(0);
});

test("a plan in the home page example can be dragged by its number", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await expect(page.locator("#h05")).toBeVisible();
  const grips = page.locator(".hrank .grip");
  const from = (await grips.nth(2).boundingBox())!;
  const to = (await grips.nth(0).boundingBox())!;
  await page.mouse.move(from.x + 20, from.y + 20);
  await page.mouse.down();
  await page.mouse.move(to.x + 20, to.y + 20, { steps: 8 });
  await page.mouse.up();
  await expect(page.locator(".hrank li").first()).toContainText("Car-free all summer");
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

for (const size of SIZES)
  for (const colorScheme of ["light", "dark"] as const)
    test.describe(`garage page, ${size.width}px, ${colorScheme}`, () => {
      test.use({ viewport: size, colorScheme });
      test("three people answer on one device, and the result stays hidden until then", async ({
        page,
      }) => {
        const errors: string[] = [];
        page.on("pageerror", (e) => errors.push(e.message));
        const tap = (name: string) => page.getByRole("button", { name, exact: true }).click();
        const shot = (name: string) =>
          process.env["SHOTS"]
            ? page.screenshot({
                path: `${process.env["SHOTS"]}/${size.width}-${colorScheme}-${name}.png`,
                fullPage: true,
              })
            : undefined;

        await page.goto("/garage");
        const brand = page.getByRole("link", { name: "VESSOUL Community Atlas" });
        expect(await brand.evaluate((e) => e.scrollWidth <= e.clientWidth)).toBe(true);
        for (const [i, answer] of ["No", "Yes", "Yes, with a concern"].entries()) {
          await page.getByRole("radio", { name: /24\/7, any space/ }).check();
          await expect(page.locator(".gp-hit")).toContainText("$30 more a month");
          if (!i) await expectAccessible(page);
          if (!i) await shot("1-question");
          await tap("Rank the 3 plans");
          // The same order for everyone, using only the arrows.
          for (const [to, id] of ["proposed", "steps"].entries())
            while ((await page.locator(".gp-rank li").nth(to).locator(`#up-${id}`).count()) === 0)
              await page.locator(`#up-${id}`).click();
          if (!i) await expectAccessible(page);
          if (!i) await shot("2-rank");
          await tap("This is my order");
          await page.getByRole("radio", { name: answer, exact: true }).check();
          if (answer !== "Yes") await page.locator("#why").fill("<b>Too much</b> for me");
          if (!i) await expectAccessible(page);
          if (!i) await shot("3-live");
          await tap("Next");
          await tap("Skip this one");
          await tap("Skip this one");
          await page.locator("#hi").fill(i ? "120" : "65");
          await page.getByRole("radio", { name: "I could go higher" }).check();
          if (!i) await expectAccessible(page);
          if (!i) await shot("4-limits");
          await tap("Add my answers");
          await expect(page.getByRole("button", { name: "Show the group’s answers" })).toHaveCount(
            i < 2 ? 0 : 1,
          );
          if (!i) await expectAccessible(page);
          if (i < 2) await tap("Next person");
        }
        await tap("Show the group’s answers");
        await expect(page.locator(".gp-lead h2")).toHaveText("One person can’t live with this yet");
        await expect(page.locator(".gp-lead blockquote").first()).toHaveText(
          "“<b>Too much</b> for me”",
        );
        await expect(page.locator(".gp-found")).toHaveText("At $95, 2 of 3 could live with it");
        await page.getByRole("checkbox").check();
        await expect(page.locator(".gp-found")).toHaveText("At $95, 3 of 3 could live with it");
        await expectAccessible(page);
        await shot("5-group");

        await tap("Make the page for the council");
        await expect(page.locator(".gp-sheet")).toContainText("1 of 3 said no");
        await expectAccessible(page);
        await shot("6-page");
        await tap("Back to the group");

        // A new plan starts a new round. No old answer counts in it (DR-04).
        await page.locator("#newname").fill("Renters keep $65");
        await page.locator("#newdoes").fill("Helps renters. The city saves less.");
        await tap("Start round 2");
        await tap("Rank the 4 plans");
        await expect(page.locator(".gp-rank li")).toHaveCount(4);
        expect(
          await page.evaluate(() => JSON.stringify({ ...localStorage, ...sessionStorage })),
        ).not.toContain("Too much");
        expect(errors).toEqual([]);
      });
    });

test("a plan can be dragged by its number", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1200 });
  await page.goto("/garage");
  await page.getByRole("button", { name: "Rank the 3 plans" }).click();
  const names = () => page.locator(".gp-rank h2").allTextContents();
  const [a, b, c] = await names();
  const from = (await page.locator(".gp-grip").first().boundingBox())!;
  const last = (await page.locator(".gp-rank li").last().boundingBox())!;
  await page.mouse.move(from.x + 10, from.y + 20);
  await page.mouse.down();
  await page.mouse.move(from.x + 10, last.y + last.height, { steps: 8 });
  await page.mouse.up();
  expect(await names()).toEqual([b, c, a]);
});

for (const size of SIZES)
  for (const colorScheme of ["light", "dark"] as const)
    test(`the map shows council meetings, ${size.width}px, ${colorScheme}`, async ({ page }) => {
      await page.setViewportSize(size);
      await page.emulateMedia({ colorScheme });
      await page.clock.setFixedTime(new Date("2026-12-30T12:00:00Z"));
      await page.goto("/map");
      const show = (fips: string) =>
        page.locator(`#svg .cty[data-v="${fips}"]`).dispatchEvent("click");
      const box = page.locator(".lq-meet");
      for (const [fips, text] of [
        ["42101", "Thursday, January 14, 2027"],
        ["25009", "Friday, January 22, 2027"],
        ["23031", "first and third Tuesday"],
      ] as const) {
        await show(fips);
        await expect(box).toContainText(text);
        await expectAccessible(page);
        if (process.env["SHOTS"])
          await box.screenshot({
            path: `${process.env["SHOTS"]}/meet-${size.width}-${colorScheme}-${fips}.png`,
          });
      }
      await show("23001");
      await expect(box).toHaveCount(0);
    });

test("the map links to the garage page, which stays out of search engines", async ({
  page,
  request,
}) => {
  await page.goto("/map");
  await page.getByRole("link", { name: "Biddeford’s garage prices" }).click();
  await expect(page).toHaveURL(/\/garage$/);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");
  expect(await (await request.get("/sitemap.xml")).text()).not.toContain("/garage");
});
