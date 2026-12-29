import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { streamMessage, GatewayError } from '@lovable.dev/ai-gateway';
import { createClient } from '@supabase/supabase-js';
import { artiProtocol, artiAskProtocol } from '@/atlas/arti-protocol';
import { checkedSeal, sealReply, SEAL_MARK } from '@/lib/arti-seal.server';
async function signedIn(request:Request):Promise<string|null>{
 const header=request.headers.get('authorization')??'';const token=header.startsWith('Bearer ')?header.slice(7):'';
 const url=process.env['SUPABASE_URL'],key=process.env['SUPABASE_PUBLISHABLE_KEY'];
 if(token.split('.').length!==3||!url||!key)return null;
 const client=createClient(url,key,{auth:{storage:undefined,persistSession:false,autoRefreshToken:false}});
 const {data,error}=await client.auth.getClaims(token);
 return error?null:data?.claims.sub||null;
}
// What the page sends is untrusted, so it travels as part of the group's first turn, never in the system rules.
type Turn={role:'user'|'assistant';content:string};
function withDetails(context:string,messages:Turn[]):Turn[]{
 const details=context.replace(/<\/?\s*decision_details[^>]*>/gi,'').trim()||'None recorded yet.';
 return messages.map((m,i)=>i?m:{role:m.role,content:`<decision_details>\n${details}\n</decision_details>\n\n${m.content}`});
}
export const Route=createFileRoute('/api/arti')({staticData:{sitemap:false},server:{handlers:{POST:async({request})=>{
 // Arti costs money per answer, so only signed-in contributors may ask.
 const who=await signedIn(request);if(!who)return new Response('Sign in to ask Arti.',{status:401});
 const parsed=z.object({mode:z.enum(['guide','ask']).default('guide'),context:z.string().max(8000),messages:z.array(z.object({role:z.enum(['user','assistant']),content:z.string().min(1).max(6000),seal:z.string().regex(/^[0-9a-f]{64}$/).optional()})).min(1).max(41)}).safeParse(await request.json().catch(()=>null));
 if(!parsed.success)return new Response('Invalid question',{status:400});
 // The page may only write the group's turns. Every earlier Arti turn must carry the seal this server gave it, so nobody can put words in Arti's mouth.
 const secret=process.env['ARTI_SEAL_KEY']??'';
 if(!secret){console.error('Arti seal key missing');return new Response('Arti is unavailable. Try again later.',{status:503})}
 const {mode}=parsed.data,turns=parsed.data.messages.map(({role,content})=>({role,content})),before=await checkedSeal(secret,who,mode,parsed.data.messages);
 if(before===null)return new Response('This conversation could not be checked. Start over to keep going.',{status:409});
 const asked=turns[turns.length-1]?.content??'';
 try{
  const result=await streamMessage({model:'anthropic/claude-sonnet-5-6',max_tokens:1000,system:mode==='ask'?artiAskProtocol:artiProtocol,messages:withDetails(parsed.data.context,turns)});
  const encoder=new TextEncoder();
  const body=new ReadableStream<Uint8Array>({async start(controller){try{let reply='';for await(const event of result){if(event.type==='content_block_delta'&&event.delta.type==='text_delta'){const text=event.delta.text.replaceAll(SEAL_MARK,'');reply+=text;controller.enqueue(encoder.encode(text))}}
   // The seal follows a complete answer only; the page keeps it and sends it back with that answer.
   if(reply.trim())controller.enqueue(encoder.encode(SEAL_MARK+await sealReply(secret,who,mode,before,asked,reply)));controller.close()}catch(error){console.error('Arti stream failed',error instanceof GatewayError?error.code:'stream');controller.error(new Error('Arti could not finish the answer'))}}});
  return new Response(body,{headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'}});
 }catch(error){console.error('Arti unavailable',error instanceof GatewayError?error.code:'request');return new Response('Arti is unavailable. Try again later.',{status:503})}
}}}});
