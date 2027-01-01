// Sections 02 to 05 of the home page, and what every button in the made-up example does. See home-example.ts for the example itself.
import { BOOKS6, NAMES, Q } from "./catalog.js";
import {
  PLANS,
  PLAN_IDS,
  TAG,
  ballots,
  collective,
  fourth,
  hero,
  label,
  newHome,
  piece,
  vote,
  type HomeState,
} from "./home-example";

const LINKS = {
  repo: "https://github.com/ikalisi/Vessoul",
  docs: "https://github.com/ikalisi/Vessoul/tree/main/docs",
  talk: "https://github.com/ikalisi/Vessoul/discussions",
  method:
    "https://github.com/ikalisi/Vessoul/blob/main/docs/METHOD.md#four-things-an-average-can-hide",
};

/** What people in the example said would have to change. Shown without a name or role, as DR-06 asks. */
const CONDITIONS = [
  {
    say: "I work until six. It’s always shut when I get there.",
    does: "Open until 9 pm twice a week",
    costs: "Two evening shifts to pay",
  },
  {
    say: "I can’t pay for four kids to swim every week.",
    does: "Free swimming on Fridays",
    costs: "Less money from tickets",
  },
  {
    say: "Eight weeks a year isn’t worth the money.",
    does: "A longer season, May to September",
    costs: "A bigger heating bill",
  },
];

const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const times = (n: number, a: string, b = `${a}s`) => `${n} ${n === 1 ? a : b}`;

/** The new plan in words, from the conditions a visitor chose to answer. */
export function draft(add: number[]) {
  const extra = [
    add.includes(0) ? "late evenings" : "",
    add.includes(1) ? "free Fridays" : "",
  ].filter(Boolean);
  return (
    (add.includes(2) ? "Repair the pool for a longer season" : "Repair the pool") +
    (extra.length ? `, with ${extra.join(" and ")}` : "")
  );
}

/** Three real questions from three different places. The first set changes each day, and the button moves on from there. */
export function localQuestions(page: number, day = Math.floor(Date.now() / 864e5)) {
  const all = Object.values(Q);
  const places = BOOKS6.filter((b) => b !== "U").map((b) => all.filter((q) => q.s === b));
  const mixed = places[0]!.flatMap((_, i) => places.map((p) => p[i]!));
  return [0, 1, 2].map((i) => mixed[((day + page) * 3 + i) % mixed.length]!);
}

/* ---------- sections below the shelf ---------- */
export const heading = (n: number, title: string, id: string) =>
  `<h2 class="hh" id="${id}"><span>0${n}</span>${title}</h2>`;

const disagreement = (s: HomeState) =>
  `<section class="hs" aria-labelledby="h02"><div class="in">${heading(2, "Explore a real disagreement", "h02")}<div class="hsub"><p>Real places, hard choices. Every option helps somebody and costs somebody else. The options are our drafts for discussion, not official proposals.</p><button class="b" data-a="hmore">Show three others</button></div><ul class="local" id="hlocal">${localQuestions(
    s.page,
  )
    .map(
      (q) =>
        `<li class="${q.s}"><p class="lplace">${NAMES[q.s]}</p><h3>${esc(q.q)}</h3><p><strong>${esc(q.fig)}</strong> ${esc(q.fact)} <span class="fsrc">Source: ${q.src.map(([t, u]) => `<a href="${esc(u)}">${esc(t)}</a>`).join(", ")}. Checked December 2026.</span></p><button class="b" data-a="open" data-v="${q.id}" aria-label="See the three options: ${esc(q.t)}, ${NAMES[q.s]}">See the three options</button></li>`,
    )
    .join("")}</ul></div></section>`;

