import { describe, expect, it } from 'vitest';
import { nextForCheating, nextForRules, urgency } from './ladder.ts';

const had = (kind: string, why = 'rude', liftedAt?: number) => ({
  kind,
  why,
  ...(liftedAt !== undefined && { liftedAt }),
});

describe('the table under "Enforcement" in the design bible', () => {
  it('goes from a warning to a mute, a suspension and a ban for the rules of chat', () => {
    expect(nextForRules([]).kind).toBe('warning');
    expect(nextForRules([had('warning')]).kind).toBe('mute');
    expect(nextForRules([had('warning'), had('mute')]).kind).toBe('suspension');
    expect(nextForRules([had('suspension')]).kind).toBe('ban');
  });

  it('goes from gains and boards to a suspension and a ban for cheating', () => {
    expect(nextForCheating([]).kind).toBe('gains');
    expect(nextForCheating([had('gains', 'cheating')]).kind).toBe('suspension');
    expect(nextForCheating([had('boards', 'cheating')]).kind).toBe('suspension');
    expect(nextForCheating([had('suspension', 'cheating')]).kind).toBe('ban');
  });

  it('keeps the two apart, and counts nothing that was undone', () => {
    expect(nextForCheating([had('mute')]).kind).toBe('gains');
    expect(nextForRules([had('suspension', 'cheating')]).kind).toBe('warning');
    expect(nextForRules([had('warning', 'rude', 5)]).kind).toBe('warning');
  });

  it('puts personal details before everything, then what many report', () => {
    const one = (why: string, by = 1, playing = false) => urgency([{ why }], by, playing);
    expect(one('personal')).toBeGreaterThan(one('rude', 3, true));
    expect(one('rude', 2)).toBeGreaterThan(one('rude'));
    expect(one('rude', 1, true)).toBeGreaterThan(one('rude'));
    expect(one('spam')).toBeLessThan(one('cheating'));
  });
});
