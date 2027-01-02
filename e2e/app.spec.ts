import { expect, type Page, test } from "@playwright/test";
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
  expect(html).toContain("Rank independently. Deliberate collectively. Decide together.");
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
  await page.getByRole("tab", { name: "Ideas" }).click();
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
      await page.getByRole("tab", { name: "Rents" }).click();
      // Chosen by keyboard, in the better menu that replaces the plain one.
      await expect(page.locator("button#lqr-t")).toBeVisible();
      await biddeford.focus();
      await page.keyboard.press("Enter");
      await page.getByRole("searchbox", { name: "Search towns" }).fill("biddef");
      await page.keyboard.press("ArrowDown");
      await page.keyboard.press("Enter");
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
    test(`the home page sections can be worked through, ${size.width}px, ${colorScheme}`, async ({
      page,
    }) => {
      await page.setViewportSize(size);
      await page.emulateMedia({ colorScheme });
      await page.goto("/");
      await expect(page.locator("#h05")).toBeVisible();
      // The opening is a headline and two buttons, and a book shows without scrolling: the ring of covers on computers, the open book on phones.
      await expect(page.locator(".hero")).not.toContainText("Simulated example");
      expect(
        await page.evaluate(() =>
          Math.min(
            ...[...document.querySelectorAll(".hero-cover, .hero-book")]
              .filter((e) => e.getClientRects().length)
              .map((e) => e.getBoundingClientRect().top),
          ),
        ),
      ).toBeLessThan(size.height);
      await page.getByRole("button", { name: "Whole rankings" }).click();
      await expect(page.locator(".hbal")).not.toContainText("Not counted");
      await page.locator('[data-a="hadd"][data-v="0"]').click();
      await page.getByRole("button", { name: "Ask everyone again" }).click();
      await expect(page.locator("#hnew")).toContainText("nobody gets their first choice");
      await expectAccessible(page);
      for (const b of await page.locator(".hero button:visible, .hs button:visible").all())
        expect((await b.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      // Nothing about the example is kept in the browser.
      expect(
        await page.evaluate(() => JSON.stringify({ ...localStorage, ...sessionStorage })),
      ).not.toContain("order");
    });

test("buttons pressed before the page has finished loading still work", async ({ page }) => {
  await page.route(/\/atlas\/engine\.js/, async (route) => {
    await new Promise((done) => setTimeout(done, 1500));
    await route.continue();
  });
  await page.goto("/", { waitUntil: "commit" });
  await page.getByRole("button", { name: "Try a made-up example" }).click();
  await expect(page.locator("#demostep")).toHaveCount(0);
  await expect(page.locator("#demostep")).toBeVisible();
});

for (const path of ["/", "/rank"])
  test(`Menu and Ask Arti work when tapped before ${path} has finished loading`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.route(/\/atlas\/engine\.js/, async (route) => {
      await new Promise((done) => setTimeout(done, 1500));
      await route.continue();
    });
    await page.goto(path, { waitUntil: "commit" });
    const menu = page.locator("#menub");
    // People tap twice when nothing seems to happen. That still opens the menu once.
    await menu.click();
    await menu.click();
    await expect(menu).toHaveAttribute("aria-expanded", "false");
    await expect(menu).toHaveAttribute("aria-expanded", "true");

    await page.goto(path, { waitUntil: "commit" });
    await page.locator("header .artim").click();
    await expect(page.locator("#appanel")).toHaveCount(0);
    await expect(page.locator("#appanel")).toBeVisible();
  });

test("choosing a book on a tablet never pushes the page sideways", async ({ page }) => {
  for (const width of [700, 768, 820]) {
    await page.setViewportSize({ width, height: 860 });
    await page.goto("/");
    await expect(page.locator("#h05")).toBeVisible();
    const covers = page.locator(".hero-cover");
    for (let i = 0; i < (await covers.count()); i++) {
      await covers.nth(i).click();
      const widest = await page.evaluate(async () => {
        let most = 0;
        for (let frame = 0; frame < 30; frame++) {
          await new Promise(requestAnimationFrame);
          most = Math.max(most, document.documentElement.scrollWidth);
        }
        return most;
      });
      expect(widest, `${width}px, book ${i + 1}`).toBe(width);
    }
  }
});

test("at tablet widths the top bar stays on one row and nothing scrolls sideways", async ({
  page,
}) => {
  for (const width of [700, 768, 860, 1024, 1099, 1100, 1300]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    await expect(page.locator("#h05")).toBeVisible();
    const height = await page.evaluate(() => document.querySelector("header")!.offsetHeight);
    expect(height, `${width}`).toBeLessThan(90);
    const brand = await page.locator(".brand").boundingBox();
    expect(brand!.width, `${width}px brand target`).toBeGreaterThanOrEqual(44);
    expect(brand!.height, `${width}px brand target`).toBeGreaterThanOrEqual(44);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  }
});

for (const width of [360, 768, 1440, 1600])
  test(`one Ask Arti button shows at ${width}px, off the page's own content, and it opens and closes`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 844 });
    for (const path of ["/", "/map", "/rank", "/decision-room", "/example"]) {
      await page.goto(path);
      await expect(page.locator("#status")).not.toBeEmpty();
      const shown = page.locator(".artim:visible, #apbtn:visible");
      await expect(shown).toHaveCount(1);
      // Measured in one go: the page is drawn again when loading ends, so separate measurements can miss.
      const clear = await page.evaluate(() => {
        const button = [...document.querySelectorAll(".artim, #apbtn")]
          .find((e) => e.checkVisibility())!
          .getBoundingClientRect();
        const main = document.querySelector("#main")!;
        const content = main.querySelector(".in")!;
        const edge = parseFloat(getComputedStyle(content).paddingRight);
        return (
          button.bottom <= main.getBoundingClientRect().top ||
          button.left >= content.getBoundingClientRect().right - edge
        );
      });
      expect(clear, path).toBe(true);
    }
    const shown = page.locator(".artim:visible, #apbtn:visible");
    await shown.click();
    await expect(page.locator("#appanel")).toBeInViewport();
    await expect(page.getByRole("button", { name: /^Close/ })).toHaveCount(1);
    await expectAccessible(page);
    await page.locator("#appanel .aphead button").click();
    await expect(page.locator("#appanel")).toHaveCount(0);
    await expect(shown).toBeFocused();
  });

