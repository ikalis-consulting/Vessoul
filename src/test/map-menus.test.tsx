import { act } from "react";
import { afterEach, expect, it, vi } from "vitest";
import { createMapMenus } from "@/atlas/map-menus";

const PLAIN = `<label for="cty">County</label><select id="cty">
  <optgroup label="Maine"><option value="1">York</option><option value="2">Waldo</option></optgroup>
  <optgroup label="Pennsylvania"><option value="3">York</option><option value="4">Erie</option></optgroup>
</select>`;
/** Draws the plain menu, as the engine does. jsdom misreads "selected" inside groups, so the value is set here. */
const draw = (value: string) => {
  document.body.innerHTML = PLAIN;
  document.querySelector("select")!.value = value;
};
const button = () => document.querySelector<HTMLButtonElement>("button#cty")!;
const press = (el: Element, key: string) =>
  act(async () => {
    el.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }));
    el.dispatchEvent(new KeyboardEvent("keyup", { key, bubbles: true }));
  });

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let menus: ReturnType<typeof createMapMenus>;
afterEach(async () => {
  await act(async () => {
    menus.dispose();
    await new Promise((r) => setTimeout(r, 20));
  });
  document.body.innerHTML = "";
});

it("keeps the same button when the page is redrawn, and names the state", async () => {
  menus = createMapMenus(() => {});
  draw("1");
  await act(async () => menus.sync(document.body));
  const first = button();
  expect(first.textContent).toBe("York, Maine");
  draw("3");
  await act(async () => menus.sync(document.body));
  expect(button()).toBe(first);
  expect(button().textContent).toBe("York, Pennsylvania");
});

it("passes a choice to the plain menu, and says when it is open and shut", async () => {
  const closed = vi.fn();
  menus = createMapMenus(closed);
  draw("1");
  await act(async () => menus.sync(document.body));
  const chosen = vi.fn();
  document.body.addEventListener("change", (e) => chosen((e.target as HTMLSelectElement).value));
  await press(button(), "Enter");
  expect(menus.isOpen()).toBe(true);
  await act(async () =>
    [...document.querySelectorAll<HTMLElement>('[role="option"]')]
      .find((o) => o.textContent === "Erie")!
      .click(),
  );
  expect(chosen).toHaveBeenCalledWith("4");
  expect(menus.isOpen()).toBe(false);
  expect(closed).toHaveBeenCalled();
});

it("ignores a blank choice, which a browser's autofill can send", async () => {
  menus = createMapMenus(() => {});
  draw("1");
  await act(async () => menus.sync(document.body));
  const chosen = vi.fn();
  const plain = document.querySelector<HTMLSelectElement>("#cty ~ select, .mm + select")!;
  plain.addEventListener("change", () => chosen(plain.value));
  const filled = document.querySelector<HTMLSelectElement>(".mm select")!;
  await act(async () => {
    filled.value = "";
    filled.dispatchEvent(new Event("change", { bubbles: true }));
  });
  expect(chosen).not.toHaveBeenCalled();
  expect(plain.value).toBe("1");
});
