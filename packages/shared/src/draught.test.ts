import { CHOIR } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { readChoirRequest, songAt } from './choir.ts';
import { dryLamps, hasLit, isLitFor } from './draught.ts';

const { quarters } = CHOIR;
const names = (hour: number): string[] => dryLamps(CHOIR, songAt(CHOIR, hour)).map(({ id }) => id);

describe('the draught in the Streets', () => {
  it('knows the lamps that a player has lit, one by one and all', () => {
    const lit = (step: number, done = false): string[] =>
      quarters.lamps
        .filter(({ id }) => hasLit(quarters, [{ quest: quarters.quest, step, done }], id))
        .map(({ id }) => id);
    expect(lit(1)).toEqual([]);
    expect(lit(2)).toEqual(['high-street']);
    expect(lit(5)).toEqual(['high-street', 'cistern']);
    expect(lit(11, true)).toHaveLength(5);
    expect(hasLit(quarters, [], 'cistern')).toBe(false);
  });

  it('has each spot belong to the lamp nearest to it, lit for whoever lit that one', () => {
    const records = [{ quest: quarters.quest, step: 5, done: false }];
    const [high, cistern, bakers] = quarters.lamps;
    if (!high || !cistern || !bakers) throw new Error('no lamps');
    const beside = ({ x, z }: { x: number; z: number }) => ({ x: x + 2, z: z - 2 });
    expect(isLitFor(quarters, records, beside(high))).toBe(true);
    expect(isLitFor(quarters, records, beside(cistern))).toBe(true);
    expect(isLitFor(quarters, records, beside(bakers))).toBe(false);
    expect(isLitFor(quarters, records, beside(high), 'high-street')).toBe(false);
    expect(isLitFor(quarters, records, beside(high), 'cistern')).toBe(true);
    expect(isLitFor(quarters, [], high)).toBe(false);
  });

  it('always finds two that one can walk to, so that it need not take the same again', () => {
    for (let hour = 0; hour < 24; hour += 0.05) {
      expect(names(hour).length, `at ${hour}`).toBeGreaterThanOrEqual(2);
    }
    const { every } = CHOIR.song;
    expect(names(every - 0.1)).not.toEqual(names(2 * every - 0.1));
  });

  it('reads only what a page may ask', () => {
    expect(readChoirRequest({ type: 'light', lamp: 'cistern' })).toEqual({ type: 'light' });
    expect(readChoirRequest({ type: 'out' })).toBeUndefined();
  });
});
