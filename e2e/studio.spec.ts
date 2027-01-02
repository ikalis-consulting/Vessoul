import { readFileSync } from "node:fs";
import { expect, type Page, test } from "@playwright/test";
import { expectAccessible } from "./axe";

const SHOTS = process.env["SHOTS"];
const PAGES = {
  workspace: "/studio",
  builder: "/studio/new",
  dashboard: "/dashboard/example-waterfront",
  "small-group": "/dashboard/example-pantry",
  "open-round": "/dashboard/example-school",
  report: "/report/example-waterfront",
};

// Nothing outside this machine is contacted.
test.beforeEach(({ context }) =>
  context.route(
    (url) => url.hostname !== "127.0.0.1",
    (route) => route.abort(),
  ),
);
const loaded = (page: Page) => expect(page.locator(".st-nav b").first()).toHaveText("3");

for (const width of [375, 768, 1024, 1440])
  for (const colorScheme of ["light", "dark"] as const)
    test.describe(`${width}px, ${colorScheme}`, () => {
      test.use({ viewport: { width, height: 900 }, colorScheme });
      for (const [name, path] of Object.entries(PAGES))
        test(`${name} opens and passes the accessibility scan`, async ({ page }) => {
          const errors: string[] = [];
          page.on("pageerror", (e) => errors.push(e.message));
          await page.goto(path);
          await loaded(page);
          await expect(page.locator("main h1").first()).toBeVisible();
          if (path.includes("example"))
            await expect(page.locator("main")).toContainText("Simulated");
          await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");
          await expectAccessible(page);
          expect(errors).toEqual([]);
          if (SHOTS)
            await page.screenshot({
              path: `${SHOTS}/${name}-${width}-${colorScheme}.png`,
              fullPage: true,
            });
        });
    });

test("the chart prints each count, not a running total", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/dashboard/example-waterfront");
  const numbers = page.locator("#order .recharts-label-list text");
  await expect(numbers).toHaveText(["112", "78", "58", "72", "142", "34", "64", "28", "156"]);
  await page.locator("#order").getByRole("button", { name: "Round 2" }).click();
  await expect(numbers.first()).toHaveText("57");
});

test("an open round gives nothing away (DR-03)", async ({ page }) => {
  await page.goto("/dashboard/example-school");
  await expect(page.getByText("41 people have finished, of 120 expected")).toBeVisible();
  await expect(page.locator("#order")).toHaveCount(0);
  await page.goto("/report/example-school");
  await expect(page.getByRole("heading", { name: "There is no report yet" })).toBeVisible();
});

test("the workspace finds, filters and folds", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/studio");
  await loaded(page);
  await page.getByLabel("Find a decision").fill("pantry");
  await expect(page.getByRole("status")).toContainText("1 decision for “pantry”");
  await page.getByLabel("Find a decision").fill("");
  await page.getByLabel("Organization").selectOption("Tern Landing Schools");
  await expect(page.locator(".st-row")).toHaveCount(1);
  await page.getByRole("link", { name: /^Completed/ }).click();
  await expect(page.getByText("No decision has been recorded yet.")).toBeVisible();
  await page.getByLabel("Organization").selectOption("");
  await page.getByRole("link", { name: /^Reports/ }).click();
  await expect(page.locator(".st-row")).toHaveCount(2);
  await page.getByRole("button", { name: "Hide the menu’s words" }).click();
  await expect(page.locator(".st-side")).toHaveCSS("width", "76px");
  await expect(page.getByRole("link", { name: /^Active/ })).toBeVisible();
});

