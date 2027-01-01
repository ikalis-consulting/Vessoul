import { cover, coverTitle } from "./book-art.js";

// A small, public preview. Kept separate from the full catalog so the opening can be server-rendered.
// Tests compare this wording to me-1; it never supplies facts or answers to Arti.
export const WATERFRONT = {
  question: "How should a coastal town use its limited waterfront?",
  options: [
    ["Protect commercial fishing", "Fishing crews, boatyards and buyers", "Owners give up higher-paying uses"],
    ["Grow tourism and recreation", "Shops, hotels and seasonal workers", "Crowding and pricier dock space"],
    ["Mix uses on one waterfront", "Both trades share the space and cost", "Visitors and working docks in tight quarters"],
  ],
};
const BOOKS: readonly (readonly [string, string])[] = [
  ["ME", "Maine"], ["PA", "Pennsylvania"], ["MA", "Massachusetts"],
  ["DC", "Washington, D.C."], ["NJ", "New Jersey"], ["U", "Your community"],
];

export function heroScene(selected: string, turnAt: number) {
  const elapsed = turnAt ? Math.max(0, Date.now() - turnAt) : 400;
  const turning = elapsed < 350;
  return `<div class="hero-scene" aria-label="Explore the community books" role="region">
    <div class="hero-orbit${turning ? " turning" : ""}" data-turn-at="${turnAt}"${turning ? ` style="--hero-delay:-${elapsed}ms"` : ""}>
      <div class="hero-path" aria-hidden="true"></div>
      ${BOOKS.map(([id, place], i) => `<button class="hero-cover ${id} hc${i}" data-a="book" data-v="${id}" aria-label="${coverTitle(id)} ${place} — Open this book" aria-pressed="${selected === id}"><span class="hero-cover-art">${cover(id, "hero")}</span> <span class="hero-cover-place">${place}</span></button>`).join("")}
    </div>
    <article class="hero-book" aria-labelledby="hero-question">
      <div class="hero-book-left ME"><span class="hero-chapter">Maine / Working waterfront</span><h2 id="hero-question">${WATERFRONT.question}</h2><div class="hero-waterfront" aria-hidden="true">${cover("ME", "preview")}</div><p>Options are drafts for discussion, not official proposals.</p></div>
      <div class="hero-book-right"><ol>${WATERFRONT.options.map(([name, helps, costs]) => `<li><h3>${name}</h3><p><strong>Helps</strong> ${helps}</p><p><strong>Costs</strong> ${costs}</p></li>`).join("")}</ol></div>
    </article>
  </div>`;
}