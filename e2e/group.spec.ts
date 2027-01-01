import { expect, test, type Page } from "@playwright/test";
import type { MemoryAtlas } from "../src/test/support/memory-atlas";
import { expectAccessible } from "./axe";

// One question, five fictional people and an organizer, from ranking to a new round. Nothing leaves the page's memory.
type Harness = { atlas: MemoryAtlas; as: (person: string | null, path: string) => Promise<void> };
const ROOM = "/decision-room#me-1";
const open = (page: Page, person: string | null, path = ROOM) =>
  page.evaluate(([p, to]) => (window as unknown as Harness).as(p!, to!), [person, path] as const);
/** Opens a page in the Group Workspace, which shows everything at once. Quick Rank has its own test at the end. */
async function as(page: Page, person: string | null, path = ROOM) {
  await open(page, person, path);
  const work = page.locator('[data-a="mode"][data-v="work"]');
  if (await work.count()) await work.click();
}

async function rank(page: Page, person: string, order: string[]) {
  await as(page, person);
  await expect(page.locator(".op")).toHaveCount(order.length);
  for (const id of order) await page.locator(`.op[data-v="${id}"]`).click();
  await page.locator("#who").fill(person);
  await page.locator('[data-a="submit"]').click();
  await expect(page.locator("#rank")).toContainText("Your ranking is in.");
}

test.beforeEach(async ({ context, page }) => {
  await context.route(
    (url) => url.hostname !== "127.0.0.1",
    (route) => route.abort(),
  );
  await page.goto("/");
  await page.waitForFunction(() => "as" in window);
  await page.evaluate(() => (window as unknown as Harness).atlas.organize("room:me-1", "Olive"));
});

