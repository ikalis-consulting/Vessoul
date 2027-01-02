import { expect, type Page, test } from "@playwright/test";
import { expectAccessible } from "./axe";

const PAGE = "/living-atlas";

// Nothing outside this machine is contacted.
test.beforeEach(({ context }) =>
  context.route(
    (url) => url.hostname !== "127.0.0.1",
    (route) => route.abort(),
  ),
);

const tap = (page: Page, name: string) => page.getByRole("button", { name, exact: true }).click();
const plans = (page: Page) => page.locator(".rank h2").allTextContents();
const pick = (page: Page, id: string) => page.locator(`#${id}`).check({ force: true });

/** From the front page to the three plans. */
async function toRank(page: Page) {
  await page.goto(PAGE);
  // The buttons react only once the page has taken over from the server's HTML.
  await expect(async () => {
    await tap(page, "Play the Waterfront");
    await expect(page.getByText("1 of 8")).toBeVisible({ timeout: 500 });
  }).toPass();
  await tap(page, "Skip the story");
}

for (const width of [360, 390, 768, 1440])
  for (const colorScheme of ["light", "dark"] as const)
    test.describe(`the Living Atlas, ${width}px, ${colorScheme}`, () => {
      test.use({ viewport: { width, height: 900 }, colorScheme, hasTouch: width < 700 });
      test("the whole story, then a second version", async ({ page }) => {
        test.slow(); // Eight steps, with an accessibility scan at each.
        const errors: string[] = [];
        page.on("pageerror", (e) => errors.push(e.message));
        page.on("console", (m) => {
          if (m.type() === "error" && !m.text().includes("ERR_FAILED")) errors.push(m.text());
        });
        const title = page.getByRole("heading", { level: 1 });
        const look = async (name: string) => {
          // The site fades button colors. Contrast is only right once that has ended, and a fade that restarts starts the wait again.
          await expect.poll(() => page.evaluate(() => document.getAnimations().length)).toBe(0);
          await expectAccessible(page);
          if (process.env["SHOTS"]) {
            await page.waitForTimeout(450);
            const path = `${process.env["SHOTS"]}/${width}-${colorScheme}-${name}.png`;
            await page.screenshot({ path, fullPage: true });
          }
        };

        await page.goto(PAGE);
        await expect(title).toHaveText("What happens when we disagree?");
        await expect(page.locator(".react-flow__node").first()).toBeVisible();
        await look("01-front");

        await toRank(page);
        await tap(page, "Back");
        await tap(page, "Go on");
        await tap(page, "Go on");
        await pick(page, "token-lantern");
        await look("02-bench");
        await tap(page, "Leave it on the bench");

        const park = "Public waterfront park";
        const up = page.getByRole("button", { name: `Move ${park} up` });
        while (await up.isEnabled()) await up.click();
        expect((await plans(page))[0]).toBe(park);
        await look("03-rank");
        await tap(page, "This is my order");
        await page.getByText("Getting down to the water").click();
        await look("04-why");
        await tap(page, "Continue");
        await pick(page, "r1-park-support");
        await pick(page, "r1-homes-needs");
        await look("05-accept");
        // One plan is left blank on purpose. It must never count as a yes (DR-01).
        await expect(page.getByText("1 unanswered.")).toBeVisible();
        await tap(page, "Finish and show the group");

        for (const last of [false, false, false, true]) {
          await tap(page, "Unwrap the parcel");
          if (last) await look("06-parcel");
          await tap(page, last ? "Put the day together" : "Next parcel");
        }
        for (const who of ["Café owner", "Deckhand", "Renter"]) await tap(page, who);
        await tap(page, "Who was it?");
        await expect(title).toHaveText("That was you.");
        await look("07-together");
        await tap(page, "See what they want");

        for (const view of ["Preferences", "Priorities", "Tensions", "Common ground"]) {
          await tap(page, view);
          await look(`08-${view}`);
        }
        await tap(page, "Build a fourth option");
        for (const idea of [
          "Affordable homes",
          "First homes for locals",
          "Open waterfront path",
          "Working dock",
        ])
          await tap(page, `Add ${idea}`);
        await page.locator("#morph-name").fill("<b>Harbor homes</b>");
        await look("09-studio");
        await tap(page, "Ask everyone");
        // Four made-up people answer. The visitor is waiting, not a yes.
        await expect(page.getByText("4 of 5 can accept it. You haven’t answered.")).toBeVisible();
        await pick(page, "v1-accept");
        await expect(page.getByText("5 of 5 can accept it.")).toBeVisible();
        await look("10-asked");
        // A changed plan is a new version, so the answers go (DR-04).
        await tap(page, "Add Small local shops");
        await expect(page.getByText("answers to version 1 don’t count here")).toBeVisible();
        await tap(page, "Ask everyone again");
        await expect(page.getByText("4 of 5 can accept it. You haven’t answered.")).toBeVisible();
        await tap(page, "See what changed");

        await expect(title).toHaveText("4 of 5 can accept this. It was 3.");
        for (const [stop, at] of [
          ["Five perspectives", "0"],
          ["What they need", "1"],
          ["One new proposal", "3"],
        ] as const) {
          await tap(page, stop);
          // The picture takes a moment to get there.
          await expect(page.locator("#scrub")).toHaveValue(at);
          await look(`11-${stop}`);
        }
        await expect(page.locator(".final b")).toHaveText("<b>Harbor homes</b>");
        expect(errors).toEqual([]);
        // Answers never go in browser storage. What stays is the random card order (DR-10) and the router's scroll positions.
        const kept = await page.evaluate(() => [
          Object.keys(localStorage),
          Object.keys(sessionStorage).filter((k) => !k.startsWith("tsr-scroll")),
        ]);
        expect(kept).toEqual([[], ["atlas-order"]]);
      });
    });