async function writeDecision(page: Page) {
  await page.goto("/studio/new");
  await loaded(page);
  await page.getByRole("button", { name: "Next: alternatives" }).click();
  await expect(page.getByText("5 things need an answer")).toBeVisible();
  await expect(page.getByLabel("Title")).toBeFocused();
  await page.getByLabel("Title").fill("Front desk hours");
  await page.getByLabel("The question people will answer").fill("When should the desk open?");
  await page.getByLabel("Organization or group").fill("Library");
  await page.getByLabel("Who has the final say?").fill("Library director");
  await page.getByLabel("What happens with the result?").fill("The director decides.");
  await page.getByRole("button", { name: "Next: alternatives" }).click();
  for (const [i, name] of ["Eight", "Nine", "Ten"].entries()) {
    const part = page.locator(".st-alt").nth(i);
    await part.getByLabel("Name").fill(name);
    await part.getByLabel("What would happen").fill(`The desk opens at ${name.toLowerCase()}.`);
    await part.getByLabel("Who it helps").fill("Some people");
    await part.getByLabel("What it costs").fill("Something else");
  }
  await page.getByRole("button", { name: "Next: people" }).click();
  await page.getByLabel("How many people do you expect?").fill("4");
}

test("pressing Open twice on a slow connection opens one round", async ({ page }) => {
  await page.route(/\/studio\/Dashboard\.tsx/, async (route) => {
    await new Promise((done) => setTimeout(done, 1500));
    await route.continue();
  });
  await writeDecision(page);
  await page.getByRole("button", { name: "Next: review" }).click();
  const open = page.getByRole("button", { name: "Open round 1" });
  await open.click();
  // Gone or still there, the second press must change nothing.
  await open.click({ timeout: 500 }).catch(() => {});
  await expect(page.getByText("0 people have finished, of 4 expected")).toBeVisible();
  await expect(page.locator("#history li")).toHaveCount(1);
});

test("leaving the builder on a slow connection isn’t undone by the draft being saved", async ({
  page,
}) => {
  await page.route(/\/studio\/Workspace\.tsx/, async (route) => {
    await new Promise((done) => setTimeout(done, 1500));
    await route.continue();
  });
  await page.goto("/studio/new");
  await loaded(page);
  await page.getByLabel("Title").fill("Slow connection");
  await page.getByRole("button", { name: "Save and close" }).click();
  await expect(page.getByRole("link", { name: "Slow connection", exact: true })).toBeVisible();
  await expect(page).toHaveURL(/\/studio\?/);
});

test("a preview lists only the links that are ready", async ({ page }) => {
  await page.goto("/studio/new");
  await loaded(page);
  await page.getByText("Add a place, background or links").click();
  for (let i = 0; i < 2; i++) await page.getByRole("button", { name: "Add a link" }).click();
  await page.getByLabel("Name").nth(1).fill("Map");
  await page.getByLabel("Web address").nth(1).fill("https://example.org/map");
  await page.getByRole("button", { name: /^2\. Alternatives/ }).click();
  await page.getByRole("button", { name: "Preview what people see" }).click();
  const box = page.getByRole("dialog");
  await expect(box.getByRole("heading").first()).toBeVisible();
  // The links are on the ranking step, which may not be the first one.
  const rank = box.getByRole("button", { name: "Next: rank the alternatives" });
  if (await rank.isVisible()) await rank.click();
  await expect(box.getByText("Read more:")).toHaveText("Read more: Map");
});

test.describe("in the evening in Maine", () => {
  test.use({ timezoneId: "America/New_York" });
  test("a change made today says today’s date", async ({ page }) => {
    // 8 p.m. on January 1 there is already January 2 in UTC.
    await page.clock.setFixedTime(new Date("2027-01-02T01:00:00Z"));
    await page.goto("/studio/new");
    await loaded(page);
    await page.getByLabel("Title").fill("Evening");
    await page.getByRole("button", { name: "Save and close" }).click();
    await expect(page.locator(".st-row", { hasText: "Evening" })).toContainText(
      "Changed Jan 1, 2027",
    );
  });
});

