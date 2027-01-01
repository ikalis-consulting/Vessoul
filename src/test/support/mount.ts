// Mounts the real atlas engine in jsdom with an in-memory atlas. For tests only.
import shell from "@/atlas/shell.html?raw";
import { vi } from "vitest";
import type { MemoryAtlas } from "./memory-atlas";

globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
} as unknown as typeof ResizeObserver;
globalThis.CSS ??= {} as typeof CSS;
CSS.escape ??= (s: string) => s.replace(/[^\w-]/g, (c) => `\\${c}`);
Element.prototype.scrollIntoView ??= () => {};
Element.prototype.scrollTo ??= () => {};
HTMLMediaElement.prototype.pause = () => {};
globalThis.fetch = () => Promise.reject(new Error("No network in tests"));

let dispose: (() => void) | undefined;
export const settle = (ms = 320) => new Promise((r) => setTimeout(r, ms));
export const text = (selector: string) =>
  document.querySelector(selector)?.textContent?.replace(/\s+/g, " ") ?? "";
export const click = (selector: string) => {
  const el = document.querySelector<HTMLElement>(selector);
  if (!el) throw new Error(`Nothing on the page matches ${selector}`);
  el.click();
};
export const type = (selector: string, value: string, event: "input" | "change" = "input") => {
  const el = document.querySelector<HTMLInputElement>(selector);
  if (!el) throw new Error(`Nothing on the page matches ${selector}`);
  el.value = value;
  el.dispatchEvent(new Event(event, { bubbles: true }));
};
export function unmount() {
  dispose?.();
  dispose = undefined;
  document.body.innerHTML = "";
}
/** Opens the atlas at a path, as one person (or as a visitor with null). Like a real page load, nothing is left over from before.
 * With `reload: false` the page stays open, as when someone signs in or out.
 * Rank and the Decision room open in the Group Workspace, unless `mode` says "quick", which is what people see first. */
export async function open(
  atlas: MemoryAtlas,
  personId: string | null,
  path: string,
  { reload = true, mode = "work" }: { reload?: boolean; mode?: "work" | "quick" } = {},
) {
  unmount();
  if (reload) vi.resetModules();
  const { mountAtlas } = await import("@/atlas/engine.js");
  history.replaceState(null, "", path);
  document.body.innerHTML = `<div id="atlas">${shell}</div>`;
  dispose = mountAtlas(
    atlas.as(personId),
    () => Promise.reject(new Error("off")),
    (p, hash) => {
      history.pushState(null, "", `${p}#${hash}`);
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    },
    () => Promise.reject(new Error("off")),
  );
  await settle();
  if (mode === "work")
    document.querySelector<HTMLElement>('[data-a="mode"][data-v="work"]')?.click();
}
