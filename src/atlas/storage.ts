import { supabase } from '@/integrations/supabase/client';
import { category, validatedRecord, recordSchemas } from './records';
import type { AtlasStorage } from './engine';
import { canSaveEntry } from './ownership';
import { saveAtlasRecord, loadAtlas, ATLAS_CHANNEL } from '@/lib/atlas.functions';
let userId:string|null=null;let ready=false;
const stored:Record<string,Record<string,{owner_id:string|null;data:unknown}>>={};
const tables={responses:'atlas_responses',options:'atlas_options',questions:'atlas_questions',lists:'atlas_lists',ranks:'atlas_ranks'} as const;
export const atlasStorage:AtlasStorage={
 canEdit(collection,id,facilitate=false){
  if(!userId||!ready)return false;
  const row=stored[collection]?.[id];if(!row)return true;
  return !!row.owner_id&&(row.owner_id===userId||collection==='lists'||(facilitate&&(collection==='responses'||collection==='ranks')));
 },
 // Same rule the server enforces, so the screen refuses a change before it is sent.
 canSave(collection,id,value){return ready&&canSaveEntry(category(collection),userId,stored[collection]?.[id]??null,value)},
 locked(collection,id){const row=stored[collection]?.[id];return !!row&&!row.owner_id},
 signedIn(){return !!userId},
 async write(collection,id,value){
  const key=category(collection);validatedRecord(key,value);
  if(!userId)throw new Error('Sign in to contribute.');
  const result=await saveAtlasRecord({data:{collection:key,id,value}});
  (stored[key]??={})[id]={owner_id:result.ownerId,data:value};
 },
 subscribe(onData,onError){
  let disposed=false;let timer:ReturnType<typeof setTimeout>|undefined;
  const collections:Record<string,Record<string,unknown>>={};
  const loadAll=async()=>{
   const [rows,session]=await Promise.all([loadAtlas(),supabase.auth.getSession()]);
   userId=session.data.session?.user.id??null;
   for(const k of Object.keys(tables)){const key=category(k);const entries:Record<string,unknown>={};
    const known:Record<string,{owner_id:string|null;data:unknown}>={};stored[key]=known;
    for(const row of rows[key]||[]){known[row.id]={owner_id:row.owner_id,data:row.data};const parsed=recordSchemas[key].safeParse(row.data);entries[row.id]=parsed.success?parsed.data:null;}
    collections[key]=entries;}
   ready=true;
  };
  const refresh=()=>{clearTimeout(timer);timer=setTimeout(()=>{void loadAll().then(()=>{if(!disposed)onData(collections)}).catch(()=>{if(!disposed)onError()})},100)};
  const channel=supabase.channel(ATLAS_CHANNEL);
  channel.on('broadcast',{event:'changed'},refresh);
  channel.subscribe(status=>{if(status==='SUBSCRIBED')refresh()});refresh();window.addEventListener('focus',refresh);window.addEventListener('atlas-auth',refresh);
  return()=>{disposed=true;clearTimeout(timer);window.removeEventListener('focus',refresh);window.removeEventListener('atlas-auth',refresh);void supabase.removeChannel(channel)};
 },
};
