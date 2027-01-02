// Quick Rank: one person, one ranking, four steps. It works on a Decision room question, on a Rank board and on a made-up
// question for guests. The Group Workspace beside it is the page that was here before, unchanged.
// Nothing typed here leaves the page until the person saves, and none of it goes into browser storage.
import { boardPicture, optionWords } from "./option-words";
import { renderToStaticMarkup } from "react-dom/server";
import { RankingOptions } from "@/components/RankingOptions";
import { analyzeDecision, METHOD_NOTE, METHODS } from "./insights";
import { emptySlots, isDone, layout, placeAt, placeNext, takeBack } from "./quick-order";
import { optionOrder } from "./option-order";
import { groupOrder } from "./ranking.js";
import { DEMO } from "./demo-data";
import { SEAT, play } from "./demo-play";

const STEPS = ["Rank", "Explain", "Group order", "Can you live with it?"];
const RANK = 1,
  WHY = 2,
  SEE = 3,
  AGAIN = 4;
/** Said where it matters: beside the cards, and where a ranking is saved. */
const PRIVATE =
  "The group can’t see your ranking until an organizer shows the result. Organizers can see it sooner, without your name.";
const QUESTIONS = [
  ["why", "Why did you put this first?"],
  ["worry", "What concerns you about your last choice?"],
  ["change", "What might change your mind?"],
];
const MADE_UP = '<p class="exb">Example. These people are made up.</p>';

