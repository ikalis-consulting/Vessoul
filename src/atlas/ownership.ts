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
/** The round an entry belongs to: the exact set of options it ranks. */
export function entryRound(collection:Category,data:unknown):string|null {
 const r=record(data);if(!r)return null;
 if(collection==='responses')return typeof r['set']==='string'?r['set']:null;
 if(collection==='ranks'){const n=record(r['n']);return n?Object.keys(n).sort().join('|'):null}
 return null;
}
export type Owner='me'|'other'|'none';
export type GroupState={closed:boolean;shown:string|null};
/** Why a save is refused, in words for the person, or null when it is allowed. */
export function saveRefusal(collection:Category,signedIn:boolean,existing:{owner:Owner;data:unknown}|null,next:unknown,state:GroupState={closed:false,shown:null}):string|null {
 if(!signedIn)return 'Sign in to add or change entries.';
 if(!existing){if(next===null)return 'That entry does not exist.'}
 else if(existing.owner==='none')return 'This entry was saved before accounts existed, so it cannot be changed. An organizer can link it to the person who made it.';
 else if(existing.owner!=='me')return 'Only the person who made this entry can change or remove it.';
 if(collection!=='ranks'&&collection!=='responses')return null;
 if(existing&&existing.data!==null&&next!==null&&entryGroup(collection,existing.data)!==entryGroup(collection,next))return 'An entry cannot be moved to another group.';
 if(state.closed)return 'This question is closed. Nothing can be added or changed.';
 const shows=(d:unknown)=>state.shown!==null&&d!==null&&d!==undefined&&entryRound(collection,d)===state.shown;
 if(shows(next)||shows(existing?.data)){
  if(!existing)return 'The group result is showing, so new rankings are closed for this round.';
  if(next===null||canonical(withoutLive(next))!==canonical(withoutLive(existing.data)))return 'A ranking cannot be changed or removed once the group result is showing.';
  return null;
 }
 const l=live(next);
 if(record(l)&&canonical(l)!==canonical(live(existing?.data)))return 'A Live-With answer can be given once the group result is showing.';
 return null;
}
