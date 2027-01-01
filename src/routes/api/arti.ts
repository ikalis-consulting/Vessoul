import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import Anthropic from '@anthropic-ai/sdk';
import { artiProtocol, artiAskProtocol } from '@/atlas/arti-protocol';
import { artiPlace, artiFacts, hiddenReply } from '@/atlas/arti-facts';
import { ARTI_LIMITS, ARTI_TEXT, fitAnswer } from '@/atlas/arti-limits';
import { buildView } from '@/atlas/view';
import { checkedSeal, sealReply, SEAL_MARK } from '@/lib/arti-seal.server';

type Turn={role:'user'|'assistant';content:string};
// The facts are written by this server, but they quote what participants wrote, so they travel as part of the first turn, never in the system rules.
function withDetails(facts:string,messages:Turn[]):Turn[]{
 const details=facts.replace(/<\/?\s*decision_details[^>]*>/gi,'').trim()||'None recorded yet.';
 return messages.map((m,i)=>i?m:{role:m.role,content:`<decision_details>\n${details}\n</decision_details>\n\n${m.content}`});
}
const reply=(status:number,body:Record<string,unknown>,cookies:string[]=[])=>{const h=new Headers({'Content-Type':'application/json','Cache-Control':'no-store'});for(const c of cookies)h.append('Set-Cookie',c);return new Response(JSON.stringify(body),{status,headers:h})};
const OFF='Arti is unavailable. Try again later.';
// Arti's working-out has its own room (thinkingTokens), so the whole answer limit is left for words. The server still cuts an answer that runs past it.
const LENGTH='\nKeep your answer under 170 words; a table uses that space twice as fast. Finish your last sentence inside that limit. If something will not fit, give the most useful part and offer the rest as a follow-up question.';
// How to reason. It changes the depth of an answer, never the rules above it.
const DEPTH=`\nBefore you answer, work through the decision details carefully and privately:
- For each plan, who gains, who pays, and what it leaves unsolved.
- Where two needs truly conflict, and where they only seem to because of wording or a missing fact.
- Which roles, costs, dates or facts the details do not hold, and who could supply them.
- What a stated objection or condition is really asking for, and the smallest change that would meet it.
- What follows from the facts that nobody has said yet, such as a cost that lands on a role not at the table.
Then give only the one or two points that matter most for what was asked, each with its reason and the fact it rests on. Prefer a specific point about this decision to a general one that fits any decision. Say plainly when a point is your reading and not something the details state. This reasoning never lets you rank the plans, recommend one, predict a winner or hint at a hidden result.`;
const CUT='\n\n(This answer reached its length limit. Ask Arti to continue.)';
const body=z.object({mode:z.enum(['guide','ask']).default('guide'),at:artiPlace,human:z.string().max(4000).optional(),messages:z.array(z.object({role:z.enum(['user','assistant']),content:z.string().min(1).max(6000),seal:z.string().regex(/^[0-9a-f]{64}$/).optional()})).min(1).max(41)});