test("a group ranks, sees its order, answers, and starts again after a new option", async ({
  page,
}) => {
  const people: [string, string[]][] = [
    ["Ana", ["a", "b", "c"]],
    ["Ben", ["b", "c", "a"]],
    ["Cal", ["b", "a", "c"]],
    ["Dee", ["c", "b", "a"]],
    ["Eli", ["a", "c", "b"]],
  ];
  for (const [who, order] of people) await rank(page, who, order);

  // Hidden until the organizer shows it (DR-03).
  await as(page, null);
  await expect(page.locator("#rank")).not.toContainText("average place");
  await expect(page.locator("#result")).toHaveCount(0);
  await as(page, "Olive");
  await page.locator('[data-a="orgshow"]').click();
  await expect(page.locator("#result .bars li")).toHaveCount(3);

  // Nobody has answered yet, and nobody is counted as a yes (DR-01).
  await expect(page.locator("#live .tally")).toHaveText("0 of 5");
  const answer = async (who: string, v: string) => {
    await as(page, who);
    await page.locator(`#live [data-a="live"][data-v$=":${v}"]:not([disabled])`).click();
  };
  await answer("Ben", "yes");
  await answer("Dee", "but");
  await answer("Ana", "no");
  await expect(page.locator("#live .tally")).toHaveText("2 of 5");
  await expect(page.locator("#live .lsum")).toContainText("2 not answered");
  await expect(page.locator("#live .cgl li")).toHaveCount(2);
  await expectAccessible(page);

  // Only the reader's own answer has buttons. Everyone else's is a sentence, including "no answer yet" (DR-07).
  await expect(page.locator('#live [data-a="live"]')).toHaveCount(3);
  await expect(page.locator("#live .said")).toHaveCount(4);
  await expect(page.locator("#live .said", { hasText: "No answer yet" })).toHaveCount(2);

  // Other people go by an alias, and the reader's own entry says so (DR-06).
  await expect(page.locator("#live .ppl")).toContainText("You (others see “Person");
  await expect(page.locator("#live .ppl strong", { hasText: /^Person \d$/ })).toHaveCount(4);
  await expect(page.locator("#main")).not.toContainText(/Ben|Cal\b|Dee|Eli\b/);
  await page.screenshot({ path: test.info().outputPath("aliases.png"), fullPage: true });
  await as(page, "Olive");
  await expect(page.locator("#org")).toContainText("Person 1");
  await expect(page.locator("#main")).not.toContainText(/Ana|Ben|Cal\b|Dee|Eli\b/);
  await page.screenshot({ path: test.info().outputPath("aliases-organizer.png"), fullPage: true });

  // A visitor gets totals and no names.
  await as(page, null);
  await expect(page.locator("#live .tally")).toHaveText("2 of 5");
  await expect(page.locator("#main")).not.toContainText("Ana");

  // A new option starts a new round. No answer carries over (DR-04).
  await as(page, "Ben");
  await page.locator("#mixn").fill("Shared docks by season");
  await page.locator('[data-a="addopt"]').click();
  await expect(page.locator(".op")).toHaveCount(4);
  await expect(page.locator("#live")).toHaveCount(0);
  await expect(page.locator("#main")).toContainText("Earlier rounds");
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 360, height: 740 }, hasTouch: true });
  test("ranking works by touch, with buttons at least 44 px tall (A11Y-03)", async ({ page }) => {
    await as(page, "Ana");
    for (const id of ["a", "b", "c"]) await page.locator(`.op[data-v="${id}"]`).tap();
    await page.locator('[data-a="mvup"][data-v="c"]').tap();
    await expect(page.locator(".myord li").nth(1)).toContainText(
      // The title without the words added for screen readers, such as ", ranked 2."
      await page
        .locator('.op[data-v="c"] strong')
        .evaluate((e) => e.firstChild!.textContent!.trim()),
    );
    const small = await page
      .locator("#main button:visible")
      .evaluateAll((all) =>
        all.filter((b) => b.getBoundingClientRect().height < 43.5).map((b) => b.textContent),
      );
    expect(small).toEqual([]);
    await expectAccessible(page);
  });
  test("aliases fit in the list of answers", async ({ page }) => {
    await page.evaluate(() => {
      const { atlas } = window as unknown as Harness;
      for (const [i, who] of ["Ana", "Ben", "Cal"].entries()) {
        const live = { v: i ? "no" : "yes", for: "a>b>c", note: i ? "Six months of notice" : "" };
        const order = ["a", "b", "c"];
        const ranking = { q: "me-1", set: "a|b|c", order, who, role: "Fisher", why: "", live };
        atlas.add("responses", `r${i}`, who, ranking);
      }
      atlas.group("room:me-1").shown = ["a|b|c"];
    });
    for (const [path, name] of [
      [ROOM, "room"],
      ["/results", "results"],
    ] as const) {
      await as(page, "Ana", path);
      await expect(page.locator("#main")).toContainText("You (others see “Person");
      await expectAccessible(page);
      await page.screenshot({ path: test.info().outputPath(`${name}.png`), fullPage: true });
    }
  });
  test("the Rank page grid fits and passes the scan", async ({ page }) => {
    await as(page, "Ana", "/rank#rank-me");
    await expect(page.locator("#grid")).toBeVisible();
    await expectAccessible(page);
    await page.screenshot({ path: test.info().outputPath("rank-phone.png"), fullPage: true });
  });
});

for (const width of [390, 1440])
  test(`a question someone wrote has its own map marker that opens it, ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.evaluate(() =>
      (window as unknown as Harness).atlas.add("questions", "ferry", "Ana", {
        q: "How should the ferry run in winter?",
        o: ["Daily", "Weekdays", "Weekends"],
        f: "23005",
      }),
    );
    await as(page, "Ana", "/map");
    const marker = page.locator('#svg .pin[data-v="u-ferry"]');
    await expect(marker).toHaveAttribute("aria-label", "Community question in Cumberland");
    await expect(page.getByRole("button", { name: "Maine, 5 questions" })).toBeVisible();
    for (const place of ["all", "ME"]) {
      await page.locator(`button[data-a="zoom"][data-v="${place}"]`).click();
      const gap = await page.evaluate(() => {
        const at = [...document.querySelectorAll("#svg .pin circle:first-child")].map((e) => {
          const b = e.getBoundingClientRect();
          return [b.x + b.width / 2, b.y + b.height / 2, b.width] as const;
        });
        return Math.min(
          ...at.flatMap((a, i) => at.slice(0, i).map((b) => Math.hypot(a[0] - b[0], a[1] - b[1]))),
          ...at.map((a) => a[2]),
        );
      });
      expect(gap, place).toBeGreaterThan(43.5);
    }
    await marker.click();
    await expect(page.locator("#main")).toContainText("How should the ferry run in winter?");
  });
