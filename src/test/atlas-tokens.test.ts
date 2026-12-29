import {describe,it,expect} from 'vitest';
import {TOKEN,newToken,hashToken,visitorHash} from '@/atlas/tokens';
describe('invite and return links',()=>{
 it('are long, random and different every time',()=>{
  const made=new Set(Array.from({length:50},()=>newToken()));
  expect(made.size).toBe(50);for(const t of made)expect(t).toMatch(TOKEN);
 });
 it('are stored only as a hash that does not contain the link',async()=>{
  const t=newToken(),h=await hashToken(t);
  expect(h).toMatch(/^[0-9a-f]{64}$/);expect(h).not.toContain(t);expect(await hashToken(t)).toBe(h);expect(await hashToken(newToken())).not.toBe(h);
 });
 it('count joins by a keyed hash of the network address, never the address itself',async()=>{
  const h=await visitorHash('key','203.0.113.7');
  expect(h).toMatch(/^[0-9a-f]{64}$/);expect(h).not.toContain('203');expect(await visitorHash('other','203.0.113.7')).not.toBe(h);
 });
});
