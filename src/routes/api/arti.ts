import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import Anthropic from '@anthropic-ai/sdk';
import { artiProtocol, artiAskProtocol } from '@/atlas/arti-protocol';
import { artiPlace, artiFacts, hiddenReply } from '@/atlas/arti-facts';
import { ARTI_LIMITS } from '@/atlas/arti-limits';
import { buildView, type RawAtlas, type GroupRow } from '@/atlas/view';
import { checkedSeal, sealReply, SEAL_MARK } from '@/lib/arti-seal.server';

type Turn={role:'user'|'assistant';content:string};
// The facts are written by this server, but they quote what participants wrote, so they travel as part of the first turn, never in the system rules.
function withDetails(facts:string,messages:Turn[]):Turn[]{
 const details=facts.replace(/<\/?\s*decision_details[^>]*>/gi,'').trim()||'None recorded yet.';
 return messages.map((m,i)=>i?m:{role:m.role,content:`<decision_details>\n${details}\n</decision_details>\n\n${m.content}`});
}
const reply=(status:number,body:Record<string,unknown>,cookies:string[]=[])=>{const h=new Headers({'Content-Type':'application/json','Cache-Control':'no-store'});for(const c of cookies)h.append('Set-Cookie',c);return new Response(JSON.stringify(body),{status,headers:h})};
const OFF='Arti is unavailable. Try again later.';
// The model's own working-out counts toward the answer limit, so the real room for words is about half of it.
const LENGTH='\nYour answer is cut off after about 100 words, and a table uses that space twice as fast. Finish your last sentence inside that limit. If something will not fit, give the most useful part and offer the rest as a follow-up question.';
const CUT='\n\n(This answer reached its length limit. Ask Arti to continue.)';
const body=z.object({mode:z.enum(['guide','ask']).default('guide'),at:artiPlace,human:z.string().max(4000).optional(),messages:z.array(z.object({role:z.enum(['user','assistant']),content:z.string().min(1).max(6000),seal:z.string().regex(/^[0-9a-f]{64}$/).optional()})).min(1).max(41)});

export const Route=createFileRoute('/api/arti')({staticData:{sitemap:false},server:{handlers:{
 // How many questions the asker has left today. Also starts a guest's anonymous session.
 GET:async({request})=>{
  const {whoAsks,questionsLeft,siteKey}=await import('@/lib/arti-access.server');
  try{const a=await whoAsks(request),q=await questionsLeft(a);return reply(200,{...q,guest:a.kind==='guest',siteKey:a.kind==='guest'?siteKey():null},a.cookies)}
  catch{return reply(503,{error:OFF})}
 },
 POST:async({request})=>{
  const {whoAsks,questionsLeft,reserve,giveBack,isHuman,siteKey}=await import('@/lib/arti-access.server');
  const parsed=body.safeParse(await request.json().catch(()=>null));
  if(!parsed.success)return reply(400,{error:'Invalid question',code:'invalid'});
  const {mode,at}=parsed.data,turns=parsed.data.messages.map(({role,content})=>({role,content}));
  if(turns.some(t=>t.role==='user'&&t.content.length>ARTI_LIMITS.questionChars))return reply(400,{error:`Keep your question under ${ARTI_LIMITS.questionChars} characters.`,code:'long'});
  // The Claude key and the seal key are read here, on the server, and never returned.
  const secret=process.env['ARTI_SEAL_KEY']??'',apiKey=process.env['ARTI_AI']??'';
  if(!secret||!apiKey){console.error('Arti key missing');return reply(503,{error:OFF})}
  let a;try{a=await whoAsks(request)}catch{console.error('Arti asker unknown');return reply(503,{error:OFF})}
  const cookies=a.cookies;
  if(!await isHuman(request,a,parsed.data.human))return reply(403,{error:'Please confirm you are not a bot.',code:'human',siteKey:siteKey()},cookies);
  // The page may only write the asker's turns. Every earlier Arti turn must carry the seal this server gave it, so nobody can put words in Arti's mouth.
  const before=await checkedSeal(secret,a.sealId,mode,parsed.data.messages);
  if(before===null)return reply(409,{error:'This conversation could not be checked. Start over to keep going.',code:'restart'},cookies);
  // If the counter cannot be read, the question is refused.
  let state,left=0;try{state=await reserve(a);if(state==='ok')left=(await questionsLeft(a)).left}catch{console.error('Arti counter unavailable');if(state==='ok')await giveBack(a);return reply(503,{error:OFF},cookies)}
  if(state!=='ok')return reply(429,{error:'limit',code:state,left:0},cookies);
  const asked=turns[turns.length-1]?.content??'';
  try{
   const {readAtlas}=await import('@/lib/atlas.server');
   let view;
   if(a.kind==='guest'){
    // Guests never load the private tables. This server-only read strips names, comments and hidden orders inside the database.
    // If the routine has not yet been approved/applied, refuse: do not fall back to loading private data.
    const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
    const {data,error}=await supabaseAdmin.rpc('arti_guest_atlas');
    if(error||!data)throw new Error('Guest facts unavailable');
    const out=data as unknown as RawAtlas & {groups:GroupRow[]};
    view=buildView(out,out.groups,null,new Set());
   }else{
    const {raw,groups,organizerOf}=await readAtlas(a.viewer);
    view=buildView(raw,groups,a.viewer,organizerOf,a.joined);
   }
   const hidden=hiddenReply(view,at,asked);
   if(hidden){const h=new Headers({'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store','X-Arti-Left':String(left)});for(const c of cookies)h.append('Set-Cookie',c);return new Response(hidden+SEAL_MARK+await sealReply(secret,a.sealId,mode,before,asked,hidden),{headers:h})}
   const client=new Anthropic({apiKey,timeout:60_000,maxRetries:1});
   const stream=client.messages.stream({model:'claude-sonnet-5-6',max_tokens:ARTI_LIMITS.answerTokens,thinking:{type:'adaptive'},output_config:{effort:'low'},system:`${mode==='ask'?artiAskProtocol:artiProtocol}${LENGTH}`,messages:withDetails(artiFacts(view,at),turns)});
   const encoder=new TextEncoder(),who=a;
   const out=new ReadableStream<Uint8Array>({async start(controller){let text='';try{for await(const event of stream){if(event.type==='content_block_delta'&&event.delta.type==='text_delta'){const t=event.delta.text.replaceAll(SEAL_MARK,'');text+=t;controller.enqueue(encoder.encode(t))}
     // An answer that ran into the length limit says so, instead of stopping mid-sentence without a word.
     else if(event.type==='message_delta'&&event.delta.stop_reason==='max_tokens'&&text.trim()){text+=CUT;controller.enqueue(encoder.encode(CUT))}}
    // Only a complete answer is sealed and counted.
    if(text.trim())controller.enqueue(encoder.encode(SEAL_MARK+await sealReply(secret,who.sealId,mode,before,asked,text)));else await giveBack(who);controller.close()}
    catch(error){console.error('Arti stream failed',error instanceof Anthropic.APIError?`${error.status} ${error.name}`:'stream');await giveBack(who);controller.error(new Error('Arti could not finish the answer'))}}});
   const h=new Headers({'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store','X-Arti-Left':String(left)});for(const c of cookies)h.append('Set-Cookie',c);
   return new Response(out,{headers:h});
  }catch(error){console.error('Arti unavailable',error instanceof Anthropic.APIError?`${error.status} ${error.name}`:'request');await giveBack(a);return reply(503,{error:OFF},cookies)}
 }}}});
