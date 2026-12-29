import { supabase } from '@/integrations/supabase/client';
import { category, validatedRecord, recordSchemas } from './records';
import type { AtlasStorage } from './engine';
import { saveRefusal, entryGroup } from './ownership';
import type { GroupView } from './view';
import { saveAtlasRecord, loadAtlas, setResultShown, setGroupClosed, markEntryTest, linkOldEntry, ATLAS_CHANNEL } from '@/lib/atlas.functions';
// The server sends only what this reader may see, with "mine" and "locked" in place of account ids.
type Known={mine:boolean;locked:boolean;test:boolean;data:unknown};
let signedIn=false;let ready=false;let reload:()=>void=()=>{};
const stored:Record<string,Record<string,Known>>={};
let groups:Record<string,GroupView>={};
const EMPTY:GroupView={closed:false,shown:null,organizer:false,rounds:{}};
const kinds=['responses','options','questions','lists','ranks'] as const;
const refusalFor=(collection:string,id:string,value:unknown)=>{
 const key=category(collection),row=stored[key]?.[id]??null;
 const g=groups[entryGroup(key,value??row?.data)??'']??EMPTY;
 return saveRefusal(key,signedIn&&ready,row?{owner:row.mine?'me':row.locked?'none':'other',data:row.data}:null,value,{closed:g.closed,shown:g.shown});
};
const then=async(work:Promise<unknown>)=>{await work;reload()};
export const atlasStorage:AtlasStorage={
 canEdit(collection,id){
  if(!signedIn||!ready)return false;
  const row=stored[collection]?.[id];return row?row.mine:true;
 },
 // Same rules the server and the database enforce, so the screen refuses a change before it is sent.
 canSave(collection,id,value){return refusalFor(collection,id,value)===null},
 refusal(collection,id,value){return refusalFor(collection,id,value)??''},
 locked(collection,id){return !!stored[collection]?.[id]?.locked},
 isTest(collection,id){return !!stored[collection]?.[id]?.test},
 signedIn(){return signedIn},
 reload(){reload()},
 group(id){return groups[id]??EMPTY},
 groupIds(){return Object.keys(groups)},
 round(id,round){const g=groups[id]??EMPTY,s=g.rounds[round];return {count:s?.count??0,order:s?.order??null,live:s?.live??null,shown:g.shown===round,closed:g.closed,organizer:g.organizer}},
 async write(collection,id,value){
  const key=category(collection);validatedRecord(key,value);
  if(!signedIn)throw new Error('Sign in to contribute.');
  await saveAtlasRecord({data:{collection:key,id,value}});
  (stored[key]??={})[id]={mine:true,locked:false,test:stored[key]?.[id]?.test??false,data:value};
 },
 showResult(group,round){return then(setResultShown({data:{group,round}}))},
 closeGroup(group,closed){return then(setGroupClosed({data:{group,closed}}))},
 markTest(collection,id,test){return then(markEntryTest({data:{collection:collection==='ranks'?'ranks':'responses',id,test}}))},
 linkEntry(collection,id,email){return then(linkOldEntry({data:{collection:collection==='ranks'?'ranks':'responses',id,email}}))},
 subscribe(onData,onError){
  let disposed=false;let timer:ReturnType<typeof setTimeout>|undefined;
  const collections:Record<string,Record<string,unknown>>={};
  const loadAll=async()=>{
   const view=await loadAtlas();
   signedIn=view.signedIn;groups=view.groups;
   for(const key of kinds){const entries:Record<string,unknown>={};
    const known:Record<string,Known>={};stored[key]=known;
    for(const row of view[key]){known[row.id]={mine:row.mine,locked:row.locked,test:row.test,data:row.data};const parsed=recordSchemas[key].safeParse(row.data);entries[row.id]=parsed.success?parsed.data:null;}
    collections[key]=entries;}
   ready=true;
  };
  const refresh=()=>{clearTimeout(timer);timer=setTimeout(()=>{void loadAll().then(()=>{if(!disposed)onData(collections)}).catch(()=>{if(!disposed)onError()})},100)};
  reload=refresh;
  const channel=supabase.channel(ATLAS_CHANNEL);
  channel.on('broadcast',{event:'changed'},refresh);
  channel.subscribe(status=>{if(status==='SUBSCRIBED')refresh()});refresh();window.addEventListener('focus',refresh);window.addEventListener('atlas-auth',refresh);
  return()=>{disposed=true;reload=()=>{};clearTimeout(timer);window.removeEventListener('focus',refresh);window.removeEventListener('atlas-auth',refresh);void supabase.removeChannel(channel)};
 },
};