export const Route=createFileRoute('/api/arti')({staticData:{sitemap:false},server:{handlers:{
 // How many questions the asker has left today. Also starts a guest's anonymous session.
 GET:async({request})=>{
  const {whoAsks,questionsLeft}=await import('@/lib/arti-access.server');
  // Guests cannot ask, so nothing is counted or stored for them.
  try{const a=await whoAsks(request);if(a.kind==='guest')return reply(200,{guest:true});return reply(200,{...await questionsLeft(a),guest:false})}
  catch{return reply(503,{error:OFF})}
 },
 POST:async({request})=>{
  const {whoAsks,questionsLeft,reserve,giveBack,fromThisSite}=await import('@/lib/arti-access.server');
  // Another website must not be able to spend someone's questions through their browser, so only this site's own pages may ask.
  if(!fromThisSite(request))return reply(403,{error:'Ask Arti from this site.',code:'origin'});
  const parsed=body.safeParse(await request.json().catch(()=>null));
  if(!parsed.success)return reply(400,{error:'Invalid question',code:'invalid'});
  const {mode,at}=parsed.data,turns=parsed.data.messages.map(({role,content})=>({role,content}));
  if(turns.some(t=>t.role==='user'&&t.content.length>ARTI_LIMITS.questionChars))return reply(400,{error:`Keep your question under ${ARTI_LIMITS.questionChars} characters.`,code:'long'});
  // The Claude key and the seal key are read here, on the server, and never returned.
  const secret=process.env['ARTI_SEAL_KEY']??'',apiKey=process.env['ARTI_AI']??'';
  if(!secret||!apiKey){console.error('Arti key missing');return reply(503,{error:OFF})}
  let a;try{a=await whoAsks(request)}catch{console.error('Arti asker unknown');return reply(503,{error:OFF})}
  // Arti is paid for by the owner, so only a signed-in account or a participant who joined by invite link may ask. Nothing is sent to Claude for anyone else.
  if(a.kind==='guest')return reply(401,{error:ARTI_TEXT.signin,code:'signin'});
  const cookies=a.cookies;
  // The page may only write the asker's turns. Every earlier Arti turn must carry the seal this server gave it, so nobody can put words in Arti's mouth.
  const before=await checkedSeal(secret,a.sealId,mode,parsed.data.messages);
  if(before===null)return reply(409,{error:'This conversation could not be checked. Start over to keep going.',code:'restart'},cookies);
  // If the counter cannot be read, the question is refused.
  let state,quota;try{state=await reserve(a);quota=await questionsLeft(a)}catch{console.error('Arti counter unavailable');if(state==='ok')await giveBack(a);return reply(503,{error:OFF},cookies)}
  if(state!=='ok')return reply(429,{error:'limit',code:state,...quota,left:0,limit:state==='shared'?ARTI_LIMITS.inviteLinkTotal:ARTI_LIMITS.memberPerPerson,scope:state==='shared'?'shared':'personal'},cookies);
  const quotaHeaders={'X-Arti-Left':String(quota.left),'X-Arti-Limit':String(quota.limit),'X-Arti-Scope':quota.scope};
  const asked=turns[turns.length-1]?.content??'';
  try{
   const {readAtlas}=await import('@/lib/atlas.server');
   const {raw,groups,organizerOf,invitedTo}=await readAtlas(a.viewer);
   const view=buildView(raw,groups,a.viewer,organizerOf,a.joined??invitedTo);
   const hidden=hiddenReply(view,at,asked);
   if(hidden){const h=new Headers({'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store',...quotaHeaders});for(const c of cookies)h.append('Set-Cookie',c);return new Response(hidden+SEAL_MARK+await sealReply(secret,a.sealId,mode,before,asked,hidden),{headers:h})}
   const client=new Anthropic({apiKey,timeout:60_000,maxRetries:1});
   const stream=client.messages.stream({model:'claude-sonnet-5-6',max_tokens:ARTI_LIMITS.answerTokens+ARTI_LIMITS.thinkingTokens,thinking:{type:'adaptive'},output_config:{effort:ARTI_LIMITS.effort},system:`${mode==='ask'?artiAskProtocol:artiProtocol}${DEPTH}${LENGTH}`,messages:withDetails(artiFacts(view,at),turns)});
   const encoder=new TextEncoder(),who=a;
   const out=new ReadableStream<Uint8Array>({async start(controller){let text='';try{for await(const event of stream){if(event.type==='content_block_delta'&&event.delta.type==='text_delta'){const f=fitAnswer(text,event.delta.text.replaceAll(SEAL_MARK,''));text+=f.add;controller.enqueue(encoder.encode(f.add));if(f.cut){text+=CUT;controller.enqueue(encoder.encode(CUT));stream.abort();break}}
     // An answer that ran into the length limit says so, instead of stopping mid-sentence without a word.
     else if(event.type==='message_delta'&&event.delta.stop_reason==='max_tokens'&&text.trim()){text+=CUT;controller.enqueue(encoder.encode(CUT))}}
    // Only a complete answer is sealed and counted.
    if(text.trim())controller.enqueue(encoder.encode(SEAL_MARK+await sealReply(secret,who.sealId,mode,before,asked,text)));else await giveBack(who);controller.close()}
    catch(error){console.error('Arti stream failed',error instanceof Anthropic.APIError?`${error.status} ${error.name}`:'stream');await giveBack(who);controller.error(new Error('Arti could not finish the answer'))}}});
   const h=new Headers({'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store',...quotaHeaders});for(const c of cookies)h.append('Set-Cookie',c);
   return new Response(out,{headers:h});
  }catch(error){console.error('Arti unavailable',error instanceof Anthropic.APIError?`${error.status} ${error.name}`:'request');await giveBack(a);return reply(503,{error:OFF},cookies)}
 }}}});
