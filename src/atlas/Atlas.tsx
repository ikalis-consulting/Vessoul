import {useNavigate,useLocation} from '@tanstack/react-router';
import {useEffect,useRef,useState} from 'react';
import shell from './shell.html?raw';
import {firstView} from './first-view.js';
import {atlasStorage} from './storage';
import {sampleGuide,artiInsight} from './guide';
import {AccountBar} from './AccountBar';
export function Atlas(){
 const navigate=useNavigate();
 // The page is marked as current in the first HTML sent; after that the engine keeps the mark up to date, so the markup must not change again.
 const path=useLocation({select:l=>l.pathname});
 const html=useRef('');
 // Both decision pages sit under one menu item.
 const item=path==='/rank'?'/decision-room':path;
 if(!html.current)html.current=shell.replace(`<a href="${item}" data-a="go"`,`<a href="${item}" aria-current="page" data-a="go"`).replace('<main id="main"></main>',()=>`<main id="main">${firstView(path)}</main>`);
 const [failed,setFailed]=useState(false);
 useEffect(()=>{
   let dispose:(()=>void)|undefined;
   let stopped=false;
   void import('@/atlas/engine.js').then(({mountAtlas})=>{
     if(!stopped)dispose=mountAtlas(atlasStorage,sampleGuide,(path,hash)=>{void navigate({to:path,hash})},artiInsight);
   }).catch(()=>{
     if(!stopped)setFailed(true);
   });
   return()=>{stopped=true;dispose?.()};
 },[navigate]);
 if(failed)return <main id="main" className="p-6">
   <p role="alert">The Atlas couldn’t start. Check your connection and reload this page.</p>
   <button type="button" className="b p min-h-11" onClick={()=>window.location.reload()}>Reload Atlas</button>
 </main>;
 // This shell is trusted imported source. Dynamic participant text is escaped by the engine.
 return <><div id="atlas" dangerouslySetInnerHTML={{__html:html.current}}/><AccountBar/></>;
}
