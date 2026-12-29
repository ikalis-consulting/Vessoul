import {supabase} from '@/integrations/supabase/client';
export type GuideTurn={role:'user'|'assistant';content:string};
export async function sampleGuide(conversation:{context:string;messages:GuideTurn[]},options:{onText:(chunk:{text:string})=>void}){
 const {data}=await supabase.auth.getSession();const token=data.session?.access_token;
 if(!token)throw new Error('Sign in to ask Arti.');
 const response=await fetch('/api/arti',{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${token}`},body:JSON.stringify(conversation)});
 if(response.status===401)throw new Error('Sign in to ask Arti.');
 if(!response.ok||!response.body)throw new Error('Arti unavailable');
 const reader=response.body.getReader();const decoder=new TextDecoder();let text='';
 for(;;){const {done,value}=await reader.read();if(done)break;text+=decoder.decode(value,{stream:true});options.onText({text})}text+=decoder.decode();return{text};
}