for (const width of [390, 1440])
  test(`"Join to save" opens the sign-in choices, ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    for (const path of ["/rank", "/decision-room"]) {
      await page.goto(path);
      await expect(page.locator("#status")).not.toBeEmpty();
      await page.locator('[data-a="joinsave"]').click();
      await expect(page.locator("#acct-panel button").first()).toBeFocused();
      await expect(page.locator("#acct-panel")).toBeInViewport();
      await expect(page.locator("#acct-panel")).toContainText("invite link");
    }
  });

test("on a phone the map fits its picture, shows every place name, and lets the page scroll", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/map");
  await expect(page.locator("#svg .cty")).not.toHaveCount(0);
  const svg = page.locator("#svg");
  expect((await svg.boundingBox())!.height).toBeLessThan(300);
  await expect(svg).toHaveCSS("touch-action", "pan-y");
  const covered = await page.evaluate(() => {
    const box = (e: Element) => e.getBoundingClientRect();
    const pins = [...document.querySelectorAll("#svg .pin circle")].map(box);
    return [...document.querySelectorAll("#svg text")]
      .filter((t) => !t.closest(".pin"))
      .filter((t) => {
        const r = box(t);
        const hit = pins.some((p) => {
          const x = Math.max(r.left, Math.min(p.x + p.width / 2, r.right));
          const y = Math.max(r.top + 4, Math.min(p.y + p.height / 2, r.bottom - 4));
          return Math.hypot(x - p.x - p.width / 2, y - p.y - p.height / 2) < p.width / 2 - 1;
        });
        return hit || r.left < 0 || r.right > innerWidth;
      })
      .map((t) => t.textContent);
  });
  expect(covered).toEqual([]);
  // Zoomed in, one finger moves the map instead.
  await page.locator('[data-a="mapin"]').click();
  await expect(svg).toHaveCSS("touch-action", "none");
});

test("the home page does not download the county data", async ({ page }) => {
  const asked: string[] = [];
  page.on("request", (r) => asked.push(r.url()));
  await page.goto("/");
  await expect(page.locator("#shelf")).toBeVisible();
  expect(asked.filter((u) => /geo\.json|county-/.test(u))).toEqual([]);
});

test("a visitor finishes the made-up example with only the keyboard", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#shelf")).toBeVisible();
  const press = async (selector: string) => {
    await page.locator(selector).focus();
    await page.keyboard.press("Enter");
  };
  await press('.hero [data-v="demo"]');
  await expect(page).toHaveURL(/\/example/);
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
        const brand = page.getByRole("link", { name: "Vessoul", exact: true });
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

for (const size of SIZES)
  for (const colorScheme of ["light", "dark"] as const)
    test(`Quick Rank works from step 1 to 4, ${size.width}px, ${colorScheme}`, async ({ page }) => {
      await page.setViewportSize(size);
      await page.emulateMedia({ colorScheme });
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.goto("/rank");
      await expect(page.locator("#status")).not.toBeEmpty();
      await page.locator('[data-a="qkdemo"]').click();
      const next = page.locator(".qgo .b.p");
      for (const step of [
        "Tap your favorite first",
        "Say why",
        "The group’s order",
        "Can you live with this?",
      ]) {
        await expect(page.locator("#qh")).toContainText(step);
        if (step.startsWith("Tap"))
          for (const id of ["demo-c", "demo-a", "demo-b"])
            await page.locator(`.qnum[data-v="${id}"]`).click();
        if (step.startsWith("The group"))
          for (const more of await page.locator(".qall > summary").all()) await more.click();
        await expectAccessible(page);
        const wide = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(wide, `${step} scrolls sideways`).toBeLessThanOrEqual(0);
        if (step !== "Can you live with this?") await next.click();
      }
      expect(errors).toEqual([]);
    });

test("a Quick Rank card can be dragged, and Undo puts it back", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1100 });
  await page.goto("/decision-room");
  await expect(page.locator("#status")).not.toBeEmpty();
  const cards = page.locator("#qcards > li");
  await page.locator("#quick").evaluate((e) => e.scrollIntoView());
  const order = () => cards.evaluateAll((l) => l.map((e) => (e as HTMLElement).dataset["id"]));
  const before = await order();
  // By the middle of the card, not only by its grip. Dragging loads just after the cards appear, and the
  // cards are drawn again when saved answers finish loading, so each try measures them afresh.
  let last = { x: 0, y: 0 };
  let first = last;
  await expect(async () => {
    await page.mouse.up();
    last = (await cards.nth(2).boundingBox({ timeout: 500 }))!;
    first = (await cards.nth(0).boundingBox({ timeout: 500 }))!;
    await page.mouse.move(last.x + 400, last.y + 30);
    await page.mouse.down();
    await page.mouse.move(last.x + 400, last.y - 20, { steps: 4 });
    await expect(page.locator("#qcards [data-dnd-dragging]")).toHaveCount(1, { timeout: 500 });
  }).toPass();
  await page.mouse.move(first.x + 400, first.y + 20, { steps: 10 });
  await page.mouse.up();
  await expect.poll(order).toEqual([before[2], before[0], before[1]]);
  await expect(page.locator("#hlive")).toContainText("Your order: 1, ");
  await page.locator('[data-a="qkundo"]').click();
  await expect.poll(order).toEqual(before);
});

for (const [path, control] of [
  ["/example", '[data-a="dmpick"]'],
  ["/decision-room", "#qcards button"],
] as const)
  test(`on a phone, ${path} can be started on the first screen, and the bar never hides what has focus`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(path);
    await expect(page.locator("#status")).not.toBeEmpty();
    await expect(page.locator(control).first()).toBeInViewport();
    await expect(page.locator(".qbar .b.p")).toBeInViewport({ ratio: 1 });
    const all = await page.locator(`${control}:enabled`).count();
    await page.locator(control).first().focus();
    for (let i = 1; i < all; i++) {
      await page.keyboard.press("Tab");
      const hidden = await page.evaluate(() => {
        const e = document.activeElement!;
        const bar = document.querySelector(".qbar")!;
        return (
          !bar.contains(e) && e.getBoundingClientRect().top >= bar.getBoundingClientRect().top
        );
      });
      expect(hidden).toBe(false);
    }
  });

const MAP_WIDTHS = [360, 390, 768, 1024, 1440];
const mapReady = async (page: Page) => {
  await page.goto("/map");
  await expect(page.locator("#svg .cty")).not.toHaveCount(0);
};

for (const width of [360, 390])
  test(`choosing a county on a phone shows its name without scrolling, ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 740 });
    await mapReady(page);
    await page.locator("#svg").evaluate((e) => e.scrollIntoView({ block: "start" }));
    const before = await page.evaluate(() => scrollY);
    await page.locator('#svg .cty[data-v="23005"]').dispatchEvent("click");
    const name = page.getByRole("heading", { name: "Cumberland County, Maine" });
    await expect(name).toBeInViewport({ ratio: 1 });
    // The map's land spills past its box, and must not cover the county card.
    // The page is drawn again when saved answers arrive, which can replace the heading mid-check, so it asks again.
    await expect
      .poll(() =>
        name.evaluate((h) => {
          const b = h.getBoundingClientRect();
          return [0.02, 0.25, 0.5].every((x) =>
            h.contains(document.elementFromPoint(b.x + b.width * x, b.y + b.height / 2)),
          );
        }),
      )
      .toBe(true);
    expect(await page.evaluate(() => scrollY)).toBe(before);
    await expect(page.locator("#maplive")).toContainText("Cumberland County, Maine");
  });