const misses = (s: HomeState) => {
  const { people, group, leader } = collective(s.order);
  const v = vote(s.order);
  const lasts = people.filter((p) => p.order[2] === leader.id).length;
  const votes = v.counts.find((c) => c.id === leader.id)!.n;
  const tie = v.winners.length > 1;
  const bar = (name: string, end: string, w: number, place: string | number) =>
    `<li><b>${place}</b><div class="t"><span>${name}</span><span>${end}</span></div><i style="width:${Math.max(3, w * 100)}%"></i></li>`;
  const result = s.full
    ? `<h3>“${label(leader.id)}” leads the group’s order</h3><ol class="bars">${group.map((g) => bar(label(g.id), `average place ${g.avg.toFixed(1)}`, (3 - g.avg) / 2, g.place)).join("")}</ol><p>${tie ? `The vote put it last, with ${times(votes, "first choice")}. But nobody ranked it last, and four people had it second.` : `This time the vote agrees. What it never showed is that ${times(lasts, "person", "people")} put this plan last.`}</p>`
    : `<h3>${tie ? `A tie: “${label(v.winners[0]!)}” and “${label(v.winners[1]!)}”` : `“${label(v.winners[0]!)}” wins`}</h3><ol class="bars">${[
        ...v.counts,
      ]
        .sort((a, b) => b.n - a.n)
        .map((c) =>
          bar(
            label(c.id),
            times(c.n, "vote"),
            c.n / 5,
            1 + v.counts.filter((x) => x.n > c.n).length,
          ),
        )
        .join(
          "",
        )}</ol><p>A vote reads 5 of the 15 places on these rankings. The other 10 are never counted.</p>`;
  return `<section class="hs alt" aria-labelledby="h03"><div class="in">${heading(3, "Discover what voting misses", "h03")}<div class="hsub"><p>The town pool is leaking. What now? Five people ranked three plans. Count the same rankings two ways.</p><div class="row" role="group" aria-label="How to count">${(
    [
      ["vote", "First choices only"],
      ["rank", "Whole rankings"],
    ] as const
  )
    .map(
      ([k, t]) =>
        `<button class="chip" data-a="hcount" data-v="${k}" aria-pressed="${s.full === (k === "rank")}">${t}</button>`,
    )
    .join(
      "",
    )}</div></div><div class="hcmp"><div>${TAG}<table class="hbal${s.full ? " full" : ""}"><caption class="sronly">What each person ranked first, second and third</caption><thead><tr><th scope="col">Person</th><th scope="col">1st</th><th scope="col">2nd</th><th scope="col">3rd</th></tr></thead><tbody>${people.map((p) => `<tr><th scope="row">${piece(p.id)}<span>${p.who}</span></th>${p.order.map((id, i) => `<td${i && !s.full ? ' class="no"' : ""}>${i && !s.full ? "Not counted" : label(id)}</td>`).join("")}</tr>`).join("")}</tbody></table><ul class="hpay">${PLAN_IDS.map((id) => `<li><strong>${label(id)}</strong> helps ${PLANS[id].h} and costs ${PLANS[id].c}.</li>`).join("")}</ul></div><div class="hres" id="hres">${result}<p class="note">Neither count tells you who can live with the result. That takes a second question, and the Atlas asks it.</p><p class="soft">Rankings can mislead too. <a href="${LINKS.method}">See where</a>.</p></div></div></div></section>`;
};

const build = (s: HomeState) => {
  const top = fourth(s.order);
  const picked = CONDITIONS.filter((_, i) => s.add.includes(i));
  return `<section class="hs" id="hfour" aria-labelledby="h04"><div class="in">${heading(4, "Build a fourth option", "h04")}<div class="hsub"><p>With three plans, the leader is always somebody’s favorite. To reach a plan that is nobody’s first choice, a group has to write it. Start from “Repair the pool” and answer what people said.</p></div>
<div class="hbuild"><div>${TAG}<h3>What would have to change?</h3><ul class="hcon">${CONDITIONS.map((c, i) => `<li><button data-a="hadd" data-v="${i}" aria-pressed="${s.add.includes(i)}"><i aria-hidden="true">${s.add.includes(i) ? "✓" : "+"}</i><span>“${c.say}”<small>${s.add.includes(i) ? "Added: " : "Add: "}${c.does}</small></span></button></li>`).join("")}</ul></div>
<div class="hnew" id="hnew"><p class="lplace">Option 4, a draft</p><h3>${s.add.length ? draft(s.add) : "Not written yet"}</h3>${picked.length ? `<dl><dt>Adds</dt>${picked.map((c) => `<dd>${c.does}</dd>`).join("")}<dt>Costs</dt>${picked.map((c) => `<dd>${c.costs}</dd>`).join("")}</dl>` : "<p>Choose at least one thing to change.</p>"}<button class="b" data-a="hask" ${s.add.length && !s.asked ? "" : "disabled"}>${s.asked ? "New round started" : "Ask everyone again"}</button>${
    s.asked
      ? `<ul class="stood wait" aria-label="Answers to the new plan">${ballots(s.order)
          .map((p) => `<li>${piece(p.id)}<span>${p.who}<small>No answer yet</small></span></li>`)
          .join(
            "",
          )}</ul><p>A new plan starts a new round. Old answers don’t carry over, and silence never counts as a yes.</p><p class="htwist"><strong>Now suppose all five rank it second, right behind their own favorite.</strong> It leads with an average place of ${top.avg.toFixed(1)}, and ${top.first === 0 ? "nobody gets their first choice" : `${times(5 - top.first, "person", "people")} would not get their first choice`}. Each of them would still have to say if they can live with it.</p>`
      : ""
  }</div></div><div class="hend"><p>Got a decision of your own?</p><button class="b" data-a="book" data-v="U">Write it with three options</button></div></div></section>`;
};

