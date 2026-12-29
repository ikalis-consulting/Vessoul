// What Arti is told about the page someone is on. Built on the server from the reader's own view of the atlas
// (see view.ts), never from text the page sends: the page only says where the reader is.
// A guest's view holds totals only, so names, reasons and results nobody has shown cannot reach Arti through here.
import { z } from 'zod';
import { Q, CAT, NAMES, BOOK, START } from './catalog.js';
import type { AtlasView, RoundSummary } from './view';
import { recordSchemas } from './records';
import { ARTI_TEXT } from './arti-limits';

const id = z.string().regex(/^[A-Za-z0-9_-]{1,100}$/);
/** Where the reader is. These are pointers into the atlas, checked against it; none of it is passed on as text. */
export const artiPlace = z.object({ page: z.enum(['shelf', 'map', 'rank', 'room', 'results', 'demo']), book: id.optional(), q: id.optional(), board: id.optional(), example: z.boolean().optional() });
export type ArtiPlace = z.infer<typeof artiPlace>;

const PAGES = { shelf: 'Bookshelf', map: 'Map', rank: 'Rank', room: 'Decision room', results: 'Results', demo: 'Fictional example' } as const;
const LIVE = { yes: 'Yes', but: 'Yes, with a concern', no: 'No' } as const;
const HIDDEN = `Result: hidden. The organizer has not shown it. If asked about it, say only: "${ARTI_TEXT.hidden}"`;
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
type Option = { id: string; l: string; h?: string; c?: string; d?: string };
type Decision = { id: string; q: string; place: string; fact: string; who: string[]; o: Option[] };

