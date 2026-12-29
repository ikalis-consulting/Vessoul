// The saving rules, shared by the page (to refuse before sending) and the server (to refuse for real).
// The database enforces the same rules again in save_contributor_atlas.
import type { Category } from './records';
function canonical(value: unknown): string {
 if(Array.isArray(value))return JSON.stringify(value.map(canonical));
 if(value&&typeof value==='object')return JSON.stringify(Object.entries(value).sort(([a],[b])=>a.localeCompare(b)).map(([k,v])=>[k,canonical(v)]));
 return JSON.stringify(value) ?? 'undefined';
}
const record=(value:unknown):Record<string,unknown>|null=>value&&typeof value==='object'&&!Array.isArray(value)?value as Record<string,unknown>:null;
function withoutLive(value: unknown): unknown {
 const r=record(value);if(!r)return value;
 const {live: _live,...rest}=r;return rest;
}
const live=(value:unknown):unknown=>record(value)?.['live'];
const ID=/^[A-Za-z0-9_-]{1,100}$/;
/** The group an entry belongs to: one ranking board or one Decision room question. */
export function entryGroup(collection:Category,data:unknown):string|null {
 const r=record(data);if(!r)return null;
 const key=collection==='ranks'?r['list']:collection==='responses'?r['q']:null;
 return typeof key==='string'&&ID.test(key)?`${collection==='ranks'?'rank':'room'}:${key}`:null;
}
/** The group whose rules decide a save. An option belongs to its question's group, and a board's settings to that board's. */
export function governs(collection:Category,id:string,data:unknown):string|null {
 if(collection==='lists')return ID.test(id)?`rank:${id}`:null;
 if(collection==='options')return entryGroup('responses',data);
 return entryGroup(collection,data);
}
/** A question someone wrote themselves. Only its organizers and the people they invite take part. Built-in questions and boards are open. */
export const inviteOnly=(group:string|null):boolean=>!!group&&group.startsWith('room:u-');
export const INVITE_ONLY='This question is invite only. Open the invite link its organizer sent you, then try again.';
/** A question has three options of its own, so a group can add this many. */
export const MAX_ADDED=3;
/** Whether a new ranking covers the question's own three options and nothing that isn't one of its added options. */
export function realRound(data:unknown,added:readonly string[]):boolean {
 const r=record(data),set=r?.['set'],order=r?.['order'];if(typeof set!=='string'||!Array.isArray(order))return false;
 const ids=set.split('|'),known=new Set(['a','b','c',...added]);
 return new Set(ids).size===ids.length&&['a','b','c'].every(i=>ids.includes(i))&&ids.every(i=>known.has(i))&&[...order].sort().join('|')===[...ids].sort().join('|');
}
/** The round an entry belongs to: the exact set of options it ranks. */
export function entryRound(collection:Category,data:unknown):string|null {
 const r=record(data);if(!r)return null;
 if(collection==='responses')return typeof r['set']==='string'?r['set']:null;
 if(collection==='ranks'){const n=record(r['n']);return n?Object.keys(n).sort().join('|'):null}
 return null;
}
export type Owner='me'|'other'|'none';
/** `joined`: set when the saver joined by invite link, naming their group. `already`: the saver, account or participant, has a ranking there.
 *  `organizer`, `member`: the saver organizes this group, or takes part in it. `added`: options already added to this question, leaving this one out. */
