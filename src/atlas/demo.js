// The playable fictional example at /example. A visitor takes the one empty chair, and every number is worked out
// from what they do. Nothing is saved: the state lives in memory and is gone when the page closes.
import { DEMO } from "./demo-data";
import { IDS, SEAT, common, everyRanking, play, surprise, without } from "./demo-play";
import { orderSeed, steadyOrder } from "./steady";

const STEPS = [
  "The disagreement",
  "Rank on your own",
  "The group’s order",
  "Can you live with it?",
  "Common ground",
  "Change the plan",
  "Ask again",
];
const CHOOSE = 1,
  ORDER = 2,
  LIVE = 3,
  LAST = STEPS.length - 1;
const blank = () => ({
  step: 0,
  pick: [],
  sealed: "",
  live: "",
  note: "",
  conf: {},
  text: {},
  plan: "",
  at: 0,
});

export function createDemo({ d, S, lists, mfields, KINDS }) {
  const { esc, plural } = d;
  const label = Object.fromEntries(DEMO.options.map((o) => [o.id, o.l]));
  const short = Object.fromEntries(DEMO.options.map((o) => [o.id, o.s]));
  const byId = Object.fromEntries(DEMO.options.map((o) => [o.id, o]));
  const dm = () => {
    const s = S();
    s.dm ??= blank();
    // Each visitor sees the cards in their own order, and it stays the same for them.
    s.dmOrder ??= steadyOrder(IDS, "demo", orderSeed());
    return s.dm;
  };
  const state = (m) => ({
    order: m.sealed === "mine" ? m.pick : [],
    live: m.live === "skip" ? "" : m.live,
    note: m.note,
  });
  const names = (order) => order.map((x) => label[x]).join(" › ");

  /* The five chairs. Words carry the meaning; the look only repeats it. */
  const table = (m) =>
    `<ul class="seats" aria-label="People at the table">${DEMO.people
      .map((p) => {
        const you = p.id === SEAT,
          watching = m.sealed === "watch";
        const text = !you
          ? m.sealed
            ? "Ranking open"
            : "Ranking sealed"
          : m.sealed === "mine"
            ? "Your ranking is in"
            : watching
              ? "Ranking open"
              : "Empty. Yours to take";
        return `<li class="${you && !watching ? "mine" : ""}${m.sealed ? " openseat" : ""}"><strong>${esc(you && !watching ? "You" : p.who)}</strong><span>${esc(p.role)}</span><small>${text}</small></li>`;
      })
      .join("")}</ul>`;

  const optionFacts = (o) =>
    `<dl><dt>Helps</dt><dd>${esc(o.h)}</dd><dt>Costs</dt><dd>${esc(o.c)}</dd></dl>`;

  const disagreement = (m) =>
    `<p>A town centre has too few parking spaces in the evening. There are three plans, and each one costs somebody something.</p>
    <div class="ops" style="margin-top:16px">${(S().dmOrder || IDS).map((id) => `<div class="op still"><strong style="grid-column:1/-1">${esc(label[id])}</strong>${optionFacts(byId[id])}</div>`).join("")}</div>
    <h3 style="margin-top:24px">Five chairs, one empty</h3>
    <p style="margin-top:6px">Four people have ranked the plans. The future tenant’s chair is empty. Picture yourself moving into one of the new homes, then take it.</p>${table(m)}`;

  const choose = (m) => {
    if (m.sealed)
      return `<p>${m.sealed === "mine" ? "Your ranking is in, so the others are open now." : "You are watching, so the fifth chair uses the ranking written for the example."} Nobody saw anyone else’s order first.</p>
      <div class="ppl">${play(state(m))
        .rows.map(
          (p) =>
            `<div class="per"><div><strong>${esc(p.who)}</strong>, ${esc(p.role.toLowerCase())}<p>${esc(names(p.order))}</p>${p.why ? `<p class="quote" style="color:var(--ink)">“${esc(p.why)}”</p>` : ""}</div></div>`,
        )
        .join("")}</div>
      <div class="row" style="margin-top:18px"><button class="b" data-a="dmredo">Rank again from the start</button></div>`;
    const n = m.pick.length,
      left = IDS.length - n;
    return `<h3>${n === 0 ? "Tap your first choice" : left ? `Now your ${["", "second", "third"][n]} choice` : "That’s your order"}</h3>
      <p class="soft" style="margin-top:6px">Tap a plan again to take it back. The other four rankings stay sealed until yours is in, so nobody sways you.</p>
      <div class="ops">${(S().dmOrder || IDS)
        .map((id) => {
          const i = m.pick.indexOf(id);
          return `<button class="op" data-a="dmpick" data-v="${id}" aria-pressed="${i >= 0}" aria-label="${esc(label[id])}${i >= 0 ? `, ranked ${i + 1}` : ", not ranked"}"><b>${i >= 0 ? i + 1 : ""}</b><strong>${esc(label[id])}</strong>${optionFacts(byId[id])}</button>`;
        })
        .join("")}</div>${table(m)}
      <div class="row" style="margin-top:18px"><button class="b p" data-a="dmseal" data-v="mine" ${left ? "disabled" : ""}>Add my ranking</button><button class="b" data-a="dmseal" data-v="watch">Just watch instead</button>${left ? `<small class="soft">${plural(left, "plan")} left to rank</small>` : ""}</div>`;
  };

  const bars = (G, fresh) =>
    `<ol class="bars${fresh ? " grow" : ""}">${G.map((g) => `<li><b>${g.place}</b><div class="t"><span>${esc(label[g.id])}</span><span>average place ${g.avg.toFixed(1)}</span></div><i style="width:${Math.max(3, ((IDS.length - g.avg) / (IDS.length - 1)) * 100)}%"></i></li>`).join("")}</ol>`;

  const order = (m) => {
    const r = play(state(m)),
      before = without(),
      tied = before.filter((g) => g.place === 1);
    const all = everyRanking(),
      can = IDS.filter((id) => all.some((x) => x.leader === id)),
      never = IDS.filter((id) => !can.includes(id));
    const mine = m.pick.join(">");
    return `<p>The app works out one order from all five rankings. Everyone counts equally, and the lowest average place leads.</p>${bars(r.group, Date.now() - m.at < 400)}
      ${tied.length > 1 ? `<div class="turn"><h3>${r.mine ? "You broke a tie" : "The fifth chair broke a tie"}</h3><p>Before the fifth ranking, ${tied.map((g) => `“${esc(short[g.id])}”`).join(" and ")} were level at ${tied[0].avg.toFixed(2).replace(/0$/, "")}. ${r.mine ? "Your ranking" : "Person 5’s ranking"} put “${esc(short[r.leader])}” in front.</p></div>` : ""}
      <details class="six"><summary>See all six ways this chair could have ranked</summary>
      <div class="tw"><table><caption class="sronly">Every possible ranking for the fifth chair and the plan that would lead</caption><thead><tr><th scope="col">Ranking, best first</th><th scope="col">Leads the group order</th></tr></thead><tbody>${all.map((x) => `<tr${r.mine && x.order.join(">") === mine ? ' class="me"' : ""}><td>${x.order.map((id) => esc(short[id])).join(" › ")}${r.mine && x.order.join(">") === mine ? ' <span class="tag">Yours</span>' : ""}</td><td>${esc(short[x.leader])}</td></tr>`).join("")}</tbody></table></div>
      ${never.length ? `<p class="soft" style="margin-top:10px">${never.map((id) => `“${esc(short[id])}”`).join(" and ")} cannot lead here, whatever this chair says.</p>` : ""}</details>
      <p class="note" style="margin-top:18px">This order shows what people prefer. It does not show that anyone can live with it. That is the next question.</p>`;
  };

  const liveWith = (m) => {
    const p = state(m),
      r = play(p),
      answered = !!m.live || !r.mine;
    const ask = r.mine
      ? `<div class="ask"><p class="soft">The plan in front</p><p class="asktx">${esc(label[r.leader])}</p><h3 id="dmq">Can you live with it?</h3>
        <div class="row" role="group" aria-labelledby="dmq">${Object.entries(d.LIVE)
          .map(
            ([k, t]) =>
              `<button class="chip" data-a="dmlive" data-v="${k}" aria-pressed="${m.live === k}">${t}</button>`,
          )
          .join(
            "",
          )}<button class="lnk" data-a="dmlive" data-v="skip" aria-pressed="${m.live === "skip"}">I’d rather not say</button></div>
        ${m.live === "no" || m.live === "but" ? `<label for="dmnote">What would have to change? (optional)</label><input id="dmnote" data-dmnote maxlength="200" autocomplete="off" value="${esc(m.note)}">` : ""}</div>`
      : `<p>The plan in front is “${esc(label[r.leader])}”. Each person is asked one more question: can you live with it?</p>`;
    if (!answered)
      return `${ask}<p class="soft" style="margin-top:14px">There is no wrong answer, and “No” needs no reason. The other answers open after yours.</p>`;
    const c = r.counts,
      open = r.rows.filter((x) => x.id !== SEAT && x.live && x.live.v !== "yes"),
      odd = surprise(p);
    return `${ask}${odd ? `<div class="turn"><p>${odd}</p></div>` : ""}
      <h3 style="margin-top:24px">The whole table</h3>
      <p style="margin-top:6px"><span class="tally">${c.yes + c.but} of ${c.total}</span> said they can live with it.</p>
      <ul class="lsum"><li><b>${c.yes}</b> yes</li><li><b>${c.but}</b> yes, with a concern</li><li><b>${c.no}</b> no</li><li><b>${c.unanswered}</b> not answered</li></ul>
      <p class="soft" style="margin-top:8px;font-size:15px">Someone who has not answered is never counted as a yes.</p>
      <h3 style="margin-top:20px">What the others said would have to change</h3>
      <ul class="cgl">${open.map((x) => `<li><span class="tag">${d.LIVE[x.live.v]}</span><span>${esc(x.live.note)}</span></li>`).join("")}</ul>
      <p class="soft" style="margin-top:8px;font-size:15px">Conditions are shown without names. In a group this small, the wording can still give someone away.</p>
      <p class="note" style="margin-top:16px">Either plan that can lead leaves someone at this table saying “No”. So the work is not finding the winner. It is changing the plan.</p>`;
  };

  const ground = (m) =>
    `<p>In a real decision, Arti, the AI guide, sorts what people wrote. This list was prepared for the example, not written by Arti just now. Anything guessed is marked “Arti’s reading” and needs a person to confirm it. Try the buttons.</p><div class="cg">${lists(common(state(m)), m.conf, "dmc")}</div>`;

  const change = (m) =>
    `<p>A Morph is a new option drafted from needs people stated. These three have the same layout so none looks favored. Edit the words if you like, then choose one to put to the group.</p><div class="mgrid">${DEMO.morphs
      .map(
        (x, i) =>
          `<article class="mcard" aria-labelledby="dk${i}"><p class="mkind" id="dk${i}">${KINDS[x.kind]} <span class="tag rd">Written for this example</span></p><h3>${esc(x.title)}</h3><div><label for="dd${i}">Proposal, as the group would read it</label><textarea id="dd${i}" data-dm="${i}" maxlength="700" rows="5">${esc(m.text[i] ?? x.description)}</textarea></div>${mfields({ ...x, fromNames: x.from.map((y) => label[y]) })}<button class="b" data-a="dmplan" data-v="${i}" aria-pressed="${m.plan === String(i)}" aria-label="Put to the group: ${esc(x.title)}">${m.plan === String(i) ? "Chosen" : "Put this to the group"}</button></article>`,
      )
      .join("")}</div>`;

  const again = (m) => {
    const r = play(state(m)),
      c = r.counts,
      x = m.plan === "" ? null : DEMO.morphs[+m.plan],
      text = x ? (m.text[+m.plan] ?? x.description) : "";
    const edited = x && text.trim() !== x.description;
    return `<p>${x ? "You added a plan, so this is a new version." : "You have not chosen a new plan yet. If you do, it becomes a new version."} Everyone ranks again and answers again. No earlier answer carries over.</p>
      <div class="rounds"><section aria-labelledby="dr1"><h3 id="dr1">Round 1, kept as it was</h3><dl><dt>Plans</dt><dd>${IDS.length}</dd><dt>In front</dt><dd>${esc(label[r.leader])}</dd><dt>Can live with it</dt><dd>${c.yes + c.but} of ${c.total}${c.but ? `, ${c.but} with a concern` : ""}</dd><dt>Cannot</dt><dd>${c.no}</dd><dt>Not answered</dt><dd>${c.unanswered}</dd></dl></section>
      <section aria-labelledby="dr2"><h3 id="dr2">Round 2, ${x ? "just opened" : "not opened"}</h3>${x ? `<dl><dt>Plans</dt><dd>${IDS.length + 1}</dd><dt>New plan</dt><dd><strong>${esc(x.title)}</strong><br>${esc(text)}${edited ? '<br><span class="tag">Edited by you</span>' : ""}</dd><dt>In front</dt><dd>Nobody has ranked yet</dd><dt>Can live with it</dt><dd>0 of ${c.total} asked so far</dd></dl>` : `<p>Go back one step to choose a plan.</p>`}</section></div>
      <p class="note" style="margin-top:18px">The example stops here on purpose. These people are made up, so any ending would be too. With a real group, this is where you find out.</p>
      <div class="row" style="margin-top:18px"><button class="b p" data-a="go" data-v="shelf">Pick a real question</button><button class="b" data-a="dmredo">Play again with another ranking</button></div>`;
  };

  const view = () => {
    const m = dm(),
      n = Math.min(LAST, Math.max(0, m.step)),
      locked = (i) => i >= ORDER && !m.sealed;
    const body = [disagreement, choose, order, liveWith, ground, change, again][n](m);
    const next = n === 0 ? "Take the empty chair" : "Next";
    return `<section class="open"><div class="in demo U"><p class="note exn" role="note">Fictional example. These people and answers are made up, and nothing here is saved or counted in Results.</p><h1 style="margin-top:18px">${esc(DEMO.q)}</h1><p class="soft" style="margin-top:6px">${esc(DEMO.place)}</p><ol class="steps" aria-label="Steps in this example">${STEPS.map((t, i) => `<li><button data-a="dm" data-v="${i}" ${i === n ? 'aria-current="step"' : ""} ${locked(i) ? "disabled" : ""}>${i + 1}. ${t}</button></li>`).join("")}</ol><section class="box" id="demostep" tabindex="-1" aria-labelledby="dsh"><h2 id="dsh">${n + 1}. ${STEPS[n]}</h2><div style="margin-top:12px">${body}</div></section><div class="row" style="margin-top:18px;justify-content:space-between"><button class="b" data-a="dm" data-v="${n - 1}" ${n ? "" : "disabled"}>Back</button><span class="soft">Step ${n + 1} of ${STEPS.length}</span>${n < LAST ? `<button class="b${(n === CHOOSE && !m.sealed) || (n === LIVE && !m.live && m.sealed === "mine") ? "" : " p"}" data-a="dm" data-v="${n + 1}" ${locked(n + 1) ? "disabled" : ""}>${next}</button>` : "<span></span>"}</div></div></section>`;
  };

  const show = (step) => {
    dm().step = step;
    d.render();
    const e = document.getElementById("demostep");
    e?.scrollIntoView({ block: "start" });
    e?.focus({ preventScroll: true });
  };
  const actions = {
    dm(v) {
      const step = Math.min(LAST, Math.max(0, +v));
      if (step >= ORDER && !dm().sealed) return;
      show(step);
    },
    dmpick(v) {
      const m = dm(),
        i = m.pick.indexOf(v);
      if (m.sealed) return;
      if (i >= 0) m.pick.splice(i, 1);
      else m.pick.push(v);
      d.render();
      d.say(i >= 0 ? "Taken back." : `Ranked ${m.pick.length} of ${IDS.length}.`);
    },
    dmseal(v) {
      const m = dm();
      if (v === "mine" && m.pick.length !== IDS.length) return;
      if (v === "watch") m.pick = [];
      m.sealed = v;
      m.at = Date.now();
      show(ORDER);
    },
    dmlive(v) {
      const m = dm();
      m.live = m.live === v ? "" : v;
      // The lists depend on this answer, so a confirmation given for the old lists does not carry over.
      m.conf = {};
      d.render();
    },
    dmplan(v) {
      const m = dm();
      m.plan = v;
      show(LAST);
    },
    dmredo() {
      S().dm = { ...blank() };
      show(CHOOSE);
    },
    dmc(v) {
      const m = dm(),
        [k, a] = v.split(":");
      m.conf[k] = m.conf[k] === a ? "" : a;
      d.render();
    },
  };
  const input = (t) => {
    const ds = t.dataset;
    if (ds.dm !== undefined) return ((dm().text[+ds.dm] = t.value), true);
    if (ds.dmnote !== undefined) return ((dm().note = t.value), true);
    return false;
  };
  return { view, actions, input };
}
