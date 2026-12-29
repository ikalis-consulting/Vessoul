// The real atlas engine and styles, with an in-memory atlas in place of the database. Tests only; never part of the app.
import "@/styles.css";
import shell from "@/atlas/shell.html?raw";
import { mountAtlas } from "@/atlas/engine.js";
import { MemoryAtlas } from "@/test/support/memory-atlas";

const atlas = new MemoryAtlas();
let dispose: (() => void) | undefined;
const mount = (person: string | null, path: string) => {
  dispose?.();
  history.replaceState(null, "", path);
  document.getElementById("atlas")!.innerHTML = shell;
  const off = () => Promise.reject(new Error("off"));
  dispose = mountAtlas(
    atlas.as(person),
    off,
    (p, hash) => {
      history.pushState(null, "", `${p}#${hash}`);
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    },
    off,
  );
};
/** Hands the page to one fictional person, or to a visitor with null. The last person signs out first, without a reload. */
const as = async (person: string | null, path: string) => {
  mount(null, path);
  await new Promise((done) => setTimeout(done, 50));
  if (person) mount(person, path);
};
Object.assign(window, { atlas, as });
