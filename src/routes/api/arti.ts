import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { streamMessage, GatewayError } from '@lovable.dev/ai-gateway';
import { createClient } from '@supabase/supabase-js';
import { artiProtocol, artiAskProtocol } from '@/atlas/arti-protocol';
async function signedIn(request:Request):Promise<boolean>{
 const header=request.headers.get('authorization')??'';const token=header.startsWith('Bearer ')?header.slice(7):'';
 const url=process.env['SUPABASE_URL'],key=process.env['SUPABASE_PUBLISHABLE_KEY'];
 if(token.split('.').length!==3||!url||!key)return false;
 const client=createClient(url,key,{auth:{storage:undefined,persistSession:false,autoRefreshToken:false}});
 const {data,error}=await client.auth.getClaims(token);
 return !error&&!!data?.claims.sub;
}
// What the page sends is untrusted, so it travels as part of the group's first turn, never in the system rules.
type Turn={role:'user'|'assistant';content:string};
function withDetails(context:string,messages:Turn[]):Turn[]{
 const details=context.replace(/<\/?\s*decision_details[^>]*>/gi,'').trim()||'None recorded yet.';
 return messages.map((m,i)=>i?m:{role:m.role,content:`<decision_details>\n${details}\n</decision_details>\n\n${m.content}`});
}
export const Route=createFileRoute('/api/arti')({server:{handlers:{POST:async({request})=>{
 // Arti costs money per answer, so only signed-in contributors may ask.
 if(!(await signedIn(request)))return new Response('Sign in to ask Arti.',{status:401});
 const parsed=z.object({mode:z.enum(['guide','ask']).default('guide'),context:z.string().max(8000),messages:z.array(z.object({role:z.enum(['user','assistant']),content:z.string().min(1).max(6000)})).min(1).max(41)}).safeParse(await request.json().catch(()=>null));
 // A conversation is the group's turns and Arti's turns alternating, ending on the group's turn.
 if(!parsed.success||parsed.data.messages.some((m,i)=>m.role!==(i%2?'assistant':'user'))||parsed.data.messages.length%2===0)return new Response('Invalid question',{status:400});
 try{
  const result=await streamMessage({model:'anthropic/claude-sonnet-5-6',max_tokens:1000,system:parsed.data.mode==='ask'?artiAskProtocol:artiProtocol,messages:withDetails(parsed.data.context,parsed.data.messages)});
  const encoder=new TextEncoder();
  const body=new ReadableStream<Uint8Array>({async start(controller){try{for await(const event of result){if(event.type==='content_block_delta'&&event.delta.type==='text_delta')controller.enqueue(encoder.encode(event.delta.text))}controller.close()}catch(error){console.error('Arti stream failed',error instanceof GatewayError?error.code:'stream');controller.error(new Error('Arti could not finish the answer'))}}});
  return new Response(body,{headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'}});
 }catch(error){console.error('Arti unavailable',error instanceof GatewayError?error.code:'request');return new Response('Arti is unavailable. Try again later.',{status:503})}
}}}});