test("a map that cannot load says so inside the map, and Try again works", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 740 });
  let broken = true;
  await page.route(/geo\.json/, (r) => (broken ? r.abort() : r.continue()));
  await page.goto("/map");
  const again = page.locator("#mapbox").getByRole("button", { name: "Try again" });
  await expect(again).toBeInViewport({ ratio: 1 });
  await expect(page.locator("#maplive")).toContainText("could not be loaded");
  await expectAccessible(page);
  await expect(page.locator("#mapbox")).not.toContainText("reload the page");
  await again.click();
  await expect(page.locator("#mapbox")).toContainText("reload the page");
  broken = false;
  await again.click();
  await expect(page.locator("#svg .cty")).not.toHaveCount(0);
  await expect(page.locator("#mapbox")).toBeFocused();
});

test("a place chosen while the map is loading still shows its county", async ({ page }) => {
  let go = () => {};
  const wait = new Promise<void>((done) => (go = done));
  await page.route(/geo\.json/, async (r) => {
    await wait;
    await r.continue();
  });
  await page.goto("/map");
  await expect(page.locator("#mapbox")).toContainText("Loading the map");
  await page.getByRole("button", { name: "Maine", exact: true }).click();
  go();
  await expect(page.getByRole("heading", { level: 2, name: /County, Maine/ })).toBeVisible();
});

