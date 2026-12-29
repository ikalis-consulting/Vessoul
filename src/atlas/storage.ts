import { supabase } from '@/integrations/supabase/client';
import { category, validatedRecord, recordSchemas } from './records';
import type { AtlasStorage } from './engine';
import { saveAtlasRecord } from '@/lib/atlas.functions';
const tables={responses:'atlas_responses',options:'atlas_options',questions:'atlas_questions',lists:'atlas_lists',ranks:'atlas_ranks'} as const;
export const atlasStorage:AtlasStorage={
 async write(collection,id,value){
  const key=category(collection);validatedRecord(key,value);
  await saveAtlasRecord({data:{collection:key,id,value}});
 },
 subscribe(onData,onError){
  let disposed=false;let timer:ReturnType<typeof setTimeout>|undefined;
  const collections:Record<string,Record<string,unknown>>={};
  const load=async(key:keyof typeof tables)=>{
   const entries:Record<string,unknown>={};let offset=0;
   for(;;){const {data,error}=await supabase.from(tables[key]).select('id,data').order('id').range(offset,offset+499);if(error)throw error;
    if(!data.length)break;for(const row of data){const parsed=recordSchemas[key].safeParse(row.data);entries[row.id]=parsed.success?parsed.data:null;}offset+=data.length;
   }
   collections[key]=entries;
  };
  const refresh=()=>{clearTimeout(timer);timer=setTimeout(()=>{void Promise.all(Object.keys(tables).map(k=>load(category(k)))).then(()=>{if(!disposed)onData(collections)}).catch(()=>{if(!disposed)onError()})},100)};
  const channel=supabase.channel('atlas-'+crypto.randomUUID());
  for(const table of Object.values(tables))for(const event of ['INSERT','UPDATE'] as const)channel.on('postgres_changes',{event,schema:'public',table},refresh);
  channel.subscribe(status=>{if(status==='SUBSCRIBED')refresh()});refresh();window.addEventListener('focus',refresh);
  return()=>{disposed=true;clearTimeout(timer);window.removeEventListener('focus',refresh);void supabase.removeChannel(channel)};
 },
};
