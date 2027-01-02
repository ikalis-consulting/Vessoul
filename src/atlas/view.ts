// Decides what each reader is sent. Runs on the server; kept free of server imports so it can be tested.
// Visitors get totals only. The group order leaves the server only for a round the group has chosen to show.
import { recordSchemas } from './records';
import { groupOrder } from './ranking.js';
import { entryGroup, entryRound, governs, inviteOnly } from './ownership';
export type RawRow={id:string;data:unknown;owner_id:string|null;is_test?:boolean;offered_to?:string|null};
export type RawAtlas={responses:RawRow[];ranks:RawRow[];options:RawRow[];questions:RawRow[];lists:RawRow[]};
export type GroupRow={id:string;closed_at:string|null;shown:string[]};
/** `alias`: this person's number in the group, on entries whose round is shown, and on every entry for the group's organizers. */
export type Sent={id:string;data:unknown;mine:boolean;locked:boolean;test:boolean;alias?:number};
export type LiveCounts={total:number;yes:number;but:number;no:number;unanswered:number};
/** `full`: this reader is sent every entry in the round, not only totals. */
export type RoundSummary={count:number;full?:boolean;order?:{id:string;place:number;avg:number}[];live?:LiveCounts};
/** `member`: this reader takes part. They organize the group, joined it by invite or, where a group is open to everyone, finished a ranking in it. */
export type GroupView={closed:boolean;shown:string[];organizer:boolean;member:boolean;rounds:Record<string,RoundSummary>};
/** An old entry an organizer says this reader made. Only the name on it is sent until they confirm. */
export type Offer={collection:'responses'|'ranks';id:string;who:string};
export type AtlasView={signedIn:boolean;responses:Sent[];ranks:Sent[];options:Sent[];questions:Sent[];lists:Sent[];groups:Record<string,GroupView>;offers:Offer[]};
type Ranked={order:string[];live:{v:'yes'|'but'|'no';for?:string|undefined}|null|undefined};

