import { describe, expect, it } from 'vitest';
import { ARTI_LIMITS, fitAnswer } from '@/atlas/arti-limits';

describe("Arti's answer length", () => {
  it('keeps the answer limit at 300 tokens, with separate room for thinking', () => {
    expect(ARTI_LIMITS.answerTokens).toBe(300);
    expect(ARTI_LIMITS.thinkingTokens).toBeGreaterThan(0);
  });
  it('passes text through while there is room', () => {
    expect(fitAnswer('Short so far.', ' More words.')).toEqual({ add: ' More words.', cut: false });
  });
  it('cuts at a whole word once the limit is reached', () => {
    const sofar = 'a'.repeat(ARTI_LIMITS.answerChars - 10);
    const r = fitAnswer(sofar, ' one two three four five');
    expect(r.cut).toBe(true);
    expect((sofar + r.add).length).toBeLessThanOrEqual(ARTI_LIMITS.answerChars);
    expect(r.add).toBe(' one two');
  });
  it('adds nothing when the limit is already used', () => {
    expect(fitAnswer('a'.repeat(ARTI_LIMITS.answerChars), 'more')).toEqual({ add: '', cut: true });
  });
});
