// Arti's earlier replies come back from the page, so each one carries a seal only the server can make.
// A seal covers who asked, which Arti, every turn before it and the reply itself: an invented, edited,
// reordered or borrowed reply fails the check and the request is refused.
export type SentTurn={role:'user'|'assistant';content:string;seal?:string|undefined};
export const SEAL_MARK='\u001e';
const part=(s:string)=>`${s.length}:${s}`;
const hex=(b:ArrayBuffer)=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
async function mac(secret:string,text:string):Promise<string>{
 const e=new TextEncoder(),key=await crypto.subtle.importKey('raw',e.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);
 return hex(await crypto.subtle.sign('HMAC',key,e.encode(text)));
}
export function sealReply(secret:string,who:string,mode:string,before:string,asked:string,reply:string):Promise<string>{
 return mac(secret,[who,mode,before,asked,reply].map(part).join(''));
}
/** The seal of the last reply when every earlier reply is Arti's own, or null when any is not. '' for a first question. */
export async function checkedSeal(secret:string,who:string,mode:string,turns:SentTurn[]):Promise<string|null>{
 if(!secret||turns.length%2===0)return null;
 let before='';
 for(let i=0;i<turns.length-1;i+=2){
  const asked=turns[i],reply=turns[i+1];
  if(asked?.role!=='user'||reply?.role!=='assistant'||!reply.seal)return null;
  const want=await sealReply(secret,who,mode,before,asked.content,reply.content);
  if(want!==reply.seal)return null;
  before=want;
 }
 return turns[turns.length-1]?.role==='user'?before:null;
}