test("a first visit offers three ways to begin, until there is a decision of one's own", async ({
  page,
}) => {
  await page.goto("/studio");
  await loaded(page);
  const begin = page.getByRole("region", { name: "Three ways to begin" });
  await expect(begin.getByRole("link")).toHaveCount(5);
  await begin.getByRole("link", { name: "Share a space" }).click();
  await expect(page.getByLabel("The question people will answer")).toHaveValue(
    "How should we use the shared room?",
  );
  // What people will see follows every letter.
  const live = page.getByRole("region", { name: "What people will see" });
  await expect(live).toContainText("Quiet space");
  await page.getByLabel("The question people will answer").fill("Who gets the room?");
  await expect(live).toContainText("Who gets the room?");
  await expectAccessible(page);
  await page.getByRole("button", { name: "Save and close" }).click();
  await expect(page.getByRole("link", { name: "How we use the room", exact: true })).toBeVisible();
  await expect(begin).toHaveCount(0);
});

test("choosing another starting point replaces the first, and a blank one is blank", async ({
  page,
}) => {
  await page.goto("/studio/new?start=meeting");
  await loaded(page);
  await expect(page.getByLabel("Title")).toHaveValue("When our group meets");
  await page.locator(".st-nav").getByRole("link", { name: "Create a decision" }).click();
  await expect(page.getByLabel("Title")).toHaveValue("");
  await page.getByRole("link", { name: "Spend some money" }).click();
  await expect(page.getByLabel("Title")).toHaveValue("How we spend the money");
});

test("a draft survives a reload, and a deleted one is gone", async ({ page }) => {
  await writeDecision(page);
  await expect(page.getByText("Draft saved in this browser")).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("Title")).toHaveValue("Front desk hours");
  await page.getByRole("button", { name: "Save and close" }).click();
  await page.getByRole("button", { name: "Delete Front desk hours" }).click();
  await page.getByRole("button", { name: "Delete it" }).click();
  await expect(page.getByRole("link", { name: "Front desk hours" })).toHaveCount(0);
});

