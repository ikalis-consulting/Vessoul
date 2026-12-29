import {useNavigate} from '@tanstack/react-router';
import {useEffect} from 'react';
import shell from './shell.html?raw';
import {atlasStorage} from './storage';
import {sampleGuide,artiInsight} from './guide';
import {AccountBar} from './AccountBar';
export function Atlas(){
 const navigate=useNavigate();
 useEffect(()=>{let dispose:(()=>void)|undefined;let stopped=false;void import('@/atlas/engine.js').then(({mountAtlas})=>{if(!stopped)dispose=mountAtlas(atlasStorage,sampleGuide,(path,hash)=>{void navigate({to:path,hash})},artiInsight)});return()=>{stopped=true;dispose?.()}},[]);
 // This shell is trusted imported source. Dynamic participant text is escaped by the engine.
 return <><div id="atlas" dangerouslySetInnerHTML={{__html:shell}}/><AccountBar/></>;
}
