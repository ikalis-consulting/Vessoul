import { z } from 'zod';
const id = z.string().min(1).max(100);
const short = z.string().max(100);
const live = z.object({v:z.enum(['yes','but','no']), for:z.string().max(1000).optional(), note:z.string().max(400).optional(), any:z.number().optional()});
const common = {at:z.number().nonnegative().optional()};
export const recordSchemas = {
  responses:z.object({...common,q:id,set:z.string().max(1000),order:z.array(id).min(3).max(8),who:z.string().max(30),role:short,why:z.string().max(400),worry:z.string().max(400).optional(),change:z.string().max(400).optional(),live:live.nullable().optional()}),
  // A Morph is an option drafted by Arti: `draft` keeps Arti's wording, `l`/`d` hold what the contributor saved.
  options:z.object({...common,q:id,l:z.string().min(1).max(80),from:z.array(id).max(8),d:z.string().max(700).optional(),origin:z.literal('arti').optional(),kind:z.enum(['minimum','integrated','creative']).optional(),draft:z.object({l:z.string().max(80),d:z.string().max(700)}).optional()}),
  questions:z.object({...common,q:z.string().min(1).max(160),o:z.array(z.string().min(1).max(80)).length(3),f:z.string().max(5)}),
  lists:z.object({...common,q:z.string().max(160),opts:z.array(id).max(8),own:z.record(id,short)}),
  ranks:z.object({...common,list:short,n:z.record(id,z.number().int().min(1).max(8)),who:z.string().max(30).optional(),why:z.string().max(300).optional(),worry:z.string().max(300).optional(),change:z.string().max(300).optional(),live:live.nullable().optional()}),
};
export type Category=keyof typeof recordSchemas;
export function category(value:string):Category { if(!(value in recordSchemas))throw new Error('Unknown collection');return value as Category; }
export function validatedRecord(collection:Category,value:unknown){return value===null?null:recordSchemas[collection].parse(value);}