test("the cards move by dragging, and by keyboard with the focus kept", async ({ page }) => {
  await toRank(page);
  const was = await plans(page);
  // The cards can be dragged once that part has loaded, so try until one moves.
  await expect(async () => {
    const grip = (await page.locator(".qgrip").first().boundingBox())!;
    const last = (await page.locator(".rank").last().boundingBox())!;
    await page.mouse.move(grip.x + 20, grip.y + 20);
    await page.mouse.down();
    await page.mouse.move(grip.x + 20, last.y + last.height - 10, { steps: 12 });
    await page.mouse.up();
    await expect.poll(() => plans(page), { timeout: 1500 }).toEqual([was[1], was[2], was[0]]);
  }).toPass();

  await page.getByRole("button", { name: `Move ${was[0]} up` }).focus();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Enter");
  expect(await plans(page)).toEqual(was);
  await expect(page.getByRole("button", { name: `Move ${was[0]} down` })).toBeFocused();
});

test("an idea can be dragged into the Morph, and a plan that is too big is refused", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  // Every place the first idea is ever drawn.
  await page.addInitScript(() => {
    const seen = ((window as unknown as { seen: string[] }).seen = []) as string[];
    const look = () => {
      const at = document.querySelector<HTMLElement>('.react-flow__node[data-id="homes"]')?.style
        .transform;
      if (at && !seen.includes(at)) seen.push(at);
      requestAnimationFrame(look);
    };
    look();
  });
  await toRank(page);
  await tap(page, "This is my order");
  await tap(page, "Skip this");
  await tap(page, "Finish and show the group");
  await tap(page, "Skip to the map");
  await tap(page, "Build a fourth option");
  await page.locator('.react-flow__node[data-id="homes"]').hover({ position: { x: 40, y: 20 } });
  const morph = (await page.locator('.react-flow__node[data-id="morph"]').boundingBox())!;
  // The map opens with everything in its place, so a quick press picks up what it was aimed at.
  expect(await page.evaluate(() => (window as unknown as { seen: string[] }).seen)).toHaveLength(1);
  await page.mouse.down();
  await page.mouse.move(morph.x + 100, morph.y + 200, { steps: 8 });
  await page.mouse.up();
  await expect(page.getByRole("button", { name: "Remove Affordable homes" })).toBeVisible();
  for (const idea of ["Residents’ parking", "Visitor hotel", "Working dock"])
    await tap(page, `Add ${idea}`);
  await page.getByRole("button", { name: "Ask everyone", exact: true }).click({ force: true });
  await expect(page.locator(".side-note, .hint", { hasText: "too much space" })).toBeVisible();
  await expect(page.getByText("Version 1")).toHaveCount(0);
});

test("the home page links to it, and search engines are asked to skip it", async ({
  page,
  request,
}) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Play the Living Atlas" })).toBeVisible();
  await page.goto(PAGE);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");
  expect(await (await request.get("/sitemap.xml")).text()).not.toContain(PAGE);
});
