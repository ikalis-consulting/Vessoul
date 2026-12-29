import {describe,it,expect} from 'vitest';
import {acceptCounts} from '@/atlas/accept';
import {validatedRecord} from '@/atlas/records';
import {groupOrder} from '@/atlas/ranking.js';
import {DEMO} from '@/atlas/demo-data';
describe('who can live with the group order',()=>{
 const order='b>a>c';
 it('never counts a missing answer as a yes',()=>{
  const c=acceptCounts([{live:{v:'yes',for:order}},{live:{v:'but',for:order}},{live:{v:'no',for:order}},{live:null},{}],order);
  expect(c).toEqual({total:5,yes:1,but:1,no:1,unanswered:2});
 });
 it('does not carry an answer over to a changed set of options',()=>{
  const c=acceptCounts([{live:{v:'yes',for:order}},{live:{v:'no',for:order}}],'b>m>a>c');
  expect(c).toEqual({total:2,yes:0,but:0,no:0,unanswered:2});
 });
});
describe('Morph options',()=>{
 const morph={q:'me-1',l:'Phased meters',d:'Meters until 6 pm.',from:['a','b','c'],origin:'arti',kind:'integrated',draft:{l:'Phased meters',d:'Meters until 10 pm.'},at:1};
 it('keeps Arti’s draft beside the wording a contributor saved',()=>expect(validatedRecord('options',morph)).toEqual(morph));
 it('rejects an unknown kind or author',()=>{expect(()=>validatedRecord('options',{...morph,kind:'best'})).toThrow();expect(()=>validatedRecord('options',{...morph,origin:'participant'})).toThrow()});
 it('still accepts an option built by hand',()=>expect(validatedRecord('options',{q:'me-1',l:'Mix',from:['a','b']})).toEqual({q:'me-1',l:'Mix',from:['a','b']}));
});
describe('fictional example',()=>{
 it('is marked fictional and uses ids that cannot match real entries',()=>{
  expect(DEMO.fictional).toBe(true);
  for(const x of [...DEMO.options,...DEMO.people])expect(x.id.startsWith('demo-')).toBe(true);
 });
 it('shows a leading option that not everyone can live with, and one person unanswered',()=>{
  const G=groupOrder(DEMO.people,DEMO.options.map(o=>o.id)),order=G.map(g=>g.id).join('>');
  expect(G[0]?.id).toBe('demo-b');
  const rows=DEMO.people.map(p=>({live:DEMO.answers['demo-b']?.[p.id]?{v:DEMO.answers['demo-b'][p.id]!.v,for:order}:null}));
  expect(acceptCounts(rows,order)).toEqual({total:5,yes:2,but:1,no:1,unanswered:1});
 });
 it('offers one Morph of each kind',()=>expect(DEMO.morphs.map(m=>m.kind).sort()).toEqual(['creative','integrated','minimum']));
});