for (const width of MAP_WIDTHS)
  for (const colorScheme of ["light", "dark"] as const)
    test(`map pins and buttons are 44px and never overlap, ${width}px, ${colorScheme}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.emulateMedia({ colorScheme });
      await mapReady(page);
      for (const place of ["all", "ME", "MA", "NJ", "PA", "DC"]) {
        await page.locator(`button[data-a="zoom"][data-v="${place}"]`).click();
        await expect(page.locator("#svg .pin")).toHaveCount(place === "all" ? 5 : 4);
        const r = await page.evaluate(() => {
          const pins = [...document.querySelectorAll("#svg .pin")].map((e) =>
            e.querySelector("circle")!.getBoundingClientRect(),
          );
          const map = document.querySelector("#svg")!.getBoundingClientRect();
          const mid = (b: DOMRect) => [b.x + b.width / 2, b.y + b.height / 2] as const;
          const gaps = pins.flatMap((a, i) =>
            pins.slice(0, i).map((b) => Math.hypot(mid(a)[0] - mid(b)[0], mid(a)[1] - mid(b)[1])),
          );
          const small = [
            ...document.querySelectorAll(".mapv button, .mapv select, .mapv summary"),
          ].filter((e) => {
            // The plain menus behind the better ones are hidden from everyone.
            if (e.matches("select") && e.closest("[hidden], [aria-hidden=true]")) return false;
            // Buttons in a closed tab are measured with that tab open, in the tabs test below.
            if (!e.getClientRects().length) return false;
            const b = e.getBoundingClientRect();
            return b.height < 43.5 || b.width < 43.5;
          });
          return {
            size: Math.min(...pins.map((p) => p.width)),
            gap: Math.min(...gaps),
            outside: pins.filter(
              (p) =>
                p.left < map.left - 1 ||
                p.right > map.right + 1 ||
                p.top < map.top - 1 ||
                p.bottom > map.bottom + 1,
            ).length,
            small: small.map((e) => e.textContent),
            wide: document.documentElement.scrollWidth - innerWidth,
          };
        });
        expect(r.size, place).toBeGreaterThan(43.5);
        expect(r.gap, place).toBeGreaterThan(43.5);
        expect(r.outside, place).toBe(0);
        expect(r.small, place).toEqual([]);
        expect(r.wide, place).toBeLessThanOrEqual(0);
      }
      await expectAccessible(page);
    });

test("the map can be moved and zoomed with only the keyboard", async ({ page }) => {
  await mapReady(page);
  const at = () => page.locator("#svg > g").getAttribute("transform");
  const start = await at();
  await page.getByRole("button", { name: "Move map left" }).focus();
  await page.keyboard.press("Enter");
  await expect.poll(at).not.toBe(start);
  await page.getByRole("button", { name: "Reset map" }).focus();
  await page.keyboard.press("Enter");
  await expect.poll(at).toBe(start);
  await page.getByRole("button", { name: "Maine, 4 questions" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: "Maine", exact: true })).toBeFocused();
  await page.getByRole("button", { name: /Working waterfront, Biddeford/ }).focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/decision-room/);
});

test("the home page video and its opening picture are there to play", async ({ page, request }) => {
  await page.goto("/");
  const video = page.locator("#vidp");
  await expect(video).toBeVisible();
  const film = await request.get((await video.locator("source").getAttribute("src"))!);
  expect(film.headers()["content-type"]).toContain("video/mp4");
  expect((await film.body()).length).toBeGreaterThan(1_000_000);
  const picture = await request.get((await video.getAttribute("poster"))!);
  expect(picture.headers()["content-type"]).toContain("image/jpeg");
});

for (const size of SIZES)
  for (const colorScheme of ["light", "dark"] as const)
    test(`the map's county menu can be searched, ${size.width}px, ${colorScheme}`, async ({
      page,
    }) => {
      await page.setViewportSize(size);
      await page.emulateMedia({ colorScheme });
      await page.goto("/map");
      const county = page.getByRole("button", { name: /County/ }).and(page.locator("#cty"));
      // Ten county names are in more than one state, so the closed menu says which one this is.
      await expect(county).toContainText("York, Maine");
      await county.click();
      const search = page.getByRole("searchbox", { name: "Search counties" });
      await search.fill("york");
      await expect(page.getByRole("option")).toHaveCount(2);
      await expectAccessible(page);
      await search.fill("zzz");
      await expect(page.getByText("No match. Check the spelling.")).toBeVisible();
      await search.fill("york, penn");
      await page.getByRole("option").click();
      await expect(county).toContainText("York, Pennsylvania");
      await expect(page.locator("#card h2")).toHaveText("York County, Pennsylvania");
      await expect(county).toBeFocused();
      const color = page.locator("button#lay");
      await color.click();
      await expectAccessible(page);
      await page.keyboard.press("Escape");
      await expect(page.getByRole("listbox")).toHaveCount(0);
      await expect(color).toBeFocused();
      await color.click();
      await page.getByRole("option", { name: "Population (2020 to 2024)" }).click();
      await expect(page.locator("#card .cfig")).toContainText("462,924");
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
      ).toBeLessThanOrEqual(0);
    });

