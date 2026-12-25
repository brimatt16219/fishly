import { CHOIR_ROUND, RING } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { minutes, roundLines } from './RingShow';

describe('the words of a round of the crown', () => {
  it('write a time as a clock does', () => {
    expect(minutes(207)).toBe('3:27');
    expect(minutes(65.46, true)).toBe('1:05.4');
  });

  it('say what is next to beat, and nothing after a swift one', () => {
    const { fair = 0, swift = 0 } = RING.times.catamaran ?? {};
    expect(roundLines('catamaran', 300_000, undefined, undefined).at(-1)).toContain(minutes(fair));
    expect(roundLines('catamaran', 180_000, 'fair', 190_000).at(-1)).toContain(minutes(swift));
    expect(roundLines('catamaran', 150_000, 'swift', 180_000)).toHaveLength(2);
  });

  it('go by the times of the round that was sailed', () => {
    const { fair = 0 } = CHOIR_ROUND.times.catamaran ?? {};
    const lines = roundLines('catamaran', 900_000, undefined, undefined, CHOIR_ROUND);
    expect(lines.at(-1)).toContain(minutes(fair));
  });
});
