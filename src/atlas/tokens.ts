// Invite links and return links are long random keys. Only a SHA-256 hash of a key is ever stored,
// so a key cannot be read back out of the database.
export const TOKEN=/^[A-Za-z0-9_-]{43}$/;
export function newToken():string {
 const bytes=new Uint8Array(32);crypto.getRandomValues(bytes);
 let text='';for(const b of bytes)text+=String.fromCharCode(b);
 return btoa(text).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
}
const hex=(b:ArrayBuffer)=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
export async function hashToken(token:string):Promise<string> {
 return hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token)));
}
/** A keyed hash of a network address, used only to count joins. Not reversible without the key. */
export async function visitorHash(secret:string,address:string):Promise<string> {
 const e=new TextEncoder(),key=await crypto.subtle.importKey('raw',e.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);
 return hex(await crypto.subtle.sign('HMAC',key,e.encode(address)));
}
/** A signed-in account that opened an invite link is a row beside the people who joined without one. It has no return link:
 *  the hash is made from the account and the group, so it can be found again but no key opens it. All of one account's rows start alike. */
export async function accountPrefix(account:string):Promise<string> {return (await hashToken(`account:${account}`)).slice(0,32)}
export async function accountHash(account:string,group:string):Promise<string> {
 return await accountPrefix(account)+(await hashToken(`account:${account}:${group}`)).slice(0,32);
}
