import {useEffect,useState} from 'react';
import {createPortal,flushSync} from 'react-dom';
import {LovableMark} from '@lovable.dev/cloud-auth-js/react';
import {supabase} from '@/integrations/supabase/client';
import {lovable} from '@/integrations/lovable';

const RETURN_KEY='atlas-return';
const GoogleLogo=()=>(<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>);

// Sits in the atlas header. Viewing stays open to everyone; signing in is only needed to contribute.
export function AccountBar(){
 const [slot,setSlot]=useState<HTMLElement|null>(null);
 const [who,setWho]=useState<string|null|undefined>(undefined);
 const [open,setOpen]=useState(false);
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState('');
 useEffect(()=>{
  setSlot(document.getElementById('acct'));
  const read=()=>{void supabase.auth.getSession().then(({data})=>{
   const user=data.session?.user;
   if(!user){setWho(null);return}
   const name:unknown=user.user_metadata['full_name']??user.user_metadata['name'];
   setWho((typeof name==='string'&&name)||user.email||'Contributor');setOpen(false);setBusy(false);
   // After a full-page sign-in, go back to the atlas page the person was on.
   const back=sessionStorage.getItem(RETURN_KEY);sessionStorage.removeItem(RETURN_KEY);
   if(back&&back.startsWith('/')&&!back.startsWith('//')&&back!==location.pathname+location.hash)location.replace(back);
  })};
  read();window.addEventListener('atlas-auth',read);
  return()=>window.removeEventListener('atlas-auth',read);
 },[]);
 // "Join to save" on the page opens this panel. Preventing the event tells the engine that it did.
 useEffect(()=>{
  if(who!==null||!slot)return;
  const ask=(e:Event)=>{e.preventDefault();flushSync(()=>setOpen(true));document.querySelector<HTMLElement>('#acct-panel button')?.focus()};
  window.addEventListener('atlas-signin',ask);
  return()=>window.removeEventListener('atlas-signin',ask);
 },[who,slot]);
 const signIn=async(provider:'google'|'lovable')=>{
  setBusy(true);setError('');sessionStorage.setItem(RETURN_KEY,location.pathname+location.hash);
  const result=await lovable.auth.signInWithOAuth(provider,{redirect_uri:window.location.origin});
  if(result.error){sessionStorage.removeItem(RETURN_KEY);setError('Sign-in did not finish. Try again.');setBusy(false);return}
  if(result.redirected)return;
  setBusy(false);setOpen(false);
 };
 const signOut=async()=>{setBusy(true);await supabase.auth.signOut();setBusy(false)};
 if(!slot||who===undefined)return null;
 return createPortal(who?
  <div className="acct-in"><span className="acct-who" title={who}>Signed in as {who}</span><button type="button" className="b acct-b" disabled={busy} onClick={()=>void signOut()}>Sign out</button></div>:
  <div className="acct-in"><button type="button" className="b acct-b" aria-expanded={open} aria-controls="acct-panel" onClick={()=>setOpen(!open)}>Sign in</button>
   {open&&<div id="acct-panel" className="acct-panel" role="group" aria-label="Sign in to contribute">
    <p>Sign in to add entries. You can change or remove only the ones you add. If your organizer sent you an invite link, open that instead. It needs no account.</p>
    <button type="button" className="gbtn" disabled={busy} onClick={()=>void signIn('google')}><GoogleLogo/>Continue with Google</button>
    <button type="button" className="b" disabled={busy} onClick={()=>void signIn('lovable')}><LovableMark/>Continue with Lovable</button>
    {error&&<p role="alert">{error}</p>}
   </div>}
  </div>,slot);
}
