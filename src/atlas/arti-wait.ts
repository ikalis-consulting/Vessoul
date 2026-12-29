// What both Arti boxes show while an answer is on its way. Text only: no spinner, countdown or motion.
export const ARTI_WAIT={first:'Arti is thinking…',slow:'Still working. Your question is safe.',slowAfterMs:8000} as const;
export type Waiting={content:string;slow?:boolean};
export const waitText=(m:Waiting):string=>m.slow?ARTI_WAIT.slow:ARTI_WAIT.first;
export const waitHtml=(m:Waiting):string=>`<p class="awaitp">${waitText(m)}</p>`;
/** Switches to the second line if no words have arrived in time. Returns a function that stops the watch. */
export function watchWait(m:Waiting,onSlow:()=>void):()=>void{
 const t=setTimeout(()=>{if(!m.content){m.slow=true;onSlow()}},ARTI_WAIT.slowAfterMs);
 return()=>clearTimeout(t);
}
/** Tells screen readers once, and shows Send as unavailable while Arti works. The typed question is left alone. */
export function markWait(statusId:string,formId:string,text:string,busy:boolean):void{
 const s=document.getElementById(statusId);if(s)s.textContent=text;
 const b=document.querySelector(`#${formId} button[type=submit]`);
 if(b){if(busy)b.setAttribute('aria-disabled','true');else b.removeAttribute('aria-disabled')}
}