export function createQuick(d) {
  const { esc, plural, storage } = d;
  const S = d.S;

  /* ---------- what is being ranked ---------- */

  const demoSubject = () => ({
    key: "demo",
    shuffle: "demo",
    demo: true,
    q: DEMO.q,
    place: DEMO.place,
    roles: [],
    opts: DEMO.options.map((o) => ({ id: o.id, l: o.l, h: o.h, c: o.c, ...words("", o.id) })),
  });
  const words = (q, id) => {
    const w = optionWords(q, id);
    return { s: w.s, p: w.p };
  };
  const roomSubject = () => {
    const q = d.getQ(S().q);
    if (!q) return null;
    const all = d.opts(q),
      set = d.setKey(all),
      by = Object.fromEntries(all.map((o) => [o.id, o.l]));
    return {
      key: `room:${q.id}:${set}`,
      // The same name the Group Workspace uses, so a person sees one order in both (DR-10).
      shuffle: q.id,
      gid: `room:${q.id}`,
      set,
      kind: "room",
      q: q.q,
      roles: q.who,
      entry: d
        .all("responses")
        .find((r) => r.q === q.id && r.set === set && d.mine("responses", r.id)),
      round: storage.round(`room:${q.id}`, set),
      opts: all.map((o) => {
        const from = (o.mix || []).map((m) => by[m]).filter(Boolean);
        return {
          id: o.id,
          l: o.l,
          h: o.h,
          c: o.c,
          ...words(q.id, o.id),
          ...(o.arti
            ? {
                s: o.d,
                by: `Morph. ${o.edited ? "Draft by Arti, edited by a contributor" : "Draft by Arti, added without changes"}`,
              }
            : {}),
          ...(from.length ? { from: from.join(" + ") } : {}),
          src: q.src,
        };
      }),
    };
  };
  const boardSubject = () => {
    const b = S().rb,
      L = d.list(b),
      set = [...L.opts].sort().join("|");
    return {
      key: `rank:${b}:${set}`,
      gid: `rank:${b}`,
      shuffle: `rank:${b}`,
      set,
      kind: "rank",
      board: b,
      q: L.q,
      roles: [],
      entry: d.all("ranks").find((r) => r.list === b && d.mine("ranks", r.id)),
      round: d.boardRound(b),
      opts: L.opts.map((id) => {
        const c = d.CAT[id];
        return {
          id,
          l: d.optName(L, id),
          s: c?.d || "",
          p: boardPicture(id),
          src: c?.url ? [[c.src, c.url]] : [],
          place: c?.place,
          status: c?.status,
        };
      }),
    };
  };
  const subject = () =>
    S().qdemo ? demoSubject() : S().v === "rank" ? boardSubject() : roomSubject();

  /** The order an entry holds, or nothing when it was made for other options. */
  const orderOf = (sub) => {
    const e = sub.entry,
      ids = sub.opts.map((o) => o.id);
    if (!e) return null;
    const order =
      sub.kind === "rank" ? ids.filter((x) => e.n?.[x]).sort((a, b) => e.n[a] - e.n[b]) : e.order;
    const same = order.length === ids.length && order.every((x) => ids.includes(x));
    return same && (sub.kind !== "rank" || Object.keys(e.n).length === ids.length)
      ? [...order]
      : null;
  };

  /** What this person has done so far with one question. It starts from their saved ranking when they have one. */
  const state = (sub) => {
    const all = (S().qks ??= {});
    const st = (all[sub.key] ??= {
      step: RANK,
      slots: emptySlots(sub.opts),
      past: [],
      more: {},
      why: "",
      worry: "",
      change: "",
      role: "",
      who: "",
      saved: "",
      live: "",
      note: "",
      before: null,
    });
    const order = sub.demo ? null : orderOf(sub);
    if (order && st.saved !== order.join()) {
      const e = sub.entry;
      st.saved = order.join();
      st.step = SEE;
      st.slots = order;
      for (const k of ["why", "worry", "change", "role", "who"]) st[k] = e[k] || "";
    }
    return st;
  };
  const now = () => {
    const sub = subject();
    return sub && sub.opts.length > 2 ? { sub, st: state(sub) } : null;
  };
  const ids = (sub) => sub.opts.map((o) => o.id);
  const label = (sub) => (id) => sub.opts.find((o) => o.id === id)?.l || "";
  const shownOrder = (sub, st) => layout(st.slots, optionOrder(sub.shuffle, ids(sub)));
  /** The group's full result is on this page for this reader. */
  const open = (sub) => sub.demo || (sub.round.shown && sub.round.count >= d.MIN);
  /** Why a ranking cannot be saved here now, or nothing. */
  const stop = (sub) => {
    if (sub.demo) return "";
    if (sub.round.closed) return "This question is closed. Nothing can be added or changed.";
    if (sub.round.shown)
      return sub.entry
        ? "The group result is showing, so rankings in this round can no longer change."
        : "The group result is showing, so new rankings are closed for this round.";
    return sub.kind === "room" ? d.shut(sub.gid) : "";
  };
  const saved = (sub, st) => {
    const order = orderOf(sub);
    return !!order && order.join() === st.slots.join();
  };
  const may = (sub, st, step) => step < WHY || isDone(st.slots) || (step === SEE && open(sub));

  /* ---------- pieces ---------- */

  const nav = (sub, st) =>
    `<nav class="qsteps" aria-label="Steps"><ol>${STEPS.map((t, i) => {
      const n = i + 1;
      return `<li><button data-a="qkgo" data-v="${n}" ${n === st.step ? 'aria-current="step"' : ""} ${may(sub, st, n) ? "" : "disabled"}><b>0${n}</b> <span>${t}</span></button></li>`;
    }).join("")}</ol><p class="qstage">Step ${st.step} of ${STEPS.length} · ${STEPS[st.step - 1]}</p>${st.step === RANK ? "" : `<p class="soft qwho">${st.step < SEE ? PRIVATE : "The group’s order shows what people prefer. Whether they can live with it is a separate question."}</p>`}</nav>`;
  const next = (step, text) =>
    `<button class="b p" data-a="qkgo" data-v="${step}">${text}</button>`;
  const head = (t, p) =>
    `<h2 id="qh" tabindex="-1">${t}</h2>${p ? `<p class="soft qlead">${p}</p>` : ""}`;
  const shortOrder = (sub, order) =>
    `<ol class="qmine">${order.map((id) => `<li>${esc(label(sub)(id))}</li>`).join("")}</ol>`;
  const bars = (sub, G) =>
    `<ol class="bars">${G.map((g) => `<li><b>${g.place}</b><div class="t"><span>${esc(label(sub)(g.id))}</span><span>average place ${g.avg.toFixed(1)}</span></div><i style="width:${Math.max(3, ((sub.opts.length - g.avg) / (sub.opts.length - 1)) * 100)}%"></i></li>`).join("")}</ol>`;
  const guestNote = (sub) =>
    storage.signedIn() || sub.demo || stop(sub)
      ? ""
      : `<div class="qjoin"><p><strong>Join or sign in to save your ranking.</strong> You can also try this without saving. An order that isn’t saved is gone when the page reloads.</p><button class="b" data-a="joinsave">Join to save</button></div>`;

  /* ---------- the four steps ---------- */

  const TURN = ["second", "third", "fourth", "fifth", "sixth", "seventh", "eighth"];
  const rank = (sub, st) => {
    const n = st.slots.length,
      done = st.slots.filter((x) => x !== null).length,
      all = done === n,
      why = stop(sub),
      shown = !sub.demo && open(sub);
    return `${head(
      all ? "That’s your order" : done ? `Now tap your ${TURN[done - 1] || "next"} choice` : "Tap your favorite first",
      all
        ? "Want to change it? Drag a card, or use the arrows."
        : done
          ? "Tap a card again to take it back."
          : sub.demo
            ? "A made-up town has too few parking spaces in the evening. Each plan helps somebody and costs somebody something."
            : sub.kind === "rank"
              ? "Each one is a real decision. Your order says which should be worked on first."
              : "Each one helps somebody and costs somebody something.",
    )}
    ${why ? `<p class="note" style="margin-top:12px">${why}${sub.entry ? "" : " You can still try an order of your own. It won’t be saved."}</p>` : ""}
    ${renderToStaticMarkup(RankingOptions({
      options: sub.opts,
      order: shownOrder(sub, st),
      more: st.more,
      demo: sub.demo,
      slots: st.slots,
    }))}
    <div class="row qgo qbar"><button class="b p" data-a="qkgo" data-v="2" ${all ? "" : "disabled"}>Next: say why</button><button class="b" data-a="qkundo" ${st.past.length ? "" : "disabled"}>Undo</button><small class="soft">${all ? "Every option has a place." : `${done} of ${n} have a place.`}</small>${shown ? '<button class="lnk" data-a="qkgo" data-v="3">See the group result</button>' : ""}</div>
    ${sub.demo || why ? "" : `<p class="soft qwho">${PRIVATE}</p>`}
    <p class="soft qkeys">With a keyboard: on a card, press an arrow key to move it, a number to place it, or Ctrl and Z to undo.</p>
    ${guestNote(sub)}
    ${sub.demo || shown ? "" : '<p class="qtry">New to this? <button class="lnk" data-a="qkdemo">Try a made-up example</button></p>'}`;
  };

  const explain = (sub, st) => {
    const P = d.part(),
      about = [st.slots[0], st.slots.at(-1)],
      can = !sub.demo && storage.signedIn() && !stop(sub);
    const saveError = Object.keys(S().retry).length > 0;
    const saveState = sub.entry || saveError ? d.saved() : "";
    return `${head("Say why, if you like", "Every question here is optional. You can go on without answering.")}
    <div class="you qwhy">${QUESTIONS.map(
      ([k, t], i) =>
        `<div class="w"><label for="qk-${k}">${t}</label>${about[i] ? `<small class="soft" id="qkd-${k}">${esc(label(sub)(about[i]))}</small>` : ""}<textarea id="qk-${k}" data-qk="${k}" rows="2" maxlength="300" ${about[i] ? `aria-describedby="qkd-${k}"` : ""}>${esc(st[k])}</textarea></div>`,
    ).join("")}
    ${sub.roles.length ? `<div class="w"><p class="lab" id="qkrole">Who are you in this?</p><div class="row" role="group" aria-labelledby="qkrole">${sub.roles.map((w) => `<button class="chip" data-a="qkrole" data-v="${esc(w)}" aria-pressed="${(st.role || P?.role || "") === w}">${esc(w)}</button>`).join("")}</div></div>` : ""}
    ${can ? `<div class="w"><label for="qk-who">Initials or first name</label><input id="qk-who" data-qk="who" maxlength="30" autocomplete="off" value="${esc(P ? P.name : st.who)}" ${P ? 'disabled aria-describedby="whofix"' : ""}>${P ? '<small class="soft" id="whofix">The name you joined with.</small>' : ""}</div><p class="w soft" style="font-size:15px">${d.WHO_SEES}</p>` : ""}</div>
    ${stop(sub) ? `<p class="note" style="margin-top:16px">${stop(sub)}</p>` : ""}
    ${saveState ? `<p class="qsave-state${saveError ? " error" : ""}" role="status">${esc(saveState)}</p>` : ""}
    <div class="row qgo">${can ? `<button class="b p" data-a="qksave">${sub.entry ? "Save my changes" : "Save my ranking"}</button>` : sub.demo ? next(SEE, "Show the group’s order") : stop(sub) ? next(SEE, "Next") : `<button class="b p" data-a="joinsave">Join to save</button><button class="b" data-a="qkgo" data-v="3">Go on without saving</button>`}<button class="b" data-a="qkgo" data-v="1">Back to my order</button></div>
    ${!can && !sub.demo && !stop(sub) ? '<p class="soft" style="margin-top:12px;font-size:15px">Nothing here is saved yet. Signing in can reload the page, so join first if you want to keep an order.</p>' : ""}`;
  };

  /* ---------- what the rankings show ---------- */

  /** Every whole ranking this reader was sent, in the shape the insights engine reads. */
  const facts_ = (sub, st) => {
    if (sub.demo) {
      const r = play({ order: isDone(st.slots) ? st.slots : [], live: st.live, note: st.note });
      // The other answers stay closed until this person has given theirs, so nobody is swayed (DR-08).
      return {
        rows: r.rows.map((x) => (st.live ? x : { ...x, live: null })),
        version: st.live ? r.key : undefined,
      };
    }
    const rows = sub.kind === "rank" ? d.finished(sub.board) : d.rows(sub.gid.slice(5), sub.set);
    const G = groupOrder(rows, ids(sub));
    return {
      rows,
      version:
        sub.kind === "rank"
          ? G.filter((g) => g.place === 1)
              .map((g) => g.id)
              .join("+")
          : G.map((g) => g.id).join(">"),
    };
  };
  const analyze = (options, rows, version, expected, name) =>
    analyzeDecision(
      {
        options,
        expected,
        ...(version === undefined ? {} : { version }),
        method: S().qmethod || "legacy",
        ballots: rows.map((r) => ({
          participant: r.id,
          order: r.order,
          ...(r.role ? { perspective: r.role } : {}),
          ...(r.live ? { acceptance: { answer: r.live.v, version: r.live.for || "" } } : {}),
        })),
      },
      name,
    );

  const insight = (x) =>
    `<li class="qin"><h3>${esc(x.title)}</h3><p>${esc(x.explanation)}</p><ul class="qnums">${x.numbers.map((n) => `<li><span>${esc(n.label)}</span> <b>${esc(n.value)}</b></li>`).join("")}</ul><p class="qask"><strong>Ask next:</strong> ${esc(x.ask)}</p><details><summary>How this was worked out</summary><p>${esc(x.method)}</p><p>${esc(x.limits)}</p></details></li>`;

  const counts = (a, name) => {
    const rows = a.ranking.options.map((o) => ({
        ...o,
        ...a.agreement.options.find((s) => s.id === o.id),
      })),
      even = a.pairwise.pairs.filter((p) => !p.winner).length;
    return `<details class="qall"><summary>See every count</summary>
    <div class="row" role="group" aria-label="Count with" style="margin-top:12px">${Object.entries(
      METHODS,
    )
      .map(
        ([k, m]) =>
          `<button class="chip" data-a="qkmethod" data-v="${k}" aria-pressed="${a.ranking.method === k}">${m.label}</button>`,
      )
      .join("")}</div>
    <p class="soft" style="margin-top:8px;font-size:15px">${METHODS[a.ranking.method].how} Every real result on this site uses Average place.</p>
    <div class="gw" tabindex="0" role="region" aria-label="Every count. It scrolls sideways."><table class="g pos qtab"><thead><tr><th class="name" scope="col">Option</th><th scope="col">Place</th><th scope="col">Average</th><th scope="col">Borda, 0 to 1</th><th scope="col">First</th><th scope="col">Top two</th><th scope="col">Last</th><th scope="col">Spread, 0 to 1</th></tr></thead><tbody>${rows
      .map(
        (o) =>
          `<tr><th scope="row" class="name"><b>${esc(name(o.id))}</b></th><td>${o.place}${o.tied ? " (tied)" : ""}</td><td>${o.averageRank.toFixed(1)}</td><td>${o.borda.toFixed(2)}</td><td>${o.first} of ${a.ballots}</td><td>${o.topTwo} of ${a.ballots}</td><td>${o.last} of ${a.ballots}</td><td>${o.dispersion.toFixed(2)}</td></tr>`,
      )
      .join("")}</tbody></table></div>
    <h4>Two at a time</h4><ul class="qpairs">${a.pairwise.pairs
      .map((p) => {
        const [x, y, n] = p.bOver > p.aOver ? [p.b, p.a, p.bOver] : [p.a, p.b, p.aOver];
        return `<li>${p.winner ? `${n} of ${a.ballots} put “${esc(name(x))}” above “${esc(name(y))}”.` : `“${esc(name(x))}” and “${esc(name(y))}” are even, ${n} each.`}</li>`;
      })
      .join("")}</ul>
    ${a.pairwise.cycles.map((c) => `<p>These options beat each other in a circle: ${c.map((id) => `“${esc(name(id))}”`).join(", ")}. No single order can satisfy every comparison.</p>`).join("")}
    ${a.pairwise.winsAll ? `<p>“${esc(name(a.pairwise.winsAll))}” wins every comparison.</p>` : even || a.pairwise.cycles.length ? "" : "<p>No option wins every comparison.</p>"}
    <p>${a.stability.changes ? `Taking away one ranking changes what leads in ${a.stability.changes} of ${a.stability.runs} cases.` : "Taking away any one ranking leaves the same leader."}</p></details>`;
  };
  /** The insights for one set of rankings, for Quick Rank and for the Group Workspace. */
  const panel = (a, name) => {
    const top = a.insights.slice(0, 2),
      rest = a.insights.slice(2);
    return `<div class="qpanel"><h3>What the rankings show</h3><p class="soft" style="font-size:15px;margin-top:4px">Worked out with fixed rules, not AI. ${METHOD_NOTE}</p>${top.length ? `<ul class="qins">${top.map(insight).join("")}</ul>` : '<p style="margin-top:10px">Nothing stands out. The rankings are close to each other.</p>'}${rest.length ? `<details class="qall"><summary>${plural(rest.length, "more thing", "more things")} to talk about</summary><ul class="qins">${rest.map(insight).join("")}</ul></details>` : ""}${counts(a, name)}</div>`;
  };

  const words3 = (rows) => {
    const said = QUESTIONS.map(([k, t]) => [
      t,
      rows
        .map((r) => (r[k] || "").trim())
        .filter(Boolean)
        .sort((a, b) => a.localeCompare(b)),
    ]).filter((x) => x[1].length);
    return said.length
      ? `<details class="qall"><summary>What people wrote</summary>${said.map(([t, xs]) => `<h4>${t}</h4><ul class="cgl">${xs.map((x) => `<li><span>“${esc(x)}”</span></li>`).join("")}</ul>`).join("")}<p class="soft" style="font-size:15px;margin-top:8px">In alphabetical order, without names. In a small group, the wording can still give someone away.</p></details>`
      : "";
  };

  const reveal = (sub, st) => {
    const name = label(sub),
      order = isDone(st.slots) ? st.slots : null;
    if (!sub.demo && !sub.round.full) {
      const o = sub.round.order || [];
      return `${head("The group’s order so far", `${plural(sub.round.count, "person has", "people have")} ranked. These are totals. Names and reasons are not shown to visitors.`)}<div class="box">${bars(sub, o)}<p class="note" style="margin-top:16px">This order shows what people prefer. It does not show that anyone agrees to it.</p></div>`;
    }
    const { rows, version } = facts_(sub, st),
      G = groupOrder(rows, ids(sub)),
      lead = G.filter((g) => g.place === 1),
      a = analyze(ids(sub), rows, version, sub.roles, name),
      mine = order && lead.length === 1 ? order.indexOf(lead[0].id) + 1 : 0,
      was =
        st.before && order && st.before !== order.join(">")
          ? play({ order: st.before.split(">"), live: "", note: "" }).leader
          : "";
    return `${sub.demo ? MADE_UP : ""}${head("The group’s order so far", `${sub.demo ? "You and four made-up people ranked." : `${plural(rows.length, "person has", "people have")} ranked.`} Everyone counts equally, and the lowest average place leads.`)}
    <div class="box">${bars(sub, G)}${mine ? `<p style="margin-top:16px"><strong>You put “${esc(name(lead[0].id))}” at number ${mine}.</strong></p>` : ""}${was ? `<p style="margin-top:8px">${was === lead[0].id ? "You changed your order, and the same option still leads." : `You changed your order. Before that, “${esc(name(was))}” led.`}</p>` : ""}<p class="note" style="margin-top:16px">This order shows what people prefer. It does not show that anyone agrees to it.</p></div>
    ${panel(a, name)}${words3(sub.demo ? [] : rows)}`;
  };

  const see = (sub, st) => {
    const go = `<div class="row qgo">${next(AGAIN, "Next: can you live with this?")}</div>`;
    if (open(sub))
      return (
        reveal(sub, st) +
        (isDone(st.slots)
          ? go
          : `<div class="row qgo"><button class="b" data-a="mode" data-v="work">See the whole group</button></div>`)
      );
    const done = saved(sub, st),
      n = sub.round.count;
    return `${head(done ? "Your ranking is in" : "Nobody sees the result yet", "")}
    <div class="box"><p>${done ? `${d.saved()} ` : "Your order is not saved. "}${n ? `${plural(n, "person has", "people have")} finished. ` : ""}Results stay hidden until an organizer shows them, so nobody is swayed.</p>${done ? "" : `<h3 style="margin-top:18px">Your order</h3>${shortOrder(sub, st.slots)}`}
    <div class="row" style="margin-top:16px"><button class="b" data-a="qkdemo">See a result with made-up people</button>${!done && !storage.signedIn() && !stop(sub) ? '<button class="b" data-a="joinsave">Join to save</button>' : ""}</div></div>${go}`;
  };

  const inFront = (names) =>
    `<p class="soft">${names.length > 1 ? "Tied in front" : "In front"}</p><p class="asktx">${names.map(esc).join(" and ")}</p>`;
  const liveAsk = ({
    v,
    what,
    ask = "Can you live with this?",
    field = "",
    note = "",
    locked = false,
  }) =>
    `<div class="ask">${what}<h3 id="qklq">${ask}</h3><div class="row" role="group" aria-labelledby="qklq">${Object.entries(
      d.LIVE,
    )
      .map(
        ([k, t]) =>
          `<button class="chip" data-a="qklive" data-v="${k}" aria-pressed="${v === k}" ${locked ? "disabled" : ""}>${t}</button>`,
      )
      .join(
        "",
      )}</div>${field && v && v !== "yes" ? `<label for="qk-note">What would have to change? (optional)</label><input id="qk-note" ${field} maxlength="400" autocomplete="off" value="${esc(note)}" ${locked ? "disabled" : ""}>` : ""}<p class="soft" style="margin-top:10px;font-size:15px">There is no wrong answer, and “No” needs no reason. A “No” calls for review, not an automatic veto. This answer belongs to the result shown here.</p></div>`;

  const acceptance = (sub) => {
    const c = sub.round.live;
    if (!open(sub) || !c) return "";
    return `<section class="qaccept" aria-labelledby="qaccept-title"><h3 id="qaccept-title">Participant acceptance</h3><p>This is separate from the ranking. ${sub.kind === "rank" ? "These answers concern the group’s first choice." : "These answers concern the whole group order."}</p><p><strong>${c.yes + c.but} of ${c.total}</strong> can live with it.</p><ul class="lsum"><li><b>${c.yes}</b> yes</li><li><b>${c.but}</b> yes, with a concern</li><li><b>${c.no}</b> no</li><li><b>${c.unanswered}</b> not answered</li></ul><p>Concerns and a “No” need review. People who have not answered are not counted as accepting.</p><p>Open “See the whole group” to read the conditions you are allowed to see.</p>${sub.kind === "room" ? '<button class="b" data-a="reviewwork">Open Decision Review</button>' : ""}</section>`;
  };

  const again = (sub, st) => {
    const why = stop(sub),
      note = st.change
        ? `<p style="margin-top:14px"><strong>You said this might change your mind:</strong> “${esc(st.change)}”</p>`
        : "";
    let live = "";
    if (sub.demo) {
      const r = play({ order: st.slots, live: st.live, note: st.note }),
        c = r.counts,
        say = r.rows.filter((x) => x.id !== SEAT && x.live && x.live.v !== "yes");
      live = `${liveAsk({ v: st.live, what: inFront([label(sub)(r.leader)]), field: 'data-qk="note"', note: st.note })}${st.live ? `<p style="margin-top:16px"><span class="tally">${c.yes + c.but} of ${c.total}</span> said they can live with it.</p><ul class="lsum"><li><b>${c.yes}</b> yes</li><li><b>${c.but}</b> yes, with a concern</li><li><b>${c.no}</b> no</li><li><b>${c.unanswered}</b> not answered</li></ul>${say.length ? `<h3 style="margin-top:18px">What the others said would have to change</h3><ul class="cgl">${say.map((x) => `<li><span>“${esc(x.live.note)}”</span></li>`).join("")}</ul>` : ""}` : '<p class="soft" style="margin-top:12px">The other answers open after yours.</p>'}`;
    } else if (open(sub) && sub.round.full && sub.entry) {
      const { rows, version } = facts_(sub, st),
        G = groupOrder(rows, ids(sub)),
        l = sub.entry.live,
        v = l && l.for === version ? l.v : "";
      live = liveAsk({
        v,
        // A Decision room answer is for the whole order, and a Rank board answer is for what leads (DR-04).
        ...(sub.kind === "rank"
          ? { what: inFront(G.filter((g) => g.place === 1).map((g) => label(sub)(g.id))) }
          : {
              what: `<p class="soft">The group’s order</p>${shortOrder(
                sub,
                G.map((g) => g.id),
              )}`,
              ask: "Can you live with this order?",
            }),
        // On a Rank board a ranking and its reasons are fixed once the result shows, so the answer stands alone.
        field: sub.kind === "rank" ? "" : `data-n="${esc(sub.entry.id)}"`,
        note: l?.note,
        locked: sub.round.closed,
      });
    }
    return `${sub.demo ? MADE_UP : ""}${head("Can you live with this?", sub.demo ? "Seeing everyone’s order can change yours. So can a better option." : open(sub) ? "The order says what people prefer. The next question is what you can live with." : "You can change your order until an organizer shows the result.")}
    <div class="box"><h3>Your order</h3>${shortOrder(sub, st.slots)}${note}${why ? `<p class="soft" style="margin-top:12px">${why}</p>` : `<div class="row" style="margin-top:14px"><button class="b${sub.demo || open(sub) ? "" : " p"}" data-a="qkgo" data-v="1">Change my order</button></div>`}</div>${live}${sub.demo ? "" : acceptance(sub)}
    <div class="box"><h3>${sub.demo ? "Ready for a real one?" : "What if none of these is right?"}</h3><p style="margin:6px 0 14px">${sub.demo ? "This example is made up, and nothing you did here was saved." : "In “See the whole group”, people can write a new option together once the result is showing. Everyone then ranks again."}</p><div class="row">${sub.demo ? '<button class="b p" data-a="qkdemo">Back to the real question</button>' : '<button class="b" data-a="mode" data-v="work">See the whole group</button>'}</div></div>`;
  };

  /* ---------- the page ---------- */

  const DRAW = { [RANK]: rank, [WHY]: explain, [SEE]: see, [AGAIN]: again };
  const mode = () => {
    const m = S().mode;
    if (m) return m;
    // An organizer's tools are in the workspace, so that is where an organizer starts.
    const gid = S().v === "rank" ? `rank:${S().rb}` : `room:${S().q}`;
    return storage.group(gid).organizer ? "work" : "quick";
  };
  const modes = () => {
    const m = mode();
    return `<div class="qmodes"><div class="row" role="group" aria-label="Ways to take part">${[
      ["quick", "Rank on my own"],
      ["work", "See the whole group"],
    ]
      .map(
        ([k, t]) =>
          `<button class="chip" data-a="mode" data-v="${k}" aria-pressed="${m === k}">${t}</button>`,
      )
      .join(
        "",
      )}</div><p class="soft">${m === "quick" ? "Your own ranking, one step at a time." : S().v === "rank" ? "The whole group in one grid, like a spreadsheet." : "Everything on one page, with the group’s result and Arti."}</p></div>`;
  };
  const view = () => {
    const x = now();
    if (!x) return "";
    const { sub, st } = x;
    return `<div class="quick" id="quick">${nav(sub, st)}<section aria-labelledby="qh">${DRAW[st.step](sub, st)}</section></div>`;
  };

  /* ---------- what the buttons do ---------- */

  const live = (t) => {
    const e = document.getElementById("hlive");
    if (e) e.textContent = t;
  };
  const calm = () =>
    typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion:reduce)").matches;
  const cards = () => [...document.querySelectorAll("#qcards > li")];
  /** Draws the page again and slides each card from where it was. Only ever after something the person did (DES-06). */
  const redraw = (slide = true) => {
    const was = new Map(cards().map((e) => [e.dataset.id, e.getBoundingClientRect().top]));
    d.render("");
    if (!slide || calm()) return;
    for (const e of cards()) {
      const by = (was.get(e.dataset.id) ?? 0) - e.getBoundingClientRect().top;
      if (was.has(e.dataset.id) && Math.abs(by) > 1)
        e.animate?.([{ transform: `translateY(${by}px)` }, { transform: "none" }], {
          duration: 220,
          easing: "cubic-bezier(.2,.8,.2,1)",
        });
    }
  };
  const change = (make, slide) => {
    const x = now();
    if (!x) return;
    const { sub, st } = x,
      next = make(st.slots, ids(sub));
    if (next.join() === st.slots.join()) return;
    st.past = [...st.past.slice(-29), st.slots];
    st.slots = next;
    redraw(slide);
    const placed = next.flatMap((id, i) => (id ? [`${i + 1}, ${label(sub)(id)}`] : []));
    live(placed.length ? `Your order: ${placed.join(". ")}.` : "Nothing has a place yet.");
  };
  const step = (v, by) => {
    const x = now(),
      at = x ? shownOrder(x.sub, x.st).indexOf(v) + by : -1;
    if (at < 0 || at >= x.st.slots.length) return;
    change((s, all) => placeAt(s, v, at, all));
    const button = (k) =>
        document.querySelector(`#qcards [data-a="${k}"][data-v="${CSS.escape(v)}"]`),
      want = button(by < 0 ? "qkup" : "qkdown");
    (want && !want.disabled ? want : button(by < 0 ? "qkdown" : "qkup"))?.focus();
  };
  const goto = (i) => {
    const x = now();
    if (!x || !may(x.sub, x.st, i)) return;
    if (i === RANK && x.sub.demo && x.st.step >= SEE) x.st.before = x.st.slots.join(">");
    x.st.step = i;
    d.render("quick");
    document.getElementById("qh")?.focus({ preventScroll: true });
  };
  const actions = {
    reviewwork() { S().mode = "work"; d.render("decision-review"); document.getElementById("review-heading")?.focus({preventScroll:true}); },
    mode(v) {
      S().mode = v;
      S().qdemo = false;
      d.render("");
    },
    qkgo: (v) => goto(Number(v)),
    qkplace(v) {
      change((s) => (s.includes(v) ? takeBack(s, v) : placeNext(s, v)));
      document
        .querySelector(`#qcards .qnum[data-v="${CSS.escape(v)}"]`)
        ?.focus({ preventScroll: true });
    },
    qkup: (v) => step(v, -1),
    qkdown: (v) => step(v, 1),
    qkundo() {
      const x = now(),
        last = x?.st.past.pop();
      if (!last) return;
      x.st.slots = last;
      redraw();
      live("Your last change was undone.");
      if (!x.st.past.length) document.getElementById("qh")?.focus({ preventScroll: true });
    },
    qkmore(v) {
      const x = now();
      if (!x) return;
      x.st.more[v] = !x.st.more[v];
      d.render("");
    },
    qkrole(v) {
      const x = now();
      if (!x) return;
      x.st.role = x.st.role === v ? "" : v;
      d.render("");
    },
    qkmethod(v) {
      S().qmethod = v;
      const open = [...document.querySelectorAll(".qall")].map((e) => e.open);
      d.render("");
      [...document.querySelectorAll(".qall")].forEach((e, i) => (e.open = !!open[i]));
      document.querySelector(`[data-a="qkmethod"][data-v="${v}"]`)?.focus({ preventScroll: true });
    },
    qkdemo() {
      S().qdemo = !S().qdemo;
      d.render("quick");
      document.getElementById("qh")?.focus({ preventScroll: true });
    },
    qklive(v) {
      const x = now();
      if (!x) return;
      const { sub, st } = x;
      if (sub.demo) {
        st.live = st.live === v ? "" : v;
        return d.render("");
      }
      if (!sub.entry) return;
      const { version } = facts_(sub, st);
      d.saveLive(sub.kind === "rank" ? "ranks" : "responses", sub.entry, {
        v,
        for: version,
        ...(sub.kind === "rank" ? {} : { note: sub.entry.live?.note || "" }),
      });
      d.render("");
    },
    qksave() {
      const x = now();
      if (!x || !isDone(x.st.slots) || !d.signed()) return;
      const { sub, st } = x,
        P = d.part(),
        said = {
          why: st.why.trim(),
          worry: st.worry.trim(),
          change: st.change.trim(),
          who: P?.name || st.who.trim(),
        };
      const ok =
        sub.kind === "rank"
          ? d.saveBoard(sub.board, sub.entry, {
              ...said,
              n: Object.fromEntries(st.slots.map((id, i) => [id, i + 1])),
            })
          : d.saveRoom(sub.gid.slice(5), sub.set, sub.entry, {
              ...said,
              order: [...st.slots],
              role: st.role || P?.role || "",
            });
      if (!ok) return;
      st.past = [];
      goto(SEE);
    },
  };

  /** Typing in Quick Rank's own fields. True when it was one of them. */
  const input = (e) => {
    const k = e.dataset?.qk,
      x = k && now();
    if (!x) return false;
    x.st[k] = e.value;
    return true;
  };
  const key = (e) => {
    const card = e.target.closest?.("#qcards > li");
    if (!document.getElementById("qcards")) return;
    if (
      (e.ctrlKey || e.metaKey) &&
      !e.shiftKey &&
      e.key.toLowerCase() === "z" &&
      !/^(INPUT|TEXTAREA)$/.test(e.target.tagName)
    ) {
      e.preventDefault();
      return actions.qkundo();
    }
    if (!card || e.ctrlKey || e.metaKey || e.altKey || e.target.closest("a")) return;
    const v = card.dataset.id,
      by = { ArrowUp: -1, ArrowDown: 1 }[e.key];
    if (by) {
      e.preventDefault();
      step(v, by);
    } else if (/^[1-9]$/.test(e.key) && Number(e.key) <= cards().length) {
      e.preventDefault();
      change((s, all) => placeAt(s, v, Number(e.key) - 1, all));
      document
        .querySelector(`#qcards .qnum[data-v="${CSS.escape(v)}"]`)
        ?.focus({ preventScroll: true });
    }
  };

  /* Dragging is set up again each time the cards are drawn. */
  let stopDrag = null,
    list = null;
  const sync = () => {
    const at = document.getElementById("qcards");
    if (at === list) return;
    stopDrag?.();
    stopDrag = null;
    list = at;
    if (!at || typeof PointerEvent !== "function") return;
    import("./quick-drag").then(
      ({ sortable }) => {
        if (list === at && at.isConnected)
          stopDrag = sortable(at, (id, to) => change((s, all) => placeAt(s, id, to, all), false));
      },
      () => {
        /* The buttons still work. */
      },
    );
  };
  const dispose = () => {
    stopDrag?.();
    stopDrag = list = null;
  };

  return {
    actions,
    input,
    key,
    sync,
    dispose,
    modes,
    view,
    /** Whether this page should draw Quick Rank now. */
    on: () => mode() === "quick" && !!now(),
    demo: () => (S().qdemo ? DEMO : null),
    panel: (options, rows, version, expected, name) =>
      panel(analyze(options, rows, version, expected, name), name),
  };
}