test("a draft that was closed and opened again can still start its round", async ({ page }) => {
  await writeDecision(page);
  await expect(page.getByText("Draft saved in this browser")).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("Title")).toHaveValue("Front desk hours");
  for (const step of ["alternatives", "people", "review"])
    await page.getByRole("button", { name: `Next: ${step}` }).click();
  await page.getByRole("button", { name: "Open round 1" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Front desk hours" })).toBeVisible();
  await expect(page.getByRole("button", { name: /^Close round 1/ })).toBeVisible();
});

test("from a blank page to a report", async ({ page }) => {
  test.setTimeout(60_000);
  await page.setViewportSize({ width: 375, height: 800 });
  await writeDecision(page);
  await page.getByRole("button", { name: "Next: review" }).click();
  await page.getByRole("button", { name: "Preview what people see" }).click();
  await expect(page.getByRole("dialog")).toContainText("Nothing here is kept");
  await expectAccessible(page);
  await page.getByRole("dialog").getByRole("button", { name: "Close" }).click();
  await page.getByRole("button", { name: "Open round 1" }).click();

  const close = page.getByRole("button", { name: "Close round 1 and show results" });
  await expect(close).toBeDisabled();
  for (let i = 0; i < 3; i++) {
    await page.getByRole("button", { name: "Add a test answer" }).click();
    const box = page.getByRole("dialog");
    await box.getByLabel("One thing you care about").fill(["Evenings count", "", ""][i]!);
    await box.getByRole("button", { name: /^Next/ }).click();
    if (i) {
      if (i === 1) await expectAccessible(page);
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/score-375.png` });
      await box
        .getByRole("group", { name: "“Evenings count”" })
        .getByLabel("Very important")
        .check();
      await box.getByRole("button", { name: "Next: rank the alternatives" }).click();
    }
    // The start is random, so Nine is moved to the top with the keyboard.
    for (const up = box.getByRole("button", { name: "Move Nine up" }); await up.isEnabled();)
      await up.press("Enter");
    await box.getByRole("button", { name: "Next: could you live with them?" }).click();
    const nine = box.getByRole("group", { name: "Nine" });
    await nine.getByLabel(i ? "I can live with this" : "I need something changed").check();
    if (!i) await box.getByLabel("What would need to change?").fill("Open late one day a week.");
    if (SHOTS && !i) await page.screenshot({ path: `${SHOTS}/answer-375.png` });
    await box.getByRole("button", { name: "Add this test answer" }).click();
    await box.getByRole("button", { name: "Close" }).click();
  }
  await expect(page.getByText("3 people have finished, of 4 expected")).toBeVisible();
  await expect(page.locator("#order")).toHaveCount(0);
  await close.click();

  await expect(page.locator(".st-figs")).toContainText("2 of 3, for Nine");
  await expect(page.locator("#change")).toContainText("Open late one day a week.");
  await expectAccessible(page);

  // A revised alternative takes the place of Ten, and the same people answer again.
  const morph = page.locator("#morph");
  await morph.getByRole("button", { name: "Open round 2 with D" }).click();
  await expect(morph.getByText("6 things are missing.")).toBeVisible();
  await morph.getByLabel("Another part of Nine").fill("Opens at nine");
  await morph.getByLabel("Another part of Nine").press("Enter");
  await morph.getByLabel("Another part of Eight").fill("Early on Mondays");
  await morph.getByRole("button", { name: "Add this part of Eight" }).click();
  await expect(morph.getByLabel("What would happen")).toHaveValue(
    "A plan with opens at nine and early on Mondays.",
  );
  await morph.getByLabel("Name").fill("Nine, with a late day");
  await morph.getByLabel("Who it helps").fill("People who work days");
  await morph.getByLabel("What it costs").fill("One longer shift");
  await morph.getByLabel("Open late one day a week.").check();
  await morph.getByRole("radio", { name: "Ten" }).check();
  await expectAccessible(page);
  if (SHOTS) await morph.screenshot({ path: `${SHOTS}/morph-own-375.png` });
  await morph.getByRole("button", { name: "Open round 2 with D" }).click();
  await expect(page.getByText("0 people have finished round 2")).toBeVisible();
  await expect(page.getByText("Below is what round 1 showed.")).toBeVisible();
  await expect(page.locator("#common")).toHaveCount(0);
  for (let i = 0; i < 3; i++) {
    await page.getByRole("button", { name: "Add a test answer" }).click();
    const box = page.getByRole("dialog");
    await expect(box).toContainText("Your order last time: 1. Nine");
    await expect(box).toContainText("Written to answer: “Open late one day a week.”");
    const late = "Nine, with a late day";
    for (const up = box.getByRole("button", { name: `Move ${late} up` }); await up.isEnabled();)
      await up.press("Enter");
    await box.getByRole("button", { name: "Next: could you live with them?" }).click();
    await box.getByRole("group", { name: late }).getByLabel("I support this").check();
    await box
      .getByRole("group", { name: "Nine", exact: true })
      .getByLabel("I need something changed")
      .check();
    if (!i) await box.getByLabel("What would need to change?").fill("Open late one day a week.");
    await box.getByRole("button", { name: "Add this test answer" }).click();
    await box.getByRole("button", { name: "Close" }).click();
  }
  await page.getByRole("button", { name: "Close round 2 and show results" }).click();
  await expect(page.locator(".st-figs")).toContainText("3 of 3, for Nine, with a late day");
  await expect(page.locator("#common")).toContainText("Evenings count");
  await expect(page.locator("#next")).toContainText("Kept opens at nine (from B)");
  const record = page.getByRole("button", { name: "Record the decision" });
  await page.locator("#decision").getByRole("radio", { name: "Nine, with a late day" }).check();
  await page.getByLabel("Why?").fill("Most people could live with it.");
  await record.click();
  await expect(page.getByText("1 concern still needs a reply.")).toBeVisible();
  await page
    .locator("#decision")
    .getByLabel("“Open late one day a week.”")
    .fill("Thursdays, until eight.");
  await page.getByLabel("Task").fill("Change the sign");
  await record.click();
  await expect(page.locator("#decision")).toContainText("Change the sign");
  await expect(page.locator("#decision")).toContainText("Final say: Library director.");

  await page.getByRole("link", { name: "Open the decision report" }).click();
  await expect(page.locator(".rp")).toContainText("The decision: Nine, with a late day.");
  await expect(page.locator(".rp")).toContainText("Thursdays, until eight.");
  await expect(page.locator(".rp")).toContainText("Test answers only");

  // Answers are never stored, so a reload clears them and says so.
  await page.reload();
  await expect(page.getByRole("heading", { name: "There is no report yet" })).toBeVisible();
  await page.getByRole("link", { name: "Go to the dashboard" }).click();
  await expect(page.getByRole("heading", { name: "The test answers are gone" })).toBeVisible();
  await expect(page.locator("#decision")).toContainText("Most people could live with it.");
  await page.getByRole("button", { name: "Start round 1 again" }).click();
  await expect(page.getByText("0 people have finished")).toBeVisible();
});

test("parts are dragged into a new alternative, on an example that can't be changed", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/dashboard/example-pantry");
  await page.waitForLoadState("networkidle");
  const drop = page.locator(".st-drop");
  const part = page.locator('[data-part="a|Meet in person"]');
  await part.scrollIntoViewIfNeeded();
  const from = (await part.boundingBox())!;
  const to = (await drop.boundingBox())!;
  await page.mouse.move(from.x + 120, from.y + 20);
  await page.mouse.down();
  await page.mouse.move(from.x + 160, from.y + 30, { steps: 4 });
  await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 12 });
  await expect(drop).toHaveAttribute("data-over", "");
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/drag.png` });
  await page.mouse.up();
  await expect(drop).toContainText("Meet in person from Tuesday evening");
  // Adding and taking out with the keyboard keeps the focus in place.
  await page.getByRole("button", { name: "Add Keep it to one hour" }).press("Enter");
  await expect(drop).toContainText("Keep it to one hour");
  const same = page
    .locator(".st-bank")
    .getByRole("button", { name: "Take out Keep it to one hour" });
  await expect(same).toBeFocused();
  await same.press("Enter");
  await expect(drop).not.toContainText("Keep it to one hour");
  await expect(page.getByRole("button", { name: "Add Keep it to one hour" })).toBeFocused();
  await expect(page.getByRole("button", { name: /Open round 2/ })).toHaveCount(0);
});

test("the map and its list show the same links", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/dashboard/example-waterfront");
  const map = page.locator("#map");
  await map.getByRole("button", { name: "E. The Living Waterfront, revised" }).click();
  await expect(map).toContainText("179 of 248 (72%) could live with it in round 2.");
  await map.locator(".st-why").getByRole("button", { name: "D. The Living Waterfront" }).click();
  await expect(map.locator("#node-d")).toBeFocused();
  await map.getByRole("button", { name: "Map", exact: true }).click();
  await expect(map.locator(".ng-node")).toHaveCount(14);
  await expectAccessible(page);
  if (SHOTS) await map.screenshot({ path: `${SHOTS}/map.png` });
});

test("the report prints without the menu, and downloads as totals and as a page", async ({
  page,
}) => {
  await page.goto("/report/example-waterfront");
  await expect(page.locator(".rp h1")).toHaveText("The old cannery lot");
  const save = async (name: string) => {
    const [file] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("button", { name }).click(),
    ]);
    return { name: file.suggestedFilename(), text: readFileSync(await file.path(), "utf8") };
  };
  const csv = await save("Spreadsheet (CSV)");
  expect(csv.name).toBe("the-old-cannery-lot-report.csv");
  expect(csv.text).toContain(
    'Could live with it,2,"The Living Waterfront, revised",No answer,18,248',
  );
  const html = await save("Web page (HTML)");
  expect(html.text).toContain("Simulated example");
  expect(html.text).not.toContain("<script");
  await page.emulateMedia({ media: "print" });
  await expect(page.locator(".st-side")).toBeHidden();
  await expect(page.locator(".rp-tools").first()).toBeHidden();
  await expect(page.locator(".rp")).toBeVisible();
  if (SHOTS) await page.pdf({ path: `${SHOTS}/report.pdf`, format: "Letter" });
});
