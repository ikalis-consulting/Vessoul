import {describe,it,expect} from 'vitest';
import {canSaveEntry} from '@/atlas/ownership';
const entry={owner_id:'alice',data:{who:'Alice',n:{a:1,b:2,c:3}}};
describe('contributor rules',()=>{
 it('requires sign-in even for a new entry',()=>expect(canSaveEntry('ranks',null,null,entry.data)).toBe(false));
 it('allows a contributor to create entries',()=>expect(canSaveEntry('ranks','alice',null,entry.data)).toBe(true));
 it('allows only the owner to edit their ranking',()=>{expect(canSaveEntry('ranks','alice',entry,{...entry.data,who:'A'})).toBe(true);expect(canSaveEntry('ranks','bob',entry,{...entry.data,who:'B'})).toBe(false)});
 it('allows only the owner to remove their entry',()=>{expect(canSaveEntry('ranks','alice',entry,null)).toBe(true);expect(canSaveEntry('ranks','bob',entry,null)).toBe(false)});
 it('keeps older entries locked, including board settings and verdicts',()=>{for(const c of ['ranks','responses','lists'] as const){const old={...entry,owner_id:null};expect(canSaveEntry(c,'alice',old,entry.data)).toBe(false);expect(canSaveEntry(c,'alice',old,null)).toBe(false)}});
 it('allows all contributors to facilitate verdicts but not change rankings',()=>{expect(canSaveEntry('ranks','bob',entry,{...entry.data,live:{v:'yes'}})).toBe(true);expect(canSaveEntry('ranks','bob',entry,{...entry.data,n:{a:2},live:{v:'yes'}})).toBe(false)});
 it('allows only the person who set up a board to change or remove its question and options',()=>{expect(canSaveEntry('lists','alice',entry,{q:'Updated'})).toBe(true);expect(canSaveEntry('lists','bob',entry,{q:'Updated'})).toBe(false);expect(canSaveEntry('lists','bob',entry,null)).toBe(false)});
 it('does not let other contributors edit options or questions',()=>{for(const c of ['options','questions'] as const)expect(canSaveEntry(c,'bob',entry,{q:'Updated'})).toBe(false)});
});
