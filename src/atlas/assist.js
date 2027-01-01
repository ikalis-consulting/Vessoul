// Ask Arti panel, Find common ground, Morphs. The fictional example is in demo.js. Mounted by engine.js, which passes in its helpers.
import {acceptCounts,acceptLine} from './accept';
import {createDemo} from './demo.js';
import {artiNote,artiMessage,artiStatus,ARTI_MAX} from './guide';
import {ARTI_TEXT} from './arti-limits';
const ARTI_TEXT_SIGNIN=ARTI_TEXT.signin;
import {ARTI_WAIT,waitHtml,watchWait,markWait} from './arti-wait';
export const KINDS={minimum:'Minimum change',integrated:'Integrated solution',creative:'Creative alternative'};
const LISTS=[['shared','Shared needs'],['conflicts','Conflicting priorities'],['unresolved','Unresolved concerns'],['missing','Missing information'],['misunderstandings','Possible misunderstandings'],['minority','Views held by one or two people']];
const PAGES={shelf:'Bookshelf',map:'Map',rank:'Rank',room:'Decision room',results:'Results',demo:'Fictional example'};
const PROMPTS={
 persp:['Show me another perspective','Show me this decision from the point of view of one role at the table, different from the one I would most likely take. Label it clearly as hypothetical.',true],
 over:['What are we overlooking?','What are we overlooking? Consider whose view is missing, what the leading option overlooks, which assumptions nobody has questioned, what people may share without having said it, and whether a further option could meet more of the stated needs. Start with the single most important point.'],
 explain:['Explain this result','Explain this result in plain words, using only the numbers the app worked out. Say what it shows and what it does not show.'],
 bkabout:['Explain this book','In plain words, what is this book about, who do its questions affect, and why might people disagree? Keep it short and do not favor any answer.'],
 bkstart:['Help me choose a question','Briefly say what each question in this book is about and who it affects, so I can choose one myself. Do not recommend one.'],
 bkpersp:['Show different perspectives','For this book, show briefly how two or three of the roles at the table might see its questions differently. These are hypothetical viewpoints, not what anyone said. Do not favor one.',true],
 bkover:['What are we overlooking?','Looking at this book’s questions and options, what might be overlooked? Consider whose view is missing and which assumptions nobody has questioned. Start with the single most important point.'],
 bktrade:['Explain the trade-offs','Explain the main trade-offs in this book’s questions, using only the helps and costs you were given. Give every option the same amount of attention and do not favor one.'],
 trade:['Explain the trade-offs','Explain the trade-offs between the options in this decision, using only the helps and costs you were given. Give every option the same amount of attention and do not favor one.'],
 rankhelp:['Help me rank these options','Help me think through ranking these options myself. Ask me one question at a time about what matters to me. Never suggest an order, never rank for me, and never say what the group would accept.'],
 endings:['Explore alternative endings','For each option, describe one plausible near-term and one plausible longer-term consequence. These are hypothetical, not predictions and not what participants said. Give every option the same length, say what is uncertain, and do not favor one.',true],
 bkword:['Help me word a question','Help me word a question for my community so it does not lean toward one answer, with three ways it could go. Ask me one thing at a time, starting with what the decision is.'],
 change:['What would need to change?','What would need to change for the people who cannot yet live with the leading option? Use only what they wrote. Where they have not said, tell me what to ask them.'],
};
const SIGN='Sign in at the top of the page to use this. It reads what the people taking part wrote.';
export function createAssist(d){
 const {esc,plural}=d,S=()=>{const s=d.S();s.cg??={};s.mo??={};s.ap??={open:false,chat:[],ans:''};s.apq??='';return s};
 const room=()=>{const s=S();if(s.v!='room')return null;const q=d.getQ(s.q);if(!q)return null;const o=d.opts(q),k=d.setKey(o),ex=s.ex==q.id,rs=d.rows(q,k),shown=ex||d.storage.round('room:'+q.id,k).shown;return{q,o,k,ex,rs,shown,key:q.id+k}};
 const tag=b=>b=='said'?'<span class="tag">Said by the group</span>':'<span class="tag rd">Arti’s reading</span>';
 const roles=r=>r?.length?` <span class="soft">(${esc(r.join(', '))})</span>`:'';
 const lists=(data,conf,act)=>`${data.objections?.length?`<h3>Open objections, from the record</h3><ul class="cgl">${data.objections.map(x=>`<li>${tag('said')}<span>${esc(x.text)}${roles(x.roles)}</span></li>`).join('')}</ul>`:''}${LISTS.map(([key,title])=>{const a=data[key]||data.lists?.[key]||[];return `<h3>${title}</h3>${a.length?`<ul class="cgl">${a.map((x,i)=>{const c=conf[key+i];return `<li>${tag(x.basis)}<span>${esc(x.text)}${roles(x.roles)}</span>${x.basis=='reading'?`<div class="row cgc" role="group" aria-label="Is Arti’s reading right?"><small>${c=='yes'?'Confirmed by someone here.':c=='no'?'Marked as not right. It should not be relied on.':'Not confirmed yet. Is this right?'}</small><button class="chip" data-a="${act}" data-v="${key+i}:yes" aria-pressed="${c=='yes'}">That’s right</button><button class="chip" data-a="${act}" data-v="${key+i}:no" aria-pressed="${c=='no'}">Not quite</button></div>`:''}</li>`}).join('')}</ul>`:'<p class="soft">Nothing found in what people wrote.</p>'}`}).join('')}`;
 const mfields=m=>`<dl><dt>Draws on</dt><dd>${m.fromNames?.length?esc(m.fromNames.join(' + ')):'A new idea, not built from the existing options'}</dd>${[['needs','Needs it tries to meet'],['objections','Objections that would remain'],['tradeoffs','Trade-offs, and who bears them'],['assumptions','To check before relying on it']].map(([k,t])=>`<dt>${t}</dt><dd>${m[k]?.length?`<ul>${m[k].map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'None named.'}</dd>`).join('')}</dl>`;
 const gate=(rs,what)=>!d.storage.account()?`<p class="note">${SIGN}</p>`:rs.length<2?`<p class="soft">${what} needs at least two rankings in this round.</p>`:'';

 const common=(q,k,rs)=>{const st=S().cg[q.id+k],g=gate(rs,'Finding common ground');
  return `<section class="box" id="common" aria-busy="${st?.st=='load'}"><h2>Find common ground</h2><p style="margin:8px 0 14px">Arti reads the reasons and live-with notes people wrote for this round and sorts them into what is shared, what conflicts and what is still open. It gives no scores. Anything Arti infers is marked “Arti’s reading” until someone here confirms it.</p>${g||`${st?.st=='load'?'<p role="status">Arti is reading what people wrote…</p>':`<button class="b${st?'':' p'}" data-a="cg">${st?'Look again':'Find common ground'}</button>`}${st?.st=='err'?`<p role="alert" style="margin-top:12px">${esc(st.msg)}</p>`:''}${st?.st=='ok'?`<p class="soft" style="margin:14px 0 0;font-size:15px">Written by Arti from ${plural(st.data.people,'ranking')} in this round. It can be wrong. If answers change, look again. Confirmations stay on this device only.</p><div class="cg">${lists(st.data,st.conf,'cgc')}</div>`:''}`}</section>`};

 const morphs=(q,k,rs,o)=>{const st=S().mo[q.id+k],g=gate(rs,'Drafting Morphs'),full=o.length>5;
  return `<section class="box" id="morphs" aria-busy="${st?.st=='load'}"><h2>Create a Morph</h2><p style="margin:8px 0 14px">A Morph is a new option drafted from the needs people stated. Arti drafts three, in no particular order. They are starting points, not recommendations. Edit one, add it, and everyone ranks again. Earlier answers are not carried over.</p>${g||`${st?.st=='load'?'<p role="status">Arti is drafting three Morphs…</p>':`<button class="b${st?'':' p'}" data-a="mo">${st?'Draft three again':'Create a Morph'}</button>`}${st?.st=='err'?`<p role="alert" style="margin-top:12px">${esc(st.msg)}</p>`:''}${st?.st=='ok'?`${full?'<p class="note" style="margin-top:14px">Six options is the limit for one question, so a Morph cannot be added to this one.</p>':''}<div class="mgrid">${st.order.map(i=>{const m=st.list[i];return `<article class="mcard" aria-labelledby="mk${i}"><p class="mkind" id="mk${i}">${KINDS[m.kind]} <span class="tag rd">Draft by Arti</span></p><div><label for="ml${i}">Title</label><input id="ml${i}" data-m="${i}:l" maxlength="80" value="${esc(m.l)}"></div><div><label for="md${i}">Proposal, as the group will read it</label><textarea id="md${i}" data-m="${i}:d" maxlength="700" rows="6">${esc(m.d)}</textarea></div>${mfields(m)}<button class="b" data-a="moadd" data-v="${i}" ${full?'disabled':''}>Add it and rank again</button></article>`}).join('')}</div>`:''}`}</section>`};

 const busy={};
 const run=async kind=>{const r=room();if(!r||r.ex)return;if(!d.storage.account())return d.say(SIGN);if(busy[kind])return;const s=S(),slot=kind=='common'?s.cg:s.mo,id=kind=='common'?'common':'morphs';
  busy[kind]=true;slot[r.key]={st:'load'};d.render(id);
  try{const out=await d.insight({kind,question:{id:r.q.id,q:r.q.q,place:r.q.place||'',fact:r.q.fig?`${r.q.fig} ${r.q.fact}`.slice(0,600):''},options:r.o.map(x=>({id:x.id,l:x.l,h:x.h||'',c:x.c||'',d:x.d||''})),set:r.k});
   if(kind=='common')slot[r.key]={st:'ok',data:out,conf:{}};
   else{const by=Object.fromEntries(r.o.map(x=>[x.id,x.l]));const list=out.morphs.map(m=>({...m,l:m.title.slice(0,80),d:m.description.slice(0,700),fromNames:m.from.map(x=>by[x]).filter(Boolean)}));slot[r.key]={st:'ok',list,order:list.map((_,i)=>[Math.random(),i]).sort((a,b)=>a[0]-b[0]).map(x=>x[1])}}
   d.say(kind=='common'?'Arti has sorted what people wrote.':'Arti has drafted three Morphs.')}
  catch(e){slot[r.key]={st:'err',msg:/sign in/i.test(e?.message||'')?SIGN:/^(This needs|The options changed|Could not read|You’ve used today|Arti has reached)/.test(e?.message||'')?e.message:'Arti couldn’t do that just now. Nothing was changed. Try again.'}}
  finally{busy[kind]=false;d.soon()}};

 /* ---------- Ask Arti panel ---------- */
 const el=()=>document.getElementById('artip');
 // Where the reader is. The server builds Arti's facts from this pointer; no page text is sent as fact.
 const place=()=>{const s=S(),r=room(),o={page:PAGES[s.v]?s.v:'shelf'};if(s.b)o.book=s.b;if(r)o.q=r.q.id;if(s.rb)o.board=s.rb;if(r?.ex||(s.v=='rank'&&s.exr))o.example=true;return o};
 const chips=()=>{const r=room(),s=S();if(s.v=='shelf')return `<p class="soft" style="font-size:15px">About the open book.</p><div class="row" role="group" aria-label="Things to ask Arti">${(s.b=='U'?['bkword']:['bkabout','bkpersp','bkover','bktrade','bkstart']).map(k=>`<button class="chip" data-a="apq" data-v="${k}">${PROMPTS[k][0]}</button>`).join('')}</div>`;if(!r)return `<p class="soft">${s.v=='demo'?'You are reading the fictional example.':'Open a decision in the Decision room and Arti can explain its result, show another point of view, find common ground and draft Morphs.'}</p>${s.v=='room'||s.v=='demo'?'':'<button class="chip" data-a="go" data-v="room">Open the decision room</button>'}`;
  const res=r.shown&&r.rs.length,grp=res&&!r.ex&&r.rs.length>1;
  return `<p class="soft" style="font-size:15px">About: ${esc(r.q.q)}</p><div class="row" role="group" aria-label="Things to ask Arti">${['persp','over','trade','rankhelp','endings',...(res?['explain','change']:[])].map(k=>`<button class="chip" data-a="apq" data-v="${k}">${PROMPTS[k][0]}</button>`).join('')}${grp?'<button class="chip" data-a="apgo" data-v="common">Find common ground</button><button class="chip" data-a="apgo" data-v="morphs">Create a Morph</button>':''}</div>${res?'':'<p class="soft" style="font-size:14px">More appears here once the group result is shown.</p>'}`};
 const log=()=>S().ap.chat.map(m=>`<div class="amsg ${m.role=='user'?'grp':m.content?'gd':'gd wait'}"><b>${m.role=='user'?'You':'Arti · AI'}</b>${m.hyp?'<span class="tag rd">Hypothetical. Not a prediction, and not what participants said.</span>':''}${m.role=='user'?`<p>${esc(m.show||m.content)}</p>`:m.content?d.artiFmt(m.content):waitHtml(m)}</div>`).join('');
 const panel=()=>{const e=el();if(!e)return;const s=S(),p=s.ap;
  e.innerHTML=`<button class="b p apbtn" id="apbtn" data-a="ap" aria-expanded="${p.open}" aria-controls="appanel">${p.open?'Close Arti':'Ask Arti'}</button>${p.open?`<div id="appanel" class="appanel" role="region" aria-label="Ask Arti"><div class="row aphead"><h2>Ask Arti</h2><button class="b" data-a="ap" aria-label="Close Ask Arti">Close</button></div><p style="font-size:15px">A neutral guide. It never votes or picks a winner, and it can be wrong. This stand-in answers with Claude.</p><div id="apctx">${chips()}</div><div id="aplog" class="alog" role="log" aria-label="Conversation with Arti">${log()}</div><form id="apf" class="row" style="flex-wrap:nowrap"><input id="apq" data-s="apq" aria-label="Your question for Arti" placeholder="Ask about this page or a word used here" maxlength="${ARTI_MAX}" autocomplete="off" value="${esc(s.apq)}"><button class="b p" type="submit"${asking?' aria-disabled="true"':''}>Send</button></form>${artiNote(d.storage.signedIn())}<p class="ans" id="apans" aria-live="polite">${esc(p.ans)}</p><p class="sronly" role="status" id="apwait"></p><div class="row">${p.chat.length?'<button class="b" data-a="apreset">Start over</button>':''}${s.v=='demo'?'':'<button class="b" data-a="go" data-v="demo">See a fictional example</button>'}</div></div>`:''}`};
 // Called after every page draw: refresh what depends on the page, without touching a box someone is typing in.
 const sync=()=>{const e=el();if(!e)return;if(!e.firstChild||!S().ap.open||!e.contains(document.activeElement)||document.activeElement.id!='apq')return panel();const c=document.getElementById('apctx');if(c)c.innerHTML=chips();const n=e.querySelector('.artinote');if(n)n.outerHTML=artiNote(d.storage.signedIn())};
 let asking=false;
 const ask=async(t,show,hyp)=>{t=(t||'').trim().slice(0,ARTI_MAX);if(!t||!d.sample)return;const s=S(),p=s.ap,set=x=>{p.ans=x;const e=document.getElementById('apans');if(e)e.textContent=x},paint=()=>{const e=document.getElementById('aplog');if(e){e.innerHTML=log();e.scrollTop=e.scrollHeight}};
  if(asking)return;/* Until the page has heard who is here, the server decides: it refuses a visitor before anything is counted. */if(d.storage.loaded?.()!==false&&!d.storage.signedIn())return set(ARTI_TEXT_SIGNIN);if(p.chat.length>=24)return set('This conversation is long. Start over to keep going.');
  asking=true;const turn={role:'user',content:t,...(show?{show}:{})},a={role:'assistant',content:'',...(hyp?{hyp:true}:{})},messages=[...p.chat.map(m=>({role:m.role,content:m.content,...(m.seal?{seal:m.seal}:{})})),{role:'user',content:t}];p.chat.push(turn,a);p.ans='';panel();document.getElementById('aplog')?.setAttribute('aria-busy','true');document.getElementById('apq')?.focus();paint();markWait('apwait','apf',ARTI_WAIT.first,true);const stop=watchWait(a,()=>{paint();markWait('apwait','apf',ARTI_WAIT.slow,true)});
  try{const r=await d.sample({mode:'ask',at:place(),messages},{onText:x=>{a.content=x.text;paint()}});a.content=r.text;a.seal=r.seal;if(!r.text.trim())throw new Error('empty');paint()}
  catch(e){const i=p.chat.indexOf(turn);if(i>=0)p.chat.splice(i,2);panel();set(show?artiMessage(e).replace(' Your question is still in the box, so you can send it again.',' Nothing was lost, so you can ask again.'):artiMessage(e))}
  finally{stop();asking=false;document.getElementById('aplog')?.setAttribute('aria-busy','false');markWait('apwait','apf','',false)}};

 const example=createDemo({d,S,lists,mfields,KINDS});

 const actions={
  cg:()=>run('common'),mo:()=>run('morph'),
  cgc(v){const r=room(),st=r&&S().cg[r.key];if(!st?.conf)return;const [k,a]=v.split(':');st.conf[k]=st.conf[k]==a?'':a;d.render()},
  moadd(v){const r=room(),st=r&&S().mo[r.key],m=st?.list?.[+v];if(!m)return;const l=m.l.trim(),t=m.d.trim();if(!l||!t)return d.say('Give the Morph a title and a proposal first.');if(r.o.length>5)return d.say('Six options is the limit for one question.');if(!d.signed())return;
   if(!d.put('options',d.uid('x'),{q:r.q.id,l,d:t,from:m.from.slice(0,8),origin:'arti',kind:m.kind,draft:{l:m.title.slice(0,80),d:m.description.slice(0,700)},at:Date.now()}))return;
   d.fresh();d.say('Morph added. Everyone ranks again; earlier answers are not carried over.');d.render('rank')},
  ap(){const s=S();s.ap.open=!s.ap.open;panel();if(s.ap.open)artiStatus();(s.ap.open?document.getElementById('apq'):[...document.querySelectorAll('#apbtn,.artim')].find(b=>b.getClientRects().length)||document.getElementById('apbtn'))?.focus()},
  apbook(v){const s=S();if(!s.ap.open){s.ap.open=true;panel();artiStatus()}document.getElementById('apq')?.focus();let p=PROMPTS[v];if(v.startsWith('intro:')){const q=d.getQ(v.slice(6));if(q)p=['Introduce: '+q.t,`Introduce this challenge in three or four plain sentences, using only the details you were given: “${q.q}” Say who it affects and why people may disagree. Do not favor any option.`]}if(p)ask(p[1],p[0],p[2])},
  apq(v){const p=PROMPTS[v];if(p)ask(p[1],p[0],p[2])},
  apgo(v){const s=S(),r=room();s.ap.open=false;panel();d.render(v);document.querySelector(`#${v} [data-a]`)?.focus();if(r&&!(v=='common'?s.cg:s.mo)[r.key])actions[v=='common'?'cg':'mo']()},
  apreset(){if(asking)return;const s=S();s.ap.chat=[];s.ap.ans='';s.apq='';panel();document.getElementById('apq')?.focus()},
  ...example.actions,
 };
 const input=t=>{const s=S(),ds=t.dataset;if(ds.m){const r=room(),[i,f]=ds.m.split(':'),m=r&&s.mo[r.key]?.list?.[+i];if(m)m[f]=t.value;return true}return example.input(t)};
 const key=e=>{if(e.key=='Escape'&&S().ap.open&&el()?.contains(e.target)){e.preventDefault();actions.ap()}};
 return{common,morphs,demo:example.view,panel,sync,ask:t=>ask(t),actions,input,key};
}