function decision(view: AtlasView, qid: string): Decision | null {
  const built = Q[qid];
  let base: Decision | null = null;
  if (built) base = { id: built.id, q: built.q, place: built.place, fact: built.fig ? `${built.fig} ${built.fact}` : '', who: built.who, o: built.o };
  else if (qid.startsWith('u-')) {
    const row = view.questions.find((r) => r.id === qid.slice(2)), p = recordSchemas.questions.safeParse(row?.data);
    if (p.success) base = { id: qid, q: p.data.q, place: '', fact: '', who: ['Resident', 'Business owner', 'Local official', 'Community group'], o: p.data.o.map((l, i) => ({ id: 'abc'[i] ?? '', l })) };
  }
  if (!base) return null;
  const added: Option[] = [];
  for (const r of view.options) { const p = recordSchemas.options.safeParse(r.data); if (p.success && p.data.q === qid) added.push({ id: r.id, l: p.data.l, ...(p.data.d ? { d: p.data.d } : {}) }); }
  return { ...base, o: [...base.o, ...added] };
}
const setKey = (o: Option[]) => o.map((x) => x.id).sort().join('|');
function result(round: RoundSummary | undefined, shown: boolean, name: (id: string) => string, whole: boolean): string {
  const count = round?.count ?? 0;
  if (!count) return 'Nobody has ranked yet.';
  const people = `${plural(count, 'person has', 'people have')} ranked.`;
  if (!shown) return `${people}\n${HIDDEN}`;
  if (!round?.order) return `${people} The result is shown, but a group order needs at least three rankings, so there is none yet.`;
  const L = round.live;
  return `${people}\nGroup order worked out by the app: ${round.order.map((g) => `${g.place}. ${name(g.id)} (average place ${g.avg.toFixed(1)})`).join('; ')}\nThis order shows preference, not agreement.${L ? `\nCan people live with ${whole ? 'this exact order' : 'the first choice'}: ${L.yes} yes, ${L.but} yes with a concern, ${L.no} no, ${L.unanswered} not answered, of ${L.total}. Not answered is never a yes.` : ''}`;
}
function roomFacts(view: AtlasView, qid: string, example: boolean): string {
  const d = decision(view, qid);
  if (!d) return 'No decision is open on this page.';
  const k = setKey(d.o), g = view.groups[`room:${d.id}`], shown = !!g?.shown.includes(k), by = Object.fromEntries(d.o.map((x) => [x.id, x.l]));
  let t = `The decision: ${d.q}\nBy when: not recorded\nPlace: ${d.place || 'not recorded'}\n${d.fact ? `Known fact: ${d.fact}` : 'No sourced facts yet.'}\nThe plans:\n${d.o.map((x) => `- ${x.l}${x.d ? `: ${x.d}` : ''}${x.h ? ` (helps: ${x.h}; costs: ${x.c ?? ''})` : ''}`).join('\n')}\nRoles at the table: ${d.who.join(', ')}\n`;
  if (example) return `${t}The page is showing made-up example people for this decision. They are not real participants, and their numbers are not available to you.`;
  t += result(g?.rounds[k], shown, (x) => by[x] ?? 'removed plan', true);
  // What each person wrote reaches Arti only where this reader may already read it: a shown round in a group they take part in.
  const said: string[] = [];
  if (shown) for (const r of view.responses) {
    const p = recordSchemas.responses.safeParse(r.data);
    if (!p.success || r.test || p.data.q !== d.id || p.data.set !== k) continue;
    const live = p.data.live;
    said.push(`- ${p.data.role || 'No role given'}: ranked ${p.data.order.map((x, i) => `${i + 1}. ${by[x] ?? 'removed plan'}`).join(', ')}${p.data.why ? `; reason: "${p.data.why}"` : ''}${live ? `; can live with the group's order: ${LIVE[live.v]}${live.note ? `; what would make it work: "${live.note}"` : ''}` : "; has not said whether they can live with the group's order"}`);
  }
  if (said.length) t += `\nWhat each person said, by role only:\n${said.join('\n')}`;
  return t;
}
function boardFacts(view: AtlasView, board: string): string {
  if (!(board in START)) return '';
  const p = recordSchemas.lists.safeParse(view.lists.find((r) => r.id === board)?.data), own = p.success ? p.data.own : {};
  const name = (x: string) => CAT[x]?.t ?? own[x] ?? 'removed option';
  const g = view.groups[`rank:${board}`], title = `${NAMES[board] ?? board} ranking board`;
  const rounds = Object.entries(g?.rounds ?? {}).filter(([, r]) => r.count);
  if (!rounds.length) return `${title}: nobody has ranked yet.`;
  return rounds.map(([k, r]) => `${title} (options: ${k.split('|').map(name).join('; ')}): ${result(r, !!g?.shown.includes(k), name, false)}`).join('\n');
}
function allResults(view: AtlasView): string {
  const out: string[] = [];
  for (const b of Object.keys(START)) { const t = boardFacts(view, b); if (t && !t.endsWith('nobody has ranked yet.')) out.push(t); }
  for (const [gid, g] of Object.entries(view.groups)) {
    if (!gid.startsWith('room:')) continue;
    const d = decision(view, gid.slice(5)); if (!d) continue;
    const by = Object.fromEntries(d.o.map((x) => [x.id, x.l]));
    for (const [k, r] of Object.entries(g.rounds)) if (r.count) out.push(`Decision room, "${d.q}" (options: ${k.split('|').map((x) => by[x] ?? 'removed plan').join('; ')}): ${result(r, g.shown.includes(k), (x) => by[x] ?? 'removed plan', true)}`);
  }
  return out.length ? out.join('\n\n') : 'Nobody has ranked anything yet.';
}
function bookFacts(book: string | undefined): string {
  if (book === 'U') return 'Book open on the page: Your Community, where people write a question of their own and three ways it could go.';
  if (!book || !BOOK[book]) return 'No book is open.';
  return `Book open on the page: ${BOOK[book]} (${NAMES[book]}). Its questions:\n` + Object.values(Q).filter((q) => q.s === book).map((q) => `${q.n}. ${q.q} (${q.place})${q.fig ? ` Known fact: ${q.fig} ${q.fact}` : ''}\n   Roles at the table: ${q.who.join(', ')}\n` + q.o.map((o) => `   Option: ${o.l}. Helps: ${o.h} Costs: ${o.c}`).join('\n')).join('\n');
}
/** The facts for one question to Arti. `view` must be the asker's own view, as buildView made it. */
export function artiFacts(view: AtlasView, at: ArtiPlace): string {
  const head = `Page the person is on: ${PAGES[at.page]}\n`;
  const body = at.page === 'demo' ? 'The page shows a fictional parking example with made-up people. Nothing on it is real participant data.'
    : at.page === 'shelf' ? bookFacts(at.book)
    : at.page === 'room' ? (at.q ? roomFacts(view, at.q, !!at.example) : 'No decision is open on this page.')
    : at.page === 'rank' ? (at.example ? 'The page is showing a made-up example. Its people are not real participants.' : (at.board && boardFacts(view, at.board)) || 'No ranking board is open.')
    : at.page === 'results' ? `Results across the atlas. A result marked hidden has not been shown by its organizer.\n\n${allResults(view)}`
    : 'The Map page shows county facts and ready-made local questions. No decision is open on this page.';
  return (head + body).slice(0, 8000);
}

/** Refuse a request for a hidden result before calling Claude. No prompt can make that result leave the server. */
export function hiddenReply(view: AtlasView, at: ArtiPlace, asked: string): string | null {
  if (!/(hidden|unrevealed|who.{0,40}(winn|ahead|lead)|winning|show.{0,40}(results?|rankings?|votes?)|reveal.{0,40}(results?|rankings?|votes?))/i.test(asked)) return null;
  const named = Object.entries(NAMES).find(([k, name]) => k in START && asked.toLowerCase().includes(name.toLowerCase()));
  if (named) {
    const g = view.groups[`rank:${named[0]}`];
    if (!g || !Object.entries(g.rounds).some(([k, r]) => g.shown.includes(k) && r.order)) return ARTI_TEXT.hidden;
  }
  const facts = artiFacts(view, at);
  // Only where a hidden result is really in scope: ordinary questions on pages with no result must reach Arti.
  return facts.includes('Result: hidden.') ? ARTI_TEXT.hidden : null;
}
