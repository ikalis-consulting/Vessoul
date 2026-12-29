import {supabase} from '@/integrations/supabase/client';
export type GuideTurn={role:'user'|'assistant';content:string;seal?:string};
// The server ends each complete answer with this mark and a seal; the seal goes back with that answer on the next question.
const MARK='\u001e';
export async function bearer(){const {data}=await supabase.auth.getSession();const token=data.session?.access_token;if(!token)throw new Error('Sign in to ask Arti.');return token}
export async function sampleGuide(conversation:{mode?:'guide'|'ask';context:string;messages:GuideTurn[]},options:{onText:(chunk:{text:string})=>void}){
 const token=await bearer();
 const response=await fetch('/api/arti',{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${token}`},body:JSON.stringify(conversation)});
 if(response.status===401)throw new Error('Sign in to ask Arti.');
 if(response.status===409)throw new Error('Start over');
 if(!response.ok||!response.body)throw new Error('Arti unavailable');
 const reader=response.body.getReader();const decoder=new TextDecoder();let text='';
 for(;;){const {done,value}=await reader.read();if(done)break;text+=decoder.decode(value,{stream:true});options.onText({text:text.split(MARK)[0]??''})}text+=decoder.decode();
 const [answer='',seal='']=text.split(MARK);if(!seal)throw new Error('Arti unavailable');return{text:answer,seal};
}
// Common ground and Morph drafts: the server reads the stored answers itself; the page sends only which decision and options.
export async function artiInsight(request:unknown):Promise<unknown>{
 const token=await bearer();
 const response=await fetch('/api/arti-insight',{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${token}`},body:JSON.stringify(request)});
 if(response.status===401)throw new Error('Sign in to ask Arti.');
 const body:unknown=await response.json().catch(()=>null);
 if(!response.ok){const message=body&&typeof body==='object'&&'error' in body&&typeof body.error==='string'?body.error:'Arti unavailable';throw new Error(message)}
 return body;
}