/** The finished ranking in an entry, or null when it does not rank every option in that round. */
export function ranked(collection:'responses'|'ranks',data:unknown,round:string):Ranked|null {
 const ids=round.split('|');
 if(collection==='responses'){const p=recordSchemas.responses.safeParse(data);return p.success&&p.data.order.length===ids.length&&ids.every(i=>p.data.order.includes(i))?{order:p.data.order,live:p.data.live}:null}
 const p=recordSchemas.ranks.safeParse(data);if(!p.success||ids.length<3)return null;
 const n=p.data.n,places=ids.map(i=>n[i]??0).sort((a,b)=>a-b);
 return places.every((v,i)=>v===i+1)?{order:[...ids].sort((a,b)=>(n[a]??0)-(n[b]??0)),live:p.data.live}:null;
}
/** A group order made from fewer people than this is never worked out or sent. */
export const MIN_RESULT=3;
function summary(collection:'responses'|'ranks',rows:Ranked[],round:string,shown:boolean):RoundSummary {
 if(!shown||rows.length<MIN_RESULT)return {count:rows.length};
 const G=groupOrder(rows,round.split('|'));
 // A Decision room answer is for the whole order; a ranking board answer is for the first choice.
 const key=collection==='responses'?G.map(g=>g.id).join('>'):G.filter(g=>g.place===1).map(g=>g.id).join('+');
 const live={total:rows.length,yes:0,but:0,no:0,unanswered:0};
 for(const r of rows){if(r.live&&r.live.for===key)live[r.live.v]++;else live.unanswered++}
 return {count:rows.length,order:G.map(g=>({id:g.id,place:g.place,avg:g.avg})),live};
}
// Mixed so that neither the numbers nor the order they sort in says who joined first. The account id it starts from is never sent.
function mix(s:string):number {let h=0x811c9dc5;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),0x01000193);h=Math.imul(h^h>>>16,0x85ebca6b);h=Math.imul(h^h>>>13,0xc2b2ae35);return (h^h>>>16)>>>0}
const person=(r:RawRow)=>r.owner_id??`entry:${r.id}`;
/** One number per person per group, the same for every reader and round (DR-06). People in the earliest shown round come first, so newcomers to a later round don't renumber them. */
function aliases(raw:RawAtlas,state:Map<string,GroupRow>):Map<string,Map<string,number>> {
 const seen=new Map<string,Map<string,number>>();
 for(const c of ['responses','ranks'] as const)for(const r of raw[c]){
  const gid=r.data===null?null:entryGroup(c,r.data);if(!gid)continue;
  const round=entryRound(c,r.data),shown=[...state.get(gid)?.shown??[]].sort((a,b)=>a.split('|').length-b.split('|').length||(a<b?-1:1)),at=round===null||r.is_test?-1:shown.indexOf(round);
  const people=seen.get(gid)??new Map<string,number>(),turn=at<0?Infinity:at;seen.set(gid,people);people.set(person(r),Math.min(turn,people.get(person(r))??Infinity));
 }
 return new Map([...seen].map(([gid,people])=>[gid,new Map([...people].map(([who,turn])=>({who,turn,key:mix(`${gid}\n${who}`)})).sort((a,b)=>(a.turn===b.turn?0:a.turn-b.turn)||a.key-b.key||(a.who<b.who?-1:1)).map((p,i)=>[p.who,i+1]))]));
}
export function buildView(raw:RawAtlas,groups:GroupRow[],viewer:string|null,organizerOf:ReadonlySet<string>,joined:string|readonly string[]|null=null):AtlasView {
 const state=new Map(groups.map(g=>[g.id,g]));
 const send=(r:RawRow):Sent=>({id:r.id,data:r.data,mine:!!viewer&&r.owner_id===viewer,locked:!r.owner_id,test:!!r.is_test});
 const out:AtlasView={signedIn:!!viewer,responses:[],ranks:[],options:[],questions:[],lists:[],groups:{},offers:[]};
 // Other people's answers reach only those taking part in the same group, under an alias. Nobody is sent another person's name, organizers included (DR-06).
 // Being invited covers the whole group. In a group open to everyone, a finished ranking covers its own round only:
 // no ranking can be added to a round once its result shows, so nobody can get in afterwards to read it.
 const invited=new Set<string>(),mineIn=new Set<string>(),member=new Set<string>();
 if(viewer){for(const id of organizerOf)invited.add(id);for(const id of typeof joined==='string'?[joined]:joined??[])invited.add(id);
  for(const c of ['responses','ranks'] as const)for(const r of raw[c]){
   if(r.data===null||r.owner_id!==viewer||r.is_test)continue;
   const gid=entryGroup(c,r.data),round=entryRound(c,r.data);
   if(gid&&round!==null&&!inviteOnly(gid)&&ranked(c,r.data,round)){mineIn.add(`${gid}\n${round}`);member.add(gid)}
  }
  for(const id of invited)member.add(id)}
 // A question someone wrote is invite only, and so are its words: the question and the options added to it go to its organizers,
 // the people invited and whoever wrote them. Built-in questions and ranking boards are open to every reader.
 const open=(gid:string|null,r:RawRow)=>!inviteOnly(gid)||(!!viewer&&(r.owner_id===viewer||(!!gid&&invited.has(gid))));
 out.lists=raw.lists.filter(r=>r.data!==null).map(send);
 out.questions=raw.questions.filter(r=>r.data!==null&&open(`room:u-${r.id}`,r)).map(send);
 out.options=raw.options.filter(r=>r.data!==null&&open(governs('options','',r.data),r)).map(send);
 const reads=(g:GroupView,gid:string,round:string)=>g.organizer||(g.shown.includes(round)&&(invited.has(gid)||mineIn.has(`${gid}\n${round}`)));
 const group=(id:string):GroupView=>out.groups[id]??={closed:!!state.get(id)?.closed_at,shown:state.get(id)?.shown??[],organizer:!!viewer&&organizerOf.has(id),member:member.has(id),rounds:{}};
 // An invite-only group is named only to the people in it: its id, whether it is closed and which results show all say what a private group is doing.
 const own=new Set<string>(),hidden=(id:string)=>inviteOnly(id)&&!invited.has(id)&&!own.has(id);
 if(viewer)for(const r of raw.questions)if(r.data!==null&&r.owner_id===viewer)own.add(`room:u-${r.id}`);
 for(const g of groups)if(!hidden(g.id))group(g.id);
 for(const id of member)group(id);
 const alias=aliases(raw,state);
 const counted:Record<string,{collection:'responses'|'ranks';rows:Ranked[]}>={};
 for(const c of ['responses','ranks'] as const)for(const r of raw[c]){
  if(r.data===null)continue;
  if(viewer&&!r.owner_id&&r.offered_to===viewer){const w=(r.data as {who?:unknown}).who;out.offers.push({collection:c,id:r.id,who:typeof w==='string'?w:''})}
  const gid=entryGroup(c,r.data),round=entryRound(c,r.data);if(!gid||round===null)continue;
  const mine=!!viewer&&r.owner_id===viewer;if(mine)own.add(gid);
  const g=group(gid),shown=g.shown.includes(round);
  // Organizers see every entry in their group; anyone else sees their own, and other people's in a round they take part in once its result shows.
  if(g.organizer||mine||(reads(g,gid,round)&&!r.is_test)){
   const sent=send(r),n=alias.get(gid)?.get(person(r));
   if(n&&(shown||g.organizer))sent.alias=n;
   // The time an entry was saved would show who went first, so the alias takes its place too.
   if(!mine)sent.data={...r.data as object,who:`Person ${n}`,at:n};
   out[c].push(sent);
  }
  if(r.is_test)continue;
  const row=ranked(c,r.data,round);if(row)(counted[`${gid}\n${round}`]??={collection:c,rows:[]}).rows.push(row);
 }
 for(const [key,{collection,rows}] of Object.entries(counted)){const [gid='',round='']=key.split('\n');const g=group(gid);
  // An invite-only group's totals say how active its members are, so they go only to the people taking part in it.
  if(inviteOnly(gid)&&!g.organizer&&!invited.has(gid))continue;
  g.rounds[round]={...summary(collection,rows,round,g.shown.includes(round)),...(reads(g,gid,round)?{full:true}:{})}}
 for(const id of Object.keys(out.groups))if(hidden(id))delete out.groups[id];
 return out;
}
