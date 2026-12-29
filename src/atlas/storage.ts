import { supabase } from '@/integrations/supabase/client';
import { category, validatedRecord, recordSchemas } from './records';
import type { AtlasStorage } from './engine';
import { saveAtlasRecord, loadAtlas, ATLAS_CHANNEL } from '@/lib/atlas.functions';
const tables={responses:'atlas_responses',options:'atlas_options',questions:'atlas_questions',lists:'atlas_lists',ranks:'atlas_ranks'} as const;
export const atlasStorage:AtlasStorage={
 async write(collection,id,value){
  const key=category(collection);validatedRecord(key,value);
  await saveAtlasRecord({data:{collection:key,id,value}});
 },
 subscribe(onData,onError){
  let disposed=false;let timer:ReturnType<typeof setTimeout>|undefined;
  const collections:Record<string,Record<string,unknown>>={};
  const loadAll=async()=>{
   const rows=await loadAtlas();
   for(const k of Object.keys(tables)){const key=category(k);const entries:Record<string,unknown>={};
    for(const row of rows[key]||[]){const parsed=recordSchemas[key].safeParse(row.data);entries[row.id]=parsed.success?parsed.data:null;}
    collections[key]=entries;}
  };
  const refresh=()=>{clearTimeout(timer);timer=setTimeout(()=>{void loadAll().then(()=>{if(!disposed)onData(collections)}).catch(()=>{if(!disposed)onError()})},100)};
  const channel=supabase.channel(ATLAS_CHANNEL);
  channel.on('broadcast',{event:'changed'},refresh);
  channel.subscribe(status=>{if(status==='SUBSCRIBED')refresh()});refresh();window.addEventListener('focus',refresh);
  return()=>{disposed=true;clearTimeout(timer);window.removeEventListener('focus',refresh);void supabase.removeChannel(channel)};
 },
};
