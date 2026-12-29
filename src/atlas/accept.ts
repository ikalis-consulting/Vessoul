// Counts explicit live-with answers against one exact group order.
// An answer given for a different order is treated as not answered: it never carries forward.
export type LiveAnswer={v:'yes'|'but'|'no';for?:string|undefined}|null|undefined;
export type AcceptCounts={total:number;yes:number;but:number;no:number;unanswered:number};
export function acceptCounts(rows:{live?:LiveAnswer}[],order:string):AcceptCounts{
 let yes=0,but=0,no=0;
 for(const r of rows){const l=r.live;if(!l||l.for!==order)continue;if(l.v==='yes')yes++;else if(l.v==='but')but++;else if(l.v==='no')no++;}
 return {total:rows.length,yes,but,no,unanswered:rows.length-yes-but-no};
}
export function acceptLine(c:AcceptCounts):string{
 if(!c.total)return 'Nobody has ranked yet.';
 return `${c.yes} yes, ${c.but} yes with a concern, ${c.no} no, ${c.unanswered} not answered, out of ${c.total}.`;
}
