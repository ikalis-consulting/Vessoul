import { describe, expect, it, vi, afterEach } from 'vitest';
import { remainingQuota, quotaLine } from '@/atlas/arti-quota';
import { artiStatus, artiQuota, sampleGuide, ArtiError } from '@/atlas/guide';

afterEach(() => vi.unstubAllGlobals());

describe('Arti counter scope', () => {
  it('reports the personal 30-question allowance for accounts', () => {
    expect(remainingQuota([30], [8])).toEqual({ left: 22, limit: 30, scope: 'personal' });
  });
  it('reports the shared 100-question allowance when it runs out first', () => {
    expect(remainingQuota([30, 100], [2, 98])).toEqual({ left: 2, limit: 100, scope: 'shared' });
  });
  it('reports personal when it runs out first or both allowances tie', () => {
    expect(remainingQuota([30, 100], [29, 90])).toEqual({ left: 1, limit: 30, scope: 'personal' });
    expect(remainingQuota([30, 100], [30, 100])).toEqual({ left: 0, limit: 30, scope: 'personal' });
  });
  it('never pairs an exhausted shared allowance with the personal denominator', () => {
    expect(quotaLine(remainingQuota([30, 100], [2, 100]))).toBe('0 of 100 shared invite-link questions left today.');
  });
  it('updates scope and denominator from status, a successful answer, and refusal', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(new Response(JSON.stringify({ left: 2, limit: 100, scope: 'shared' })))
      .mockResolvedValueOnce(new Response('Answer\u001eseal', { headers: { 'X-Arti-Left': '1', 'X-Arti-Limit': '100', 'X-Arti-Scope': 'shared' } }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ code: 'shared', left: 0, limit: 100, scope: 'shared' }), { status: 429 })));
    await artiStatus();
    expect(artiQuota).toEqual({ left: 2, limit: 100, scope: 'shared' });
    const question = { at: { page: 'results' }, messages: [{ role: 'user' as const, content: 'Explain the trade-offs' }] };
    await sampleGuide(question, { onText: () => {} });
    expect(artiQuota).toEqual({ left: 1, limit: 100, scope: 'shared' });
    await expect(sampleGuide(question, { onText: () => {} })).rejects.toEqual(new ArtiError('shared'));
    expect(artiQuota).toEqual({ left: 0, limit: 100, scope: 'shared' });
  });
});