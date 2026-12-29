import { describe, expect, it } from 'vitest';
import { checkDrafts } from '@/local/arti-questions.server';
import { facts } from '@/local/local';

const YORK = '23031';
const keys = facts(YORK).map((f) => f.key as string);
const ok = (fact: string) => ({ fact, q: 'What should York County do first?', options: ['Build more homes', 'Protect open land', 'Help current renters'] });

describe("Arti's county question drafts", () => {
  it('keeps a draft that grows from a real figure and shows that figure beside it', () => {
    const [d] = checkDrafts([ok(keys[0]!)], YORK);
    expect(d?.why).toContain(facts(YORK)[0]!.text);
  });
  it('drops a draft tied to a figure the county record does not hold', () => {
    expect(checkDrafts([ok('made-up-fact')], YORK)).toEqual([]);
  });
  it('drops a draft with a number in it, or without exactly three different options', () => {
    expect(checkDrafts([{ ...ok(keys[0]!), q: 'Should rent stay under 1,300 dollars?' }], YORK)).toEqual([]);
    expect(checkDrafts([{ ...ok(keys[0]!), options: ['Build more homes', 'build more homes', 'Help renters'] }], YORK)).toEqual([]);
  });
  it('uses each figure once', () => {
    expect(checkDrafts([ok(keys[0]!), ok(keys[0]!)], YORK)).toHaveLength(1);
  });
});
