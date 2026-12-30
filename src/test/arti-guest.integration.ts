// A private test process, not the dev server. No rankings, plans or answers are saved.
// Run manually with `bun src/test/arti-guest.integration.ts` in the sandbox. Not part of the unit suite; it touches test-only usage counters.
import {Route} from '../routes/api/arti';
import {newToken} from '../atlas/tokens';
import {supabaseAdmin} from '../integrations/supabase/client.server';
const handlers=Route.options.server!.handlers as {POST:(context:{request:Request})=>Promise<Response>;GET:(context:{request:Request})=>Promise<Response>};
// A visitor who has not signed in or joined gets no answer, and nothing is counted or sent to Claude for them.
{
 const used=async()=>{const {data,error}=await supabaseAdmin.from('arti_usage').select('hits');if(error)throw new Error('counter unreadable');return data.reduce((n,r)=>n+r.hits,0)};
 const before=await used();
 for(const [mode,at] of [['ask',{page:'results'}],['guide',{page:'room',q:'pa-2'}]] as const){
  const r=await handlers.POST({request:new Request('http://localhost:8080/api/arti',{method:'POST',headers:{'Content-Type':'application/json','Cookie':`arti-guest=${newToken()}`,'cf-connecting-ip':'192.0.2.222'},body:JSON.stringify({mode,at,messages:[{role:'user',content:'What does a Live-With answer mean?'}]})})} as never),out=await r.json();
  if(r.status!==401||out.code!=='signin'||r.headers.get('set-cookie'))throw new Error(`guest was not refused: ${r.status} ${out.code}`);
 }
 const g=await handlers.GET({request:new Request('http://localhost:8080/api/arti')} as never),status=await g.json();
 if(g.status!==200||status.guest!==true||'left' in status||g.headers.get('set-cookie'))throw new Error('guest status');
 if(await used()!==before)throw new Error('a refused question was counted');
 console.log('PASS: a visitor who is not signed in is refused on Results and in the room, nothing is counted, no cookie is set.');
}

// One invite link, one person. A made-up group with no answers; both rows are removed again at once.
{
 const {hashToken}=await import('../atlas/tokens');
 const link=await hashToken(newToken()),first=newToken(),group='room:test-'+newToken().slice(0,8);
 const ask=(headers:Record<string,string>)=>handlers.POST({request:new Request('http://localhost:8080/api/arti',{method:'POST',headers:{'Content-Type':'application/json',...headers},body:JSON.stringify({mode:'ask',at:{page:'results'},messages:[{role:'user',content:'What does a Live-With answer mean?'}]})})} as never);
 const {data:invite,error:made}=await supabaseAdmin.from('atlas_invites').insert({group_id:group,token_hash:link,created_by:'00000000-0000-0000-0000-000000000000'}).select('id').single();
 if(made||!invite)throw new Error('test invite not made');
 try{
  const one=await supabaseAdmin.rpc('atlas_join',{p_token_hash:link,p_name:'Test A',p_role:'',p_return_hash:await hashToken(first),p_visitor:null as never});
  if(one.error||!one.data)throw new Error('first join failed');
  const two=await supabaseAdmin.rpc('atlas_join',{p_token_hash:link,p_name:'Test B',p_role:'',p_return_hash:await hashToken(newToken()),p_visitor:null as never});
  if(!two.error||!/already been used/.test(two.error.message))throw new Error('a second person joined with the same link');
  console.log('PASS: a second person cannot join with an invite link that was already used.');
  // Someone who joined by link has no account, so Arti does not answer them.
  const r=await ask({'Cookie':`atlas-return=${first}`}),out=await r.json();
  if(r.status!==401||out.code!=='signin')throw new Error(`an invited person without an account was answered: ${r.status}`);
  console.log('PASS: an invited person without an account is asked to sign in, and nothing is sent to Claude.');
  const x=await ask({'Cookie':`atlas-return=${first}`,'sec-fetch-site':'cross-site','origin':'https://elsewhere.example'});
  if(x.status!==403)throw new Error(`another website was not refused: ${x.status}`);
  console.log('PASS: a request started by another website is refused.');
 }finally{
  await supabaseAdmin.from('atlas_participants').delete().eq('invite_id',invite.id);
  await supabaseAdmin.from('atlas_invites').delete().eq('id',invite.id);
 }
}

// Exercise the address and site caps with isolated test-only counter keys. No person is attached to them.
const test='test:'+newToken(),day='2099-01-01',keys=[test+':ip',test+':all',test+':member'];
try {
 for(const [key,max] of [[keys[0],40],[keys[1],200],[keys[2],30]] as const){
  for(let i=0;i<max;i++){const {data,error}=await supabaseAdmin.rpc('arti_reserve',{p_day:day,p_keys:[key!],p_max:[max]});if(error||data!==0)throw new Error(`counter ${max} stopped at ${i}`)}
  const {data}=await supabaseAdmin.rpc('arti_reserve',{p_day:day,p_keys:[key!],p_max:[max]});
  if(data!==1)throw new Error(`counter ${max} did not stop`);
  console.log(`PASS: counter refuses after ${max} answered questions.`);
 }
} finally {
 const {error}=await supabaseAdmin.from('arti_usage').delete().eq('day',day).in('key',keys);
 // Not thrown: an error here would hide the one that stopped the test.
 if(error){console.error('Could not remove test-only counters');process.exitCode=1}
 else console.log('Test-only counter rows removed.');
}
