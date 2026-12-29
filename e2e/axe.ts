import { createRequire } from "node:module";
import { expect, type Page } from "@playwright/test";

const source = createRequire(import.meta.url).resolve("axe-core/axe.min.js");

/** No WCAG 2.2 AA problem that axe can find, and nothing wider than the screen. It cannot replace a person using a screen reader. */
export async function expectAccessible(page: Page) {
  await page.addScriptTag({ path: source });
  const found = await page.evaluate(async () => {
    const axe = (window as unknown as { axe: typeof import("axe-core") }).axe;
    const { violations } = await axe.run(document, {
      runOnly: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"],
    });
    return violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
  });
  expect(found).toEqual([]);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
    "sideways page scrolling",
  ).toBeLessThanOrEqual(0);
}
