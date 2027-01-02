// The playable fictional example at /example. A visitor takes the one empty chair, and every number is worked out
// from what they do. Nothing is saved: the state lives in memory and is gone when the page closes.
import { DEMO } from "./demo-data";
import { IDS, SEAT, common, everyRanking, play, surprise, without } from "./demo-play";
import { optionOrder } from "./option-order";
import { optionWords, picture } from "./option-words";

const STEPS = [
  "Rank the plans",
  "The group’s order",
  "Can you live with it?",
  "Common ground",
  "Write a new option",
  "Ask again",
];
const CHOOSE = 0,
  ORDER = 1,
  LIVE = 2,
  LAST = STEPS.length - 1;
/** Who the visitor is here, before anything is asked of them. */
const STORY =
  '<p class="dmstory"><strong>You’re about to move into a new home downtown.</strong> There are too few parking spaces in the evening. Five people will choose a fix, and you’re one of them.</p>';
/** What the button says about the step it opens. */
const NEXT = [
  "",
  "see the group’s order",
  "can you live with it?",
  "find common ground",
  "write a new option",
  "ask everyone again",
];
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
  const { esc } = d;
  const label = Object.fromEntries(DEMO.options.map((o) => [o.id, o.l]));
  const short = Object.fromEntries(DEMO.options.map((o) => [o.id, o.s]));
  const byId = Object.fromEntries(DEMO.options.map((o) => [o.id, o]));
  const dm = () => {
    const s = S();
    s.dm ??= blank();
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
        const you = p.id === SEAT;
        return `<li class="${you ? "mine" : ""}"><strong>${esc(you ? "You" : p.who)}</strong><span>${esc(p.role)}</span><small>${you ? `${m.pick.length} of ${IDS.length} ranked` : "Ranking sealed"}</small></li>`;
      })
      .join("")}</ul>`;
  /* After the reveal: what each person wanted most, and whether it leads. */
  const wanted = (r, watching) =>
    `<h3 style="margin-top:26px">Who got their first choice?</h3><ul class="seats">${r.rows
      .map((p) => {
        const got = p.order[0] === r.leader,
          you = p.id === SEAT && !watching;
        return `<li class="openseat${you ? " mine" : ""}${got ? " got" : ""}"><strong>${esc(you ? "You" : p.who)}</strong><span>${esc(p.role)}</span><small>Wanted “${esc(short[p.order[0]])}”</small><b>${got ? "✓ Got it" : "Didn’t get it"}</b></li>`;
      })
      .join("")}</ul>`;

  const optionFacts = (o) =>
    `<dl><dt>Helps</dt><dd>${esc(o.h)}</dd><dt>Costs</dt><dd>${esc(o.c)}</dd></dl>`;
  const spoken = ["first", "second", "third"];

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
    return `<p class="soft">${n ? "Changed your mind? Tap a card again to take it back." : "Each plan helps somebody and costs somebody something."}</p>
      <div class="ops">${optionOrder("demo", IDS)
        .map((id) => {
          const i = m.pick.indexOf(id);
          return `<button class="op pic" data-a="dmpick" data-v="${id}" aria-pressed="${i >= 0}"><span class="oart">${picture(optionWords("", id).p)}</span><b aria-hidden="true">${i >= 0 ? i + 1 : ""}</b><strong>${esc(label[id])}<span class="sronly">${i >= 0 ? `, ranked ${i + 1}` : ", not ranked"}.</span></strong>${optionFacts(byId[id])}</button>`;
        })
        .join("")}</div>
      <div class="row qbar"><button class="b p" data-a="dmseal" data-v="mine" ${left ? "disabled" : ""}>See what the group chose</button><small class="soft">${left ? `${n} of ${IDS.length} ranked` : "Your order is ready."}</small></div>
      <p class="qtry">Rather not rank? <button class="lnk" data-a="dmseal" data-v="watch">Just show me the result</button></p>
      <h3 style="margin-top:26px">At the table with you</h3><p class="soft" style="margin-top:4px">The other four have ranked already. Their orders stay sealed until yours is in, so nobody sways you.</p>${table(m)}`;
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
    return `${tied.length > 1 ? `<div class="turn"><h3>${r.mine ? "You broke a tie" : "The fifth chair broke a tie"}</h3><p>Before the fifth ranking, ${tied.map((g) => `“${esc(short[g.id])}”`).join(" and ")} were level. ${r.mine ? "Your ranking" : "Person 5’s ranking"} put “${esc(short[r.leader])}” in front.</p></div>` : ""}
      ${bars(r.group, Date.now() - m.at < 400)}
      <p class="soft" style="margin-top:12px">All five rankings count equally. The lowest average place leads.</p>
      ${wanted(r, !r.mine)}
      <details class="six"><summary>See all six ways this chair could have ranked</summary>
      <div class="tw"><table><caption class="sronly">Every possible ranking for the fifth chair and the option that would lead</caption><thead><tr><th scope="col">Ranking, best first</th><th scope="col">Leads the group order</th></tr></thead><tbody>${all.map((x) => `<tr${r.mine && x.order.join(">") === mine ? ' class="me"' : ""}><td>${x.order.map((id) => esc(short[id])).join(" › ")}${r.mine && x.order.join(">") === mine ? ' <span class="tag">Yours</span>' : ""}</td><td>${esc(short[x.leader])}</td></tr>`).join("")}</tbody></table></div>
      ${never.length ? `<p class="soft" style="margin-top:10px">${never.map((id) => `“${esc(short[id])}”`).join(" and ")} cannot lead here, whatever this chair says.</p>` : ""}</details>
      <p class="note" style="margin-top:18px">This order shows what people prefer. It does not show that anyone can live with it. That is the next question.</p>`;
  };

  const liveWith = (m) => {
    const p = state(m),
      r = play(p),
      answered = !!m.live || !r.mine;
    const ask = r.mine
      ? `<div class="ask"><p class="soft">The option in front</p><p class="asktx">${esc(label[r.leader])}</p><h3 id="dmq">Can you live with it?</h3>
        <div class="row" role="group" aria-labelledby="dmq">${Object.entries(d.LIVE)
          .map(
            ([k, t]) =>
              `<button class="chip" data-a="dmlive" data-v="${k}" aria-pressed="${m.live === k}">${t}</button>`,
          )
          .join(
            "",
          )}<button class="lnk" data-a="dmlive" data-v="skip" aria-pressed="${m.live === "skip"}">I’d rather not say</button></div>
        ${m.live === "no" || m.live === "but" ? `<label for="dmnote">What would have to change? (optional)</label><input id="dmnote" data-dmnote maxlength="200" autocomplete="off" value="${esc(m.note)}">` : ""}</div>`
      : `<p>The option in front is “${esc(label[r.leader])}”. Each person is asked one more question: can you live with it?</p>`;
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
      <p class="note" style="margin-top:16px">Either option that can lead leaves someone at this table saying “No”. So the work is not finding the winner. It is changing the options.</p>`;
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
    return `<p>${x ? "You added an option, so this is a new version." : "You have not chosen a new option yet. If you do, it becomes a new version."} Everyone ranks again and answers again. No earlier answer carries over.</p>
      <div class="rounds"><section aria-labelledby="dr1"><h3 id="dr1">Round 1, kept as it was</h3><dl><dt>Options</dt><dd>${IDS.length}</dd><dt>In front</dt><dd>${esc(label[r.leader])}</dd><dt>Can live with it</dt><dd>${c.yes + c.but} of ${c.total}${c.but ? `, ${c.but} with a concern` : ""}</dd><dt>Cannot</dt><dd>${c.no}</dd><dt>Not answered</dt><dd>${c.unanswered}</dd></dl></section>
      <section aria-labelledby="dr2"><h3 id="dr2">Round 2, ${x ? "just opened" : "not opened"}</h3>${x ? `<dl><dt>Options</dt><dd>${IDS.length + 1}</dd><dt>New option</dt><dd><strong>${esc(x.title)}</strong><br>${esc(text)}${edited ? '<br><span class="tag">Edited by you</span>' : ""}</dd><dt>In front</dt><dd>Nobody has ranked yet</dd><dt>Can live with it</dt><dd>0 of ${c.total} asked so far</dd></dl>` : `<p>Go back one step to choose an option.</p>`}</section></div>
      <p class="note" style="margin-top:18px">The example stops here on purpose. These people are made up, so any ending would be too. With a real group, this is where you find out.</p>
      <div class="row" style="margin-top:18px"><button class="b p" data-a="open" data-v="me-1">Now try a real question</button><button class="b" data-a="go" data-v="shelf">See every question</button><button class="b" data-a="dmredo">Play again with another ranking</button></div>`;
  };

  const view = () => {
    const m = dm(),
      n = Math.min(LAST, Math.max(0, m.step)),
      locked = (i) => i >= ORDER && !m.sealed;
    const body = [choose, order, liveWith, ground, change, again][n](m);
    // While the visitor ranks, the button under the cards is the only way on, so there is one main action (DES-05).
    const ranking = n === CHOOSE && !m.sealed;
    const nav = `<div class="row dmnav"><button class="b" data-a="dm" data-v="${n - 1}" ${n ? "" : "disabled"}>Back</button><span class="soft">Step ${n + 1} of ${STEPS.length}</span>${n < LAST ? `<button class="b${n === LIVE && !m.live && m.sealed === "mine" ? "" : " p"}" data-a="dm" data-v="${n + 1}">Next: ${NEXT[n + 1]}</button>` : "<span></span>"}</div>`;
    return `<section class="open"><div class="in demo U"><p class="exb" role="note">Made-up example. The people aren’t real, and nothing here is saved.</p><h1>${esc(DEMO.q)}</h1><ol class="steps" aria-label="Steps in this example">${STEPS.map((t, i) => `<li><button data-a="dm" data-v="${i}" ${i === n ? 'aria-current="step"' : ""} ${locked(i) ? "disabled" : ""}><span>${i + 1}.</span> <span class="stt">${t}</span></button></li>`).join("")}</ol><section class="box" id="demostep" tabindex="-1" aria-labelledby="dsh">${ranking ? STORY : ""}<h2 id="dsh">${ranking ? (m.pick.length < IDS.length ? `Tap your ${spoken[m.pick.length]} choice` : "That’s your order") : `${n + 1}. ${STEPS[n]}`}</h2><div style="margin-top:${ranking ? 4 : 12}px">${body}</div></section>${ranking ? "" : nav}</div></section>`;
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
      // Spoken, not shown: the card and the heading already say it, and a pop-up would cover the button.
      const live = document.getElementById("hlive");
      if (live)
        live.textContent =
          i >= 0 ? "Taken back." : `${short[v]} is number ${m.pick.length} of ${IDS.length}.`;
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
