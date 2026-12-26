import type { LostView } from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import { frameWords, nameOf, OUTLINE_SMALL, outlinePicture, outlineSize } from './words';

const lost: LostView = {
  id: '00000000-0000-4000-8000-000000000001',
  rarity: 'epic',
  splash: 3,
  area: 'lanternquay',
  how: 'slipped',
  at: 0,
  said: [],
};
const DAY = 24 * 60 * 60 * 1000;

describe('what the page says of a lost fish', () => {
  it('calls it by its rarity until it is landed, and by its name after', () => {
    expect(nameOf(lost)).toBe('Epic fish');
    expect(nameOf({ ...lost, landed: { fishId: 'wickfish', grams: 3445 } })).toBe('Wickfish');
  });

  it('says in the frame how long ago it was, and what was told', () => {
    expect(frameWords(lost, 2 * DAY)).toContain('2 days ago, with a great splash');
    expect(frameWords({ ...lost, said: ['looked'] }, 0)).toMatch(/water below/);
  });

  it('draws it larger by its splash and by every word, and never past its picture', () => {
    const plain = outlineSize({ splash: 1, said: [] });
    expect(outlineSize({ splash: 1, said: ['looked'] })).toBeGreaterThan(plain);
    expect(outlineSize({ splash: 2, said: [] })).toBeGreaterThan(plain);
    const most = outlineSize({ splash: 3, said: ['looked', 'arms', 'polite'] });
    expect(most).toBeLessThanOrEqual(1);
    const { width, height, cells } = outlinePicture(most, true, OUTLINE_SMALL);
    expect([width, cells.length]).toEqual([OUTLINE_SMALL, width * height]);
  });
});
