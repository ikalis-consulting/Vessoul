import {describe,it,expect} from 'vitest';
import {groupOrder} from '@/atlas/ranking';
import {validatedRecord} from '@/atlas/records';
describe('Imported atlas ranking rules',()=>{
 it('gives each participant equal weight and prefers the lowest average',()=>{
 const order=groupOrder([{order:['a','b','c']},{order:['b','a','c']},{order:['b','c','a']}],['a','b','c']);
 expect(order.map(x=>x.id)).toEqual(['b','a','c']);expect(order[0]?.avg).toBe(4/3);
 });
 it('breaks matching averages with more first choices',()=>{
 const result=groupOrder([{order:['a','b','c']},{order:['c','b','a']}],['a','b','c']);
 expect(result.map(x=>[x.id,x.place])).toEqual([['a',1],['c',1],['b',3]]);
 });
 it('rejects invalid ranking places before saving',()=>{
 expect(()=>validatedRecord('ranks',{list:'ME',n:{a:9}})).toThrow();
 });
 it('preserves the three-option community-question requirement',()=>{
 expect(()=>validatedRecord('questions',{q:'Use the school?',o:['Park','Housing'],f:''})).toThrow();
 expect(validatedRecord('questions',{q:'Use the school?',o:['Park','Housing','Library'],f:''})).toMatchObject({o:['Park','Housing','Library']});
 });
});
