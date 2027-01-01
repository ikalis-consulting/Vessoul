import { describe, expect, it, vi } from 'vitest';

const ai = vi.hoisted(() => ({ streamMessage: vi.fn() }));
vi.mock('@lovable.dev/ai-gateway', () => ({ ...ai, GatewayError: class extends Error {}, RateLimitError: class extends Error {}, PaymentRequiredError: class extends Error {} }));
import { checkDrafts, draftQuestions } from '@/local/arti-questions.server';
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

describe('county drafts through the AI Gateway', () => {
  const says = (text: string, stop = 'end_turn') => (async function* () {
    yield { type: 'content_block_delta', delta: { type: 'text_delta', text } };
    yield { type: 'message_delta', delta: { stop_reason: stop } };
  })();
  it('returns checked drafts from a finished reply, sending only server-built county facts', async () => {
    ai.streamMessage.mockResolvedValueOnce(says(JSON.stringify({ drafts: [ok(keys[0]!)] })));
    const { drafts } = await draftQuestions(YORK, 'housing');
    expect(drafts).toHaveLength(1);
    const req = ai.streamMessage.mock.calls.at(-1)?.[0];
    expect(req.model).toBe('anthropic/claude-opus-5-6');
    expect(req.messages[0].content).toContain(facts(YORK)[0]!.text);
  });
  it('refuses a reply that was cut off, even if it parses', async () => {
    ai.streamMessage.mockResolvedValueOnce(says(JSON.stringify({ drafts: [ok(keys[0]!)] }), 'max_tokens'));
    await expect(draftQuestions(YORK)).rejects.toThrow("couldn't finish");
  });
  it('gives a plain message when the gateway fails', async () => {
    ai.streamMessage.mockRejectedValueOnce(new Error('down'));
    await expect(draftQuestions(YORK)).rejects.toThrow('ready-made questions still work');
  });
});
