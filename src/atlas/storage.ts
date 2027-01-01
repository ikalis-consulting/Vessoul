import { supabase } from '@/integrations/supabase/client';
import { category, validatedRecord, recordSchemas } from './records';
import type { AtlasStorage } from './engine';
import { saveRefusal, governs, alreadyRanked } from './ownership';
import type { GroupView } from './view';
import { saveAtlasRecord, loadAtlas, setResultShown, setGroupClosed, markEntryTest, linkOldEntry, answerEntryOffer, createInvite, listInvites, revokeInvite, inviteInfo, joinGroup, joinWithAccount, openReturnLink, replaceReturnLink, deleteMyAnswers, leaveDevice, loadDecisionReview, saveOwnerResponse, ATLAS_CHANNEL } from '@/lib/atlas.functions';
// The server sends only what this reader may see, with "mine" and "locked" in place of account ids.
type Known={mine:boolean;locked:boolean;test:boolean;alias?:number|undefined;name?:string|undefined;data:unknown};
type Me={kind:'account'}|{kind:'participant';name:string;role:string;group:string}|null;
let signedIn=false;let me:Me=null;let ready=false;let reload:()=>void=()=>{};let reloadNow:()=>Promise<void>=async()=>{};
const stored:Record<string,Record<string,Known>>={};
let groups:Record<string,GroupView>={};
let offers:{collection:'responses'|'ranks';id:string;who:string}[]=[];
const EMPTY:GroupView={closed:false,shown:[],organizer:false,member:false,rounds:{}};
const kinds=['responses','options','questions','lists','ranks'] as const;
const refusalFor=(collection:string,id:string,value:unknown)=>{
 const key=category(collection),row=stored[key]?.[id]??null;
 const gid=governs(key,id,value??row?.data)??'',g=groups[gid]??EMPTY,account=me?.kind==='account';
 const added=key==='options'?Object.entries(stored['options']??{}).filter(([oid,r])=>oid!==id&&r.data!==null&&governs('options',oid,r.data)===gid).length:0;
 // Everyone gets one ranking each; someone who joined by invite link also saves only in their own group.
 const limits={already:alreadyRanked(key,id,value,Object.entries(stored[key]??{}).filter(([,r])=>r.mine).map(([rid,r])=>({id:rid,data:r.data}))),...(me?.kind==='participant'?{joined:me.group}:{})};
 return saveRefusal(key,signedIn&&ready,row?{owner:row.mine?'me':row.locked?'none':'other',data:row.data}:null,value,{closed:g.closed,shown:g.shown,organizer:account&&g.organizer,member:account&&g.member,added,...limits});
};
const then=async(work:Promise<unknown>)=>{await work;reload()};
// After joining, returning or leaving, the atlas is read again before the page moves on, so it knows who is here.
const fresh=async<T>(work:Promise<T>):Promise<T>=>{const result=await work;await reloadNow();return result};
export const atlasStorage:AtlasStorage={
 canEdit(collection,id){
  if(!signedIn||!ready)return false;
  if(me?.kind==='participant'&&collection!=='ranks'&&collection!=='responses')return false;
  if(collection==='lists')return groups[`rank:${id}`]?.organizer??false;
  const row=stored[collection]?.[id];return row?row.mine:true;
 },
 // Same rules the server and the database enforce, so the screen refuses a change before it is sent.
 canSave(collection,id,value){return refusalFor(collection,id,value)===null},
 refusal(collection,id,value){return refusalFor(collection,id,value)??''},
 locked(collection,id){return !!stored[collection]?.[id]?.locked},
 isTest(collection,id){return !!stored[collection]?.[id]?.test},
 alias(collection,id){return stored[collection]?.[id]?.alias??0},
 name(collection,id){return stored[collection]?.[id]?.name??''},
 signedIn(){return signedIn},
 // False until the first answer from the server: before that, nobody is known to be signed in or joined.
 loaded(){return ready},
 account(){return me?.kind==='account'},
 me(){return me},
 reload(){reload()},
 group(id){return groups[id]??EMPTY},
 groupIds(){return Object.keys(groups)},
 round(id,round){const g=groups[id]??EMPTY,s=g.rounds[round];return {count:s?.count??0,order:s?.order??null,live:s?.live??null,shown:g.shown.includes(round),closed:g.closed,organizer:g.organizer,full:!!s?.full}},
 async write(collection,id,value){
  const key=category(collection);validatedRecord(key,value);
  if(!signedIn)throw new Error('Join or sign in to add or change entries.');
  await saveAtlasRecord({data:{collection:key,id,value}});
  (stored[key]??={})[id]={...stored[key]?.[id],mine:true,locked:false,test:stored[key]?.[id]?.test??false,data:value};
  // Whoever writes a question organizes it. The page knows at once, before the atlas is read again.
  if(key==='questions'&&value!==null)groups[`room:u-${id}`]??={...EMPTY,organizer:true,member:true};
 },
 showResult(group,round,shown){return then(setResultShown({data:{group,round,shown}}))},
 async createInvite(group){return (await createInvite({data:{group}})).token},
 invites(group){return listInvites({data:{group}})},
 async revokeInvite(id){await revokeInvite({data:{id}})},
 async inviteGroup(token){return (await inviteInfo({data:{token}})).group},
 join(token,name,role){return fresh(joinGroup({data:{token,name,role}}))},
 joinAccount(token){return fresh(joinWithAccount({data:{token}}))},
 openReturn(token){return fresh(openReturnLink({data:{token}}))},
 async replaceReturn(){return (await replaceReturnLink()).returnToken},
 async deleteMine(){return (await fresh(deleteMyAnswers({data:{confirm:true}}))).removed},
 async leave(){await fresh(leaveDevice())},
 loadReview(group){return loadDecisionReview({data:{group}})},
 ownerResponse(group,answer,reply,revision){return then(saveOwnerResponse({data:{group,answer,reply,revision}}))},
 closeGroup(group,closed){return then(setGroupClosed({data:{group,closed}}))},
 markTest(collection,id,test){return then(markEntryTest({data:{collection:collection==='ranks'?'ranks':'responses',id,test}}))},
 linkEntry(collection,id,email){return then(linkOldEntry({data:{collection:collection==='ranks'?'ranks':'responses',id,email}}))},
 offers(){return offers},
 answerOffer(collection,id,accept){return then(answerEntryOffer({data:{collection:collection==='ranks'?'ranks':'responses',id,accept}}))},
 subscribe(onData,onError){
  let disposed=false;let timer:ReturnType<typeof setTimeout>|undefined;
  const collections:Record<string,Record<string,unknown>>={};
  const loadAll=async()=>{
   const view=await loadAtlas();
   me=view.me;signedIn=!!me;groups=view.groups;offers=view.offers;
   for(const key of kinds){const entries:Record<string,unknown>={};
    const known:Record<string,Known>={};stored[key]=known;
    for(const row of view[key]){known[row.id]={mine:row.mine,locked:row.locked,test:row.test,alias:row.alias,name:row.name,data:row.data};const parsed=recordSchemas[key].safeParse(row.data);entries[row.id]=parsed.success?parsed.data:null;}
    collections[key]=entries;}
   ready=true;
  };
  const refresh=()=>{clearTimeout(timer);timer=setTimeout(()=>{void loadAll().then(()=>{if(!disposed)onData(collections)}).catch(()=>{if(!disposed)onError()})},100)};
  reload=refresh;reloadNow=async()=>{clearTimeout(timer);await loadAll();if(!disposed)onData(collections)};
  const channel=supabase.channel(ATLAS_CHANNEL);
  channel.on('broadcast',{event:'changed'},refresh);
  channel.subscribe(status=>{if(status==='SUBSCRIBED')refresh()});refresh();window.addEventListener('focus',refresh);window.addEventListener('atlas-auth',refresh);
  return()=>{disposed=true;reload=()=>{};reloadNow=async()=>{};clearTimeout(timer);window.removeEventListener('focus',refresh);window.removeEventListener('atlas-auth',refresh);void supabase.removeChannel(channel)};
 },
};
