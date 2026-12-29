import { supabase } from '@/integrations/supabase/client';
import { category, validatedRecord, recordSchemas } from './records';
import type { AtlasStorage } from './engine';
import { saveAtlasRecord, loadAtlas, ATLAS_CHANNEL } from '@/lib/atlas.functions';
let userId:string|null=null;let ready=false;
const owners:Record<string,Record<string,string|null>>={};
const tables={responses:'atlas_responses',options:'atlas_options',questions:'atlas_questions',lists:'atlas_lists',ranks:'atlas_ranks'} as const;
export const atlasStorage:AtlasStorage={
 canEdit(collection,id,facilitate=false){
  if(!userId||!ready)return false;
  const own=owners[collection];if(!own||!Object.hasOwn(own,id))return true;
  const owner=own[id];return !!owner&&(owner===userId||collection==='lists'||facilitate);
 },
 signedIn(){return !!userId},
 async write(collection,id,value){
  const key=category(collection);validatedRecord(key,value);
  if(!userId)throw new Error('Sign in to contribute.');
  const result=await saveAtlasRecord({data:{collection:key,id,value}});
  (owners[key]??={})[id]=result.ownerId;
 },
 subscribe(onData,onError){
  let disposed=false;let timer:ReturnType<typeof setTimeout>|undefined;
  const collections:Record<string,Record<string,unknown>>={};
  const loadAll=async()=>{
   const [rows,session]=await Promise.all([loadAtlas(),supabase.auth.getSession()]);
   userId=session.data.session?.user.id??null;
   for(const k of Object.keys(tables)){const key=category(k);const entries:Record<string,unknown>={};
    owners[key]={};
    for(const row of rows[key]||[]){owners[key][row.id]=row.owner_id;const parsed=recordSchemas[key].safeParse(row.data);entries[row.id]=parsed.success?parsed.data:null;}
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