const research = () =>
  `<section class="hs alt" aria-labelledby="h05"><div class="in hlab"><div>${heading(5, "Research in progress", "h05")}<p>Community Atlas is an independent, experimental interpretation of collective decision-making concepts, made by IKALIS. It is a working prototype, separate from the original platform at <a href="https://vessoul.ai">vessoul.ai</a>.</p><p>No real group has finished a decision with it yet, so there is no evidence that it works. That is what we want to find out.</p></div><ul class="hlinks"><li><a href="${LINKS.docs}">Project documentation</a><span>The method, its limits, the rules and the open questions</span></li><li><a href="${LINKS.repo}">GitHub repository</a><span>All the code, and what is being worked on</span></li><li><a href="${LINKS.talk}">Community discussions</a><span>Ask a question, or tell us where we’re wrong</span></li></ul></div></section>`;

export const below = (s: HomeState) => disagreement(s) + misses(s) + build(s) + research();

/* ---------- what the buttons do ---------- */
type Deps = {
  S: () => { hm?: HomeState };
  render: () => void;
};
export function createHome({ S, render }: Deps) {
  const st = () => (S().hm ??= newHome());
  /* Read out, not shown: the change is already on screen beside the button. It sits outside <main>, which is drawn again each time. */
  const say = (text: string) => {
    const e = document.getElementById("hlive");
    if (e) e.textContent = text;
  };
  return {
    hero: () => hero(st().order),
    below: () => below(st()),
    actions: {
      /* Moves one plan up or down in the lifeguard's ranking. The other four people never change. */
      hmove(v: string) {
        const s = st(),
          [i, d] = v.split(":").map(Number) as [number, number],
          j = i + d;
        if (!(i in s.order) || !(j in s.order)) return;
        const order = [...s.order];
        [order[i], order[j]] = [order[j]!, order[i]!];
        s.order = order;
        s.asked = false;
        render();
        const at = (dir: number) =>
          document.querySelector<HTMLButtonElement>(`[data-a="hmove"][data-v="${j}:${dir}"]:not(:disabled)`);
        (at(d) ?? at(-d))?.focus({ preventScroll: true });
        say(
          `${label(order[j]!)} is now number ${j + 1} for the lifeguard. ${document.querySelector("#hxr h3")?.textContent ?? ""}.`,
        );
      },
      hmore() {
        st().page++;
        render();
        say("Three other questions are showing.");
      },
      hcount(v: string) {
        st().full = v === "rank";
        render();
        say(document.querySelector("#hres h3")?.textContent ?? "");
      },
      hadd(v: string) {
        const s = st(),
          i = +v,
          again = s.asked;
        s.add = s.add.includes(i) ? s.add.filter((x) => x !== i) : [...s.add, i];
        s.asked = false;
        render();
        say(
          again
            ? "You changed the plan, so everyone has to be asked again."
            : `The draft is now: ${s.add.length ? draft(s.add) : "not written yet"}.`,
        );
      },
      hask() {
        const s = st();
        if (!s.add.length) return;
        s.asked = true;
        render();
        document.querySelector<HTMLElement>("#hnew")?.setAttribute("tabindex", "-1");
        document.querySelector<HTMLElement>("#hnew")?.focus({ preventScroll: true });
        say("A new round. Nobody has answered yet.");
      },
    },
  };
}