export type GroupState={closed:boolean;shown:readonly string[];joined?:string;already?:boolean;organizer?:boolean;member?:boolean;added?:number};
/** Whether the saver already has a ranking where this new one would go. One person, one ranking, however they came in. */
export function alreadyRanked(collection:Category,id:string,next:unknown,own:readonly {id:string;data:unknown}[]):boolean {
 if(collection!=='ranks'&&collection!=='responses')return false;
 const g=entryGroup(collection,next),round=entryRound(collection,next);
 return own.some(r=>r.id!==id&&r.data!==null&&r.data!==undefined&&entryGroup(collection,r.data)===g&&(collection==='ranks'||entryRound(collection,r.data)===round));
}
/** Why a save is refused, in words for the person, or null when it is allowed. */
export function saveRefusal(collection:Category,signedIn:boolean,existing:{owner:Owner;data:unknown}|null,next:unknown,state:GroupState={closed:false,shown:[]}):string|null {
 if(!signedIn)return 'Join to save: open your group’s invite link, or sign in at the top of the page.';
 const board=collection==='lists';
 if(!existing){if(next===null)return 'That entry does not exist.'}
 // Whoever organizes a board may change its settings, whoever saved them first.
 else if(board&&state.organizer){/* allowed */}
 else if(existing.owner==='none')return 'This entry was saved before accounts existed, so it cannot be changed. An organizer can link it to the person who made it.';
 else if(existing.owner!=='me')return 'Only the person who made this entry can change or remove it.';
 // Someone who joined by invite link speaks for themselves, in their own group only.
 if(state.joined!==undefined){
  if((collection!=='ranks'&&collection!=='responses')||entryGroup(collection,next??existing?.data)!==state.joined)return 'You joined one group by invite link, so you can save only there.';
 }
 if(board&&!state.organizer)return 'Only an organizer of this board can change its question and options.';
 const group=governs(collection,'',next??existing?.data);
 // Anyone may still take their own entry out, even if they were never invited.
 if(inviteOnly(group)&&!state.organizer&&!state.member&&state.joined!==group&&!(next===null&&existing))return INVITE_ONLY;
 if(collection==='options'){
  if(state.closed)return 'This question is closed. Nothing can be added or changed.';
  if(next===null)return null;
  if(existing&&existing.data!==null&&governs('options','',existing.data)!==group)return 'An option cannot be moved to another question.';
  if(!state.organizer&&!state.member)return 'Only people taking part in this question can add an option.';
  return (!existing||existing.data===null)&&(state.added??0)>=MAX_ADDED?'Six options is the limit for one question.':null;
 }
 // One ranking each, for accounts and invite-link participants alike, so nobody counts more than once in a group result.
 if(next!==null&&state.already&&(collection==='ranks'||collection==='responses'))return 'You have already ranked here. Remove your ranking first to rank again.';
 if(collection!=='ranks'&&collection!=='responses')return null;
 if(existing&&existing.data!==null&&next!==null&&entryGroup(collection,existing.data)!==entryGroup(collection,next))return 'An entry cannot be moved to another group.';
 if(state.closed)return 'This question is closed. Nothing can be added or changed.';
 const shows=(d:unknown)=>{if(d===null||d===undefined)return false;const r=entryRound(collection,d);return r!==null&&state.shown.includes(r)};
 if(shows(next)||shows(existing?.data)){
  if(!existing)return 'The group result is showing, so new rankings are closed for this round.';
  if(next===null||canonical(withoutLive(next))!==canonical(withoutLive(existing.data)))return 'A ranking cannot be changed or removed once the group result is showing.';
  return null;
 }
 const l=live(next);
 if(record(l)&&canonical(l)!==canonical(live(existing?.data)))return 'A Live-With answer can be given once the group result is showing.';
 return null;
}

const WORDS='Someone has already ranked this, so its words cannot be changed or removed. Add a new option instead. That starts a new round, and everyone is asked again.';
/** Why a rewording is refused, or null when it is allowed. `others`: rankings by other people that use this entry.
 *  Answers are tied to option ids, so the words behind an id must not change once someone else has ranked them. */
export function wordsLocked(collection:Category,id:string,before:unknown,next:unknown,others:readonly unknown[]):string|null {
 const words=(v:unknown)=>{const r=record(v);if(!r)return canonical(null);const {at:_at,...rest}=r;return canonical(rest)};
 if(collection==='options'||collection==='questions'){
  const uses=others.some(o=>{const r=record(o);if(!r)return false;return collection==='questions'?r['q']===`u-${id}`:Array.isArray(r['order'])&&r['order'].includes(id)});
  return uses&&words(before)!==words(next)?WORDS:null;
 }
 // A board may gain, drop or reorder options. Only the wording of one that someone ranked is fixed.
 if(collection==='lists'){
  const own=(v:unknown)=>record(record(v)?.['own'])??{},was=own(before),will=own(next);
  const ranked=new Set(others.flatMap(o=>{const r=record(o);return r&&r['list']===id?Object.keys(record(r['n'])??{}):[]}));
  return [...ranked].some(k=>was[k]!==will[k])?WORDS:null;
 }
 return null;
}