test("the map's plain menus still work if the better ones cannot load", async ({ page }) => {
  await page.route(/map-menus/, (route) => route.abort());
  await page.goto("/map");
  const county = page.locator("select#cty");
  await county.selectOption({ value: "42133" });
  await expect(page.locator("#card h2")).toHaveText("York County, Pennsylvania");
});

for (const size of SIZES)
  for (const colorScheme of ["light", "dark"] as const)
    test(`the map's county details are in tabs, ${size.width}px, ${colorScheme}`, async ({
      page,
    }) => {
      await page.setViewportSize(size);
      await page.emulateMedia({ colorScheme });
      await page.goto("/map");
      const tab = (name: string) => page.getByRole("tab", { name });
      await expect(page.getByRole("tab")).toHaveText(["Questions", "Ideas", "Rents", "Meetings"]);
      await expect(page.locator(".iq")).toBeVisible();
      await expect(page.locator(".lq-rent")).toBeHidden();
      for (const t of await page.getByRole("tab").all()) {
        await t.click();
        await expect(t).toHaveAttribute("aria-selected", "true");
        for (const b of [
          t,
          ...(await page.locator(".mt-p button:visible, .mt-p summary:visible").all()),
        ])
          expect((await b.boundingBox())!.height).toBeGreaterThanOrEqual(43.5);
      }
      // Arrow keys move between tabs, and go around at the ends.
      await tab("Questions").click();
      await page.keyboard.press("ArrowLeft");
      await expect(tab("Meetings")).toBeFocused();
      await expect(page.locator(".lq-meet")).toBeVisible();
      await page.keyboard.press("ArrowLeft");
      await expect(tab("Rents")).toBeFocused();
      await expect(page.locator(".lq-rent")).toBeVisible();
      await expectAccessible(page);
      // Another county keeps the tab, and has no tab for a part it lacks.
      await page.locator('#svg .cty[data-v="42133"]').dispatchEvent("click");
      await expect(page.locator("#card h2")).toHaveText("York County, Pennsylvania");
      await expect(tab("Rents")).toHaveAttribute("aria-selected", "true");
      await expect(tab("Meetings")).toHaveCount(0);
    });

for (const [width, height] of [
  [768, 1024],
  [1024, 768],
  [1440, 900],
] as const)
  test(`the opening fits about one screen, with no cover on top of another, ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    await expect(page.locator("#h05")).toBeVisible();
    const r = await page.evaluate(() => {
      const box = (e: Element) => e.getBoundingClientRect();
      const parts = [
        ...document.querySelectorAll(".hero-cover-art, .hero-cover-place, .hero-book"),
      ];
      const hits = parts.flatMap((a, i) =>
        parts.slice(0, i).filter((b) => {
          if (a.parentElement === b.parentElement) return false;
          const [p, q] = [box(a), box(b)];
          return (
            p.left < q.right - 1 &&
            q.left < p.right - 1 &&
            p.top < q.bottom - 1 &&
            q.top < p.bottom - 1
          );
        }),
      );
      return { hits: hits.length, tall: box(document.querySelector(".hero")!).height };
    });
    expect(r.hits).toBe(0);
    expect(r.tall).toBeLessThan(1040);
  });
