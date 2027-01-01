import {describe,it,expect} from 'vitest';
import {saveRefusal,entryGroup,entryRound,alreadyRanked,wordsLocked} from '@/atlas/ownership';
import {buildView} from '@/atlas/view';
const rank={list:'PA',who:'Alice',n:{a:1,b:2,c:3}};
const mine={owner:'me' as const,data:rank},theirs={owner:'other' as const,data:rank},old={owner:'none' as const,data:rank};
const open={closed:false,shown:[]},shown={closed:false,shown:['a|b|c']},closed={closed:true,shown:[]};
const ok=(r:string|null)=>expect(r).toBeNull(),no=(r:string|null)=>expect(r).toEqual(expect.any(String));
describe('who can change an entry',()=>{
 it('requires sign-in even for a new entry',()=>no(saveRefusal('ranks',false,null,rank)));
 it('lets a signed-in person add an entry',()=>ok(saveRefusal('ranks',true,null,rank)));
 it('lets only the person who made a ranking edit or remove it',()=>{ok(saveRefusal('ranks',true,mine,{...rank,who:'A'}));ok(saveRefusal('ranks',true,mine,null));no(saveRefusal('ranks',true,theirs,{...rank,who:'B'}));no(saveRefusal('ranks',true,theirs,null))});
 it('keeps entries from before accounts locked',()=>{for(const c of ['ranks','responses','lists'] as const){no(saveRefusal(c,true,old,rank));no(saveRefusal(c,true,old,null))}});
 it('lets only an organizer of a board change its question and options, whoever saved them first',()=>{for(const was of [null,mine,theirs,old]){no(saveRefusal('lists',true,was,{q:'Updated'}));no(saveRefusal('lists',true,was,{q:'Updated'},{...open,member:true}));ok(saveRefusal('lists',true,was,{q:'Updated'},{...open,organizer:true}))}});
 it('does not let anyone else edit options or questions',()=>{for(const c of ['options','questions'] as const)no(saveRefusal(c,true,theirs,{q:'Updated'}))});
});
describe('Live-With answers',()=>{
 const answer={...rank,live:{v:'yes',for:'a'}};
 it('can be changed only by the person who gave it, never by anyone else',()=>{ok(saveRefusal('ranks',true,mine,answer,shown));no(saveRefusal('ranks',true,theirs,answer,shown));no(saveRefusal('ranks',true,old,answer,shown))});
 it('cannot be given before the group result is showing',()=>no(saveRefusal('ranks',true,mine,answer,open)));
});
describe('a ranking once the group result is showing',()=>{
 it('can be edited or removed until then',()=>{ok(saveRefusal('ranks',true,mine,{...rank,n:{a:2,b:1,c:3}},open));ok(saveRefusal('ranks',true,mine,null,open))});
 it('cannot be edited or removed afterwards',()=>{no(saveRefusal('ranks',true,mine,{...rank,n:{a:2,b:1,c:3}},shown));no(saveRefusal('ranks',true,mine,{...rank,why:'changed'},shown));no(saveRefusal('ranks',true,mine,null,shown))});
 it('cannot be moved out of the shown round to get around that',()=>no(saveRefusal('ranks',true,mine,{...rank,n:{a:1,b:2,c:3,d:4}},shown)));
 it('cannot be added to the shown round',()=>no(saveRefusal('ranks',true,null,rank,shown)));
 it('is still open in a different round',()=>ok(saveRefusal('ranks',true,null,{...rank,n:{a:1,b:2,c:3,d:4}},shown)));
});
describe('a closed question',()=>{
 it('takes no new entries, changes, removals or Live-With answers',()=>{no(saveRefusal('ranks',true,null,rank,closed));no(saveRefusal('ranks',true,mine,{...rank,who:'A'},closed));no(saveRefusal('ranks',true,mine,null,closed));no(saveRefusal('ranks',true,mine,{...rank,live:{v:'no'}},{closed:true,shown:['a|b|c']}))});
 it('does not let an entry move to another group',()=>no(saveRefusal('ranks',true,mine,{...rank,list:'ME'},open)));
});
describe('groups and rounds',()=>{
 it('names the group and round of an entry',()=>{expect(entryGroup('ranks',rank)).toBe('rank:PA');expect(entryRound('ranks',rank)).toBe('a|b|c');expect(entryGroup('responses',{q:'pa-2',set:'a|b|c'})).toBe('room:pa-2');expect(entryRound('responses',{q:'pa-2',set:'a|b|c'})).toBe('a|b|c');expect(entryGroup('lists',rank)).toBeNull()});
});
describe('what each reader is sent',()=>{
 const resp=(who:string,order:string[],live?:unknown)=>({q:'pa-2',set:'a|b|c',order,who,role:'Renter',why:`${who} says why`,...(live?{live}:{})});
 const raw={options:[],questions:[],lists:[],ranks:[],responses:[
  {id:'r1',owner_id:'alice',data:resp('Alice',['a','b','c'],{v:'yes',for:'a>b>c'}),is_test:false},
  {id:'r2',owner_id:'bob',data:resp('Bob',['a','c','b'],{v:'no',for:'a>b>c',note:'Six months notice'}),is_test:false},
  {id:'r3',owner_id:null,data:resp('Old',['b','a','c']),is_test:false},
  {id:'r4',owner_id:'bob',data:resp('Trial',['c','b','a']),is_test:true},
  {id:'r5',owner_id:'bob',data:null,is_test:false}]};
 const hidden=[{id:'room:pa-2',closed_at:null,shown:[]}],showing=[{id:'room:pa-2',closed_at:null,shown:['a|b|c']}];
 const text=(v:unknown)=>JSON.stringify(v);
 it('sends a visitor totals only: no names, roles, reasons, comments or account ids',()=>{
  for(const groups of [hidden,showing]){const v=buildView(raw,groups,null,new Set());expect(v.responses).toEqual([]);
   for(const secret of ['Alice','Bob','Old','Renter','says why','Six months','alice','bob','owner_id'])expect(text(v)).not.toContain(secret)}
 });
 it('sends nobody the group order until the result is shown',()=>{
  for(const viewer of [null,'alice','carol']){const g=buildView(raw,hidden,viewer,new Set()).groups['room:pa-2'];expect(g?.rounds['a|b|c']).toEqual({count:3})}
 });
 it('sends a signed-in person only their own entry until the result is shown',()=>{
  expect(buildView(raw,hidden,'alice',new Set()).responses.map(r=>r.id)).toEqual(['r1']);
  expect(buildView(raw,hidden,'carol',new Set()).responses).toEqual([]);
 });
 it('sends the order and explicit Live-With totals once shown, leaving out test entries',()=>{
  const v=buildView(raw,showing,null,new Set()),r=v.groups['room:pa-2']?.rounds['a|b|c'];
  expect(r?.count).toBe(3);expect(r?.order?.map(o=>o.id)).toEqual(['a','b','c']);
  expect(r?.live).toEqual({total:3,yes:1,but:0,no:1,unanswered:1});
 });
 it('never works out a group order from fewer than three people',()=>{
  const two={...raw,responses:raw.responses.slice(0,2)},r=buildView(two,showing,null,new Set()).groups['room:pa-2']?.rounds['a|b|c'];
  expect(r).toEqual({count:2});
 });
 it('sends someone taking part the other entries once shown, without account ids or test entries',()=>{
  const v=buildView(raw,showing,'carol',new Set(),'room:pa-2');expect(v.responses.map(r=>r.id)).toEqual(['r1','r2','r3']);
  expect(v.responses.every(r=>!r.mine)).toBe(true);expect(v.groups['room:pa-2']?.member).toBe(true);expect(v.responses.find(r=>r.id=='r3')?.locked).toBe(true);
  expect(text(v)).not.toContain('owner_id');expect(text(v)).not.toContain('"bob"');
 });
 it('sends an organizer every entry in their own group only',()=>{
  expect(buildView(raw,hidden,'olga',new Set(['room:pa-2'])).responses.map(r=>r.id)).toEqual(['r1','r2','r3','r4']);
  expect(buildView(raw,hidden,'olga',new Set(['room:me-1'])).responses).toEqual([]);
  expect(buildView(raw,hidden,null,new Set(['room:pa-2'])).responses).toEqual([]);
 });
});
describe('joining without an email',()=>{
 const resp=(who:string,set='a|b|c')=>({q:'pa-2',set,order:set.split('|'),who,role:'',why:''});
 const raw={options:[],questions:[],lists:[],ranks:[],responses:[
  {id:'r1',owner_id:'alice',data:resp('Alice'),is_test:false},{id:'r2',owner_id:'bob',data:resp('Bob'),is_test:false},{id:'r3',owner_id:'pat',data:resp('Pat'),is_test:false}]};
 const showing=[{id:'room:pa-2',closed_at:null,shown:['a|b|c']}];
 it('lets a participant save a ranking in the group they joined, and nowhere else',()=>{
  ok(saveRefusal('ranks',true,null,rank,{...open,joined:'rank:PA'}));
  no(saveRefusal('ranks',true,null,rank,{...open,joined:'rank:ME'}));
  no(saveRefusal('ranks',true,null,rank,{...open,joined:'room:pa-2'}));
 });
 it('does not let a participant write questions, options or board settings',()=>{
  for(const c of ['questions','options','lists'] as const)no(saveRefusal(c,true,null,{q:'New'},{...open,joined:'rank:PA'}));
 });
 it('gives a participant one ranking: a second is refused, their own can still be changed or removed',()=>{
  no(saveRefusal('ranks',true,null,rank,{...open,joined:'rank:PA',already:true}));
  ok(saveRefusal('ranks',true,mine,{...rank,why:'changed'},{...open,joined:'rank:PA',already:false}));
  no(saveRefusal('ranks',true,{owner:'me',data:null},rank,{...open,joined:'rank:PA',already:true}));
  ok(saveRefusal('ranks',true,mine,null,{...open,joined:'rank:PA',already:true}));
 });
 it('gives a signed-in account one ranking too: a second under a new id is refused, their own can still be changed or removed',()=>{
  no(saveRefusal('ranks',true,null,rank,{...open,already:true}));
  no(saveRefusal('responses',true,null,{q:'pa-2',set:'a|b|c',order:['a','b','c']},{...open,already:true}));
  ok(saveRefusal('ranks',true,mine,{...rank,why:'changed'},{...open,already:false}));
  ok(saveRefusal('ranks',true,mine,null,{...open,already:true}));
  ok(saveRefusal('lists',true,null,{opts:['a','b','c']},{...open,organizer:true,already:true}));
 });
 it('still never lets a participant change someone else’s entry or Live-With answer',()=>{
  no(saveRefusal('ranks',true,theirs,{...rank,live:{v:'yes'}},{...shown,joined:'rank:PA'}));
 });
 it('knows when a participant has already ranked',()=>{
  const own=[{id:'k1',data:rank}];
  expect(alreadyRanked('ranks','k2',{...rank,n:{a:1}},own)).toBe(true);
  expect(alreadyRanked('ranks','k1',rank,own)).toBe(false);
  expect(alreadyRanked('ranks','k2',{...rank,list:'ME'},own)).toBe(false);
  expect(alreadyRanked('ranks','k2',rank,[{id:'k1',data:null}])).toBe(false);
  const said=[{id:'r1',data:resp('Pat')}];
  expect(alreadyRanked('responses','r9',resp('Pat'),said)).toBe(true);
  expect(alreadyRanked('responses','r9',resp('Pat','a|b|c|d'),said)).toBe(false);
 });
 it('sends names in a shown group only to people taking part in it',()=>{
  expect(buildView(raw,showing,'carol',new Set()).responses).toEqual([]);
  expect(buildView(raw,showing,'carol',new Set()).groups['room:pa-2']?.member).toBe(false);
  expect(buildView(raw,showing,'newcomer',new Set(),'room:pa-2').responses.map(r=>r.id)).toEqual(['r1','r2','r3']);
  expect(buildView(raw,showing,'newcomer',new Set(),'room:me-1').responses).toEqual([]);
  expect(buildView(raw,showing,'alice',new Set()).responses.map(r=>r.id)).toEqual(['r1','r2','r3']);
 });
 it('keeps earlier rounds shown when a later round is shown too',()=>{
  const two=[{id:'room:pa-2',closed_at:null,shown:['a|b|c','a|b|c|d']}],g=buildView(raw,two,null,new Set()).groups['room:pa-2'];
  expect(g?.rounds['a|b|c']?.order?.length).toBe(3);
 });
 it('an old entry offered by an organizer is shown only to the account it was offered to, by name only, and stays unowned until they confirm',()=>{
  const old={q:'pa-2',set:'a|b|c',order:['b','a','c'],who:'Old',role:'Renter',why:'Old says why'};
  const offered={options:[],questions:[],lists:[],ranks:[],responses:[{id:'r3',owner_id:null,offered_to:'dana',data:old,is_test:false}]};
  const hidden=[{id:'room:pa-2',closed_at:null,shown:[]}],text=(v:unknown)=>JSON.stringify(v);
  const dana=buildView(offered,hidden,'dana',new Set());
  expect(dana.offers).toEqual([{collection:'responses',id:'r3',who:'Old'}]);
  expect(dana.responses).toEqual([]);expect(text(dana)).not.toContain('says why');
  for(const viewer of [null,'alice','bob'])expect(buildView(offered,hidden,viewer,new Set()).offers).toEqual([]);
  const organizer=buildView(offered,hidden,'olga',new Set(['room:pa-2']));
  expect(organizer.offers).toEqual([]);expect(organizer.responses.find(r=>r.id==='r3')).toMatchObject({mine:false,locked:true});
 });
});
describe('the words of something people have ranked',()=>{
 const option={q:'pa-2',l:'Free parking',from:['a'],d:'After 6 pm.',at:1},by=[{q:'pa-2',order:['x1','a','b']}];
 it('cannot be changed, removed or put back differently once someone else has ranked them',()=>{
  no(wordsLocked('options','x1',option,{...option,l:'Paid parking'},by));no(wordsLocked('options','x1',option,{...option,d:'After 9 pm.'},by));
  no(wordsLocked('options','x1',option,{...option,q:'pa-3'},by));no(wordsLocked('options','x1',option,null,by));no(wordsLocked('options','x1',null,option,by));
 });
 it('can be changed until then, and saved again unchanged at any time',()=>{ok(wordsLocked('options','x1',option,{...option,l:'Paid parking'},[]));ok(wordsLocked('options','x1',option,{...option,l:'Paid parking'},[{q:'pa-2',order:['a','b','c']}]));ok(wordsLocked('options','x1',option,{...option,at:2},by))});
 it('covers a question someone wrote and its three options',()=>{
  const question={q:'Where?',o:['A','B','C'],f:''},ranked=[{q:'u-k1',order:['a','b','c']}];
  no(wordsLocked('questions','k1',question,{...question,o:['A','B','D']},ranked));no(wordsLocked('questions','k1',question,{...question,q:'When?'},ranked));ok(wordsLocked('questions','k2',question,{...question,q:'When?'},ranked));
 });
 it('covers an option added to a ranking board, but not which options the board shows',()=>{
  const board={q:'Which first?',opts:['c1','o1'],own:{o1:'Fix the pier'}},ranked=[{list:'ME',n:{c1:1,o1:2}}];
  no(wordsLocked('lists','ME',board,{...board,own:{o1:'Sell the pier'}},ranked));no(wordsLocked('lists','ME',board,null,ranked));
  ok(wordsLocked('lists','ME',board,{...board,opts:['c1'],own:{...board.own,o2:'New'}},ranked));ok(wordsLocked('lists','ME',board,{...board,own:{o1:'Sell the pier'}},[{list:'PA',n:{o1:1}}]));
 });
 it('leaves rankings and answers to their own rules',()=>ok(wordsLocked('responses','r1',{a:1},{a:2},by)));
});
describe('aliases in place of names',()=>{
 const resp=(who:string,set='a|b|c')=>({q:'pa-2',set,order:set.split('|'),who,role:'Renter',why:''});
 const people=['Alice','Bob','Cora','Dev'],raw={options:[],questions:[],lists:[],responses:people.map((w,i)=>({id:`r${i}`,owner_id:w.toLowerCase(),data:resp(w),is_test:false})),
  ranks:people.map((w,i)=>({id:`k${i}`,owner_id:w.toLowerCase(),data:{list:'PA',n:{a:1,b:2,c:3},who:w,change:'Six months notice'},is_test:false}))};
 const shown=['a|b|c'],groups=[{id:'room:pa-2',closed_at:null,shown},{id:'rank:PA',closed_at:null,shown}];
 const who=(rows:{id:string;data:unknown}[])=>Object.fromEntries(rows.map(r=>[r.id,(r.data as {who:string}).who]));
 it('sends people taking part an alias for everyone else, and never the name (DR-06)',()=>{
  const v=buildView(raw,groups,'alice',new Set());
  for(const rows of [v.responses,v.ranks]){expect(rows).toHaveLength(4);for(const r of rows)if(!r.mine)expect((r.data as {who:string}).who).toBe(`Person ${r.alias}`)}
  for(const name of ['Bob','Cora','Dev'])expect(JSON.stringify(v)).not.toContain(name);
  expect(who(v.responses)['r0']).toBe('Alice');
 });
 it('gives each person a different alias, the same one for every reader and in every round',()=>{
  const two={...raw,responses:[...raw.responses,{id:'r9',owner_id:'bob',data:resp('Bob','a|b|c|d'),is_test:false}]};
  const g=[{id:'room:pa-2',closed_at:null,shown:['a|b|c','a|b|c|d']}],alias=(viewer:string,joined:string|null=null)=>Object.fromEntries(buildView(two,g,viewer,new Set(),joined).responses.map(r=>[r.id,r.alias]));
  // Someone invited to the group reads both rounds. Someone who only finished the first reads that one, under the same aliases.
  const {r9,...first}=alias('alice','room:pa-2');expect(alias('dev','room:pa-2')).toEqual({...first,r9});expect(alias('dev')).toEqual(first);
  expect(r9).toBe(first['r1']);expect(['r0','r1','r2','r3'].map(i=>first[i]).sort()).toEqual([1,2,3,4]);
 });
 it('sends nothing of a question someone wrote to a person who was not invited, and aliases to a person who was',()=>{
  const own={...raw,ranks:[],responses:raw.responses.map(r=>({...r,data:{...r.data,q:'u-q1'}}))},g=[{id:'room:u-q1',closed_at:null,shown}];
  for(const viewer of [null,'stranger']){const v=buildView(own,g,viewer,new Set());expect(v.responses).toEqual([]);for(const name of people)expect(JSON.stringify(v)).not.toContain(name)}
  const v=buildView(own,g,'erin',new Set(),['room:u-q1']);expect(v.responses).toHaveLength(4);for(const name of people)expect(JSON.stringify(v)).not.toContain(name);
 });
 it('does not number people in the order they arrived',()=>{
  const orders=new Set(Array.from({length:12},(_,n)=>{const rows=['x','y','z','w'].map((w,i)=>({id:`${w}${n}`,owner_id:`${w}${n}`,data:resp(w),is_test:false}));return buildView({...raw,responses:rows},groups,`x${n}`,new Set()).responses.map(r=>r.alias).join()}));
  expect(orders.size).toBeGreaterThan(4);
 });
 it('sends an organizer aliases only, before and after the result shows (DR-06)',()=>{
  const old={id:'r8',owner_id:null,data:resp('Zelda'),is_test:false},test={id:'r9',owner_id:'yan',data:resp('Yannick'),is_test:true};
  for(const g of [groups,groups.map(x=>({...x,shown:[]}))]){
   const v=buildView({...raw,responses:[...raw.responses,old,test]},g,'olga',new Set(['room:pa-2','rank:PA']));
   expect(v.responses).toHaveLength(6);expect(v.ranks).toHaveLength(4);
   for(const r of [...v.responses,...v.ranks])expect((r.data as {who:string}).who).toBe(`Person ${r.alias}`);
   for(const name of [...people,'Zelda','Yannick'])expect(JSON.stringify(v)).not.toContain(name);
  }
 });
});
