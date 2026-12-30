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
