import { describe, expect, it } from 'vitest';
import { stepWords } from './decide';
import { ago, long } from './parts';

const MINUTE = 60_000;

describe("words on the owner's page", () => {
  it('says how long ago in the largest unit that fits', () => {
    const now = 1_000_000_000_000;
    const since = (minutes: number): string => ago(now - minutes * MINUTE, now);
    expect([0, 5, 59, 90, 47 * 60, 50 * 60].map(since)).toEqual([
      'just now',
      '5 min ago',
      '59 min ago',
      '2 h ago',
      '47 h ago',
      '2 days ago',
    ]);
    // A clock a little behind the server's.
    expect(since(-3)).toBe('just now');
  });

  it('says a length and a step as people do', () => {
    expect([1, 2, 24, 72].map(long)).toEqual(['1 hour', '2 hours', '1 day', '3 days']);
    expect(stepWords({ kind: 'mute', hours: 24 })).toBe('Mute for 1 day');
    expect(stepWords({ kind: 'warning' })).toBe('Warning');
  });
});
