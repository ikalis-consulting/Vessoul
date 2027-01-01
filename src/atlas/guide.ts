import {supabase} from '@/integrations/supabase/client';
import {ARTI_LIMITS,ARTI_TEXT} from './arti-limits';
import { quotaLine } from './arti-quota';
export type GuideTurn={role:'user'|'assistant';content:string;seal?:string};
export type ArtiPlace={page:string;book?:string;q?:string;board?:string;example?:boolean};
// The server ends each complete answer with this mark and a seal; the seal goes back with that answer on the next question.
const MARK='\u001e';
/** For the tools that still need an account: common ground, Morphs and county drafts. */
export async function bearer(){const {data}=await supabase.auth.getSession();const token=data.session?.access_token;if(!token)throw new Error('Sign in to use this.');return token}
const auth=async():Promise<Record<string,string>>=>{try{return{Authorization:`Bearer ${await bearer()}`}}catch{return{}}};
export class ArtiError extends Error{constructor(public code:string){super(code)}}

/* Questions left today, as the server last reported it. */
export const artiQuota:{left:number|null;limit:number|null;scope:'personal'|'shared'}={left:null,limit:null,scope:'personal'};
const leftLine=()=>artiQuota.left===null||artiQuota.limit===null?'':quotaLine({left:artiQuota.left,limit:artiQuota.limit,scope:artiQuota.scope});
const updateQuota=(b:{left?:unknown;limit?:unknown;scope?:unknown})=>{if(typeof b.left==='number'&&typeof b.limit==='number'&&(b.scope==='personal'||b.scope==='shared')){artiQuota.left=b.left;artiQuota.limit=b.limit;artiQuota.scope=b.scope;paint()}};
const paint=()=>{if(typeof document!=='undefined')document.querySelectorAll('[data-artileft]').forEach(e=>{e.textContent=leftLine()})};
/** The note beside the question box. People who have not signed in or joined are told how to, since only they cannot ask. */
export const artiNote=(canAsk=true)=>canAsk?`<p class="soft artinote">${ARTI_TEXT.near} <span data-artileft>${leftLine()}</span></p>`:`<p class="soft artinote">${ARTI_TEXT.signin}</p>`;
export const ARTI_MAX=ARTI_LIMITS.questionChars;
// A count read before a question was answered must not replace the newer count that came with the answer.
let answered=0;
export async function artiStatus(){
 const seen=answered;
 try{const r=await fetch('/api/arti',{headers:await auth()});if(!r.ok)return;const b=await r.json() as {left?:unknown;limit?:unknown;scope?:unknown};if(seen===answered)updateQuota(b)}catch{/* the hint is optional */}
}
/** What to tell the asker when a question fails. Their typed question always stays in the box. */
export function artiMessage(error:unknown):string{
 const code=error instanceof ArtiError?error.code:'';
 return code==='personal'?ARTI_TEXT.personal:code==='busy'?ARTI_TEXT.busy:code==='member'?ARTI_TEXT.member:code==='shared'?ARTI_TEXT.shared
  :code==='signin'?ARTI_TEXT.signin
  :code==='restart'?'This conversation can’t be continued. Start over to keep going.'
  :code==='long'?`Keep your question under ${ARTI_MAX} characters.`
  :code==='human'?'We couldn’t confirm you’re not a bot. Please try again.'
  :'Arti couldn’t answer that. Your question is still in the box, so you can send it again.';
}

// Bot protection: Cloudflare Turnstile, which shows nothing unless the visit looks suspicious.
type Turnstile={render:(el:HTMLElement,o:Record<string,unknown>)=>string;remove:(id:string)=>void};
let loading:Promise<Turnstile>|null=null;
function turnstile():Promise<Turnstile>{
 if(loading)return loading;
 const script=document.createElement('script');
 const pending=new Promise<Turnstile>((resolve,reject)=>{
  const fail=()=>{clearTimeout(timer);reject(new ArtiError('human'))};
  const timer=setTimeout(fail,30_000);
  script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
  script.async=true;
  script.onload=()=>{
   const api=(window as unknown as {turnstile?:Turnstile}).turnstile;
   if(typeof api?.render!=='function')return fail();
   clearTimeout(timer);
   resolve(api);
  };
  script.onerror=fail;
  document.head.appendChild(script);
 });
 loading=pending.catch(error=>{
  script.remove();
  loading=null;
  throw error;
 });
 return loading;
}
async function humanToken(siteKey:string):Promise<string>{
 const t=await turnstile(),box=document.createElement('div');box.className='artihuman';document.body.appendChild(box);
 return new Promise<string>((ok,no)=>{let id='';const end=()=>{clearTimeout(timer);try{t.remove(id)}catch{/* already gone */}box.remove()};const timer=setTimeout(()=>{end();no(new ArtiError('human'))},90_000);
  id=t.render(box,{sitekey:siteKey,action:'arti',appearance:'interaction-only',callback:(token:string)=>{end();ok(token)},'error-callback':()=>{end();no(new ArtiError('human'))}})});
}

export async function sampleGuide(conversation:{mode?:'guide'|'ask';at:ArtiPlace;messages:GuideTurn[]},options:{onText:(chunk:{text:string})=>void}){
 const send=async(human?:string)=>fetch('/api/arti',{method:'POST',headers:{'Content-Type':'application/json',...await auth()},body:JSON.stringify(human?{...conversation,human}:conversation)});
 let response=await send();
 if(response.status===403){const b=await response.json().catch(()=>null) as {siteKey?:unknown}|null;if(typeof b?.siteKey!=='string')throw new ArtiError('human');response=await send(await humanToken(b.siteKey))}
 if(!response.ok){const b=await response.json().catch(()=>null) as {code?:unknown;left?:unknown;limit?:unknown;scope?:unknown}|null;if(b&&typeof b.left==='number'){answered++;updateQuota(b)}throw new ArtiError(typeof b?.code==='string'?b.code:'off')}
 if(!response.body)throw new ArtiError('off');
 const quota={left:Number(response.headers.get('X-Arti-Left')),limit:Number(response.headers.get('X-Arti-Limit')),scope:response.headers.get('X-Arti-Scope')};
 const reader=response.body.getReader();const decoder=new TextDecoder();let text='';
 let visibleLength=0;
 for(;;){
  const {done,value}=await reader.read();
  if(done)break;
  text+=decoder.decode(value,{stream:true});
  const boundary=text.indexOf(MARK,visibleLength);
  const end=boundary===-1?text.length:boundary;
  if(end>visibleLength){
   visibleLength=end;
   options.onText({text:text.slice(0,end)});
  }
 }
 text+=decoder.decode();
 const [answer='',seal='']=text.split(MARK);if(!seal){void artiStatus();throw new ArtiError('off')}
 if(Number.isFinite(quota.left)&&Number.isFinite(quota.limit)){answered++;updateQuota(quota)}
 return{text:answer,seal};
}
// Common ground and Morph drafts: the server reads the stored answers itself; the page sends only which decision and options.
export async function artiInsight(request:unknown):Promise<unknown>{
 const token=await bearer();
 const response=await fetch('/api/arti-insight',{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${token}`},body:JSON.stringify(request)});
 if(response.status===401)throw new Error('Sign in to use this.');
 const body:unknown=await response.json().catch(()=>null);
 if(!response.ok){const message=body&&typeof body==='object'&&'error' in body&&typeof body.error==='string'?body.error:'Arti unavailable';throw new Error(message)}
 return body;
}
