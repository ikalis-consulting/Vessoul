import type { Category } from './records';
function canonical(value: unknown): string {
 if(Array.isArray(value))return JSON.stringify(value.map(canonical));
 if(value&&typeof value==='object')return JSON.stringify(Object.entries(value).sort(([a],[b])=>a.localeCompare(b)).map(([k,v])=>[k,canonical(v)]));
 return JSON.stringify(value) ?? 'undefined';
}
function withoutLive(value: unknown): unknown {
 if(!value||typeof value!=='object'||Array.isArray(value))return value;
 const {live: _live,...rest}=value as Record<string,unknown>;return rest;
}
export function canSaveEntry(collection:Category,userId:string|null,existing:{owner_id:string|null;data:unknown}|null,next:unknown):boolean {
 if(!userId)return false;
 if(!existing)return next!==null;
 if(!existing.owner_id)return false;
 if(existing.owner_id===userId)return true;
 if(next===null)return false;
 if(collection==='lists')return true;
 return (collection==='responses'||collection==='ranks')&&canonical(withoutLive(next))===canonical(withoutLive(existing.data));
}
