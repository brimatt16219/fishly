import { FISH, OUTLINE_IDS } from '@fishly/content';
import type { BookEntry } from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import { areaNear, drawsLabel, drawsOf, drawsWords, shapeSprite } from './baitDraws';

const entry = (fishId: string, bait: string[]): BookEntry => ({
  fishId,
  catches: 3,
  heaviestGrams: 100,
  giant: false,
  tiny: false,
  shiny: false,
  blessed: false,
  coats: [],
  sinceShiny: 3,
  tier: 0,
  prefers: { bait },
});

const BOOK = [
  entry('pier-darter', ['lugworm']),
  entry('kelp-wrasse', ['peeler-crab']),
  entry('stepskipper', ['lugworm']),
];
const DARK = { lugworm: { lanternquay: ['fry', 'fry'], 'mistmere-fen': ['ribbon'] } } as const;
const dark = JSON.parse(JSON.stringify(DARK)) as Parameters<typeof drawsOf>[3];

describe('whom a bait draws, in the shop and the bag', () => {
  it('shows the fish of these waters that are known, and the others by shape and number', () => {
    const draws = drawsOf('lugworm', 'lanternquay', BOOK, dark);
    expect(draws.known.map(({ id }) => id)).toEqual(['pier-darter']);
    expect(draws.dark).toEqual([{ shape: 'fry', count: 2 }]);
    expect(draws.elsewhere).toEqual({ known: 1, dark: 1 });
    expect(drawsWords(draws)).toBe('Elsewhere 1 you know and 1 you do not.');
    expect(drawsLabel(draws)).toBe('Pier Darter, 2 times one of a school of small fry');
  });

  it('says so where there is nothing', () => {
    expect(drawsWords(drawsOf('eel-strip', 'lanternquay', BOOK, {}))).toBe(
      'You know of nothing yet that likes it.',
    );
    expect(drawsWords(drawsOf('lugworm', 'coral-steps', [], dark))).toBe(
      'Nothing you know of here. Elsewhere 3 you do not.',
    );
  });

  it('has a drawing for every outline, none like another', () => {
    const drawn = OUTLINE_IDS.map((id) => shapeSprite(id));
    for (const sprite of drawn) expect(sprite.cells.some((cell) => cell !== 0)).toBe(true);
    expect(new Set(drawn.map(({ cells }) => cells.join())).size).toBe(OUTLINE_IDS.length);
    expect(FISH.length).toBeGreaterThan(300);
  });

  it('finds the nearest water', () => {
    const sea = (x: number) => (x > 10 ? { area: 'open-sea' as const } : undefined);
    expect(areaNear(sea, { x: 0, z: 0 })).toBe('open-sea');
    expect(areaNear(() => undefined, { x: 0, z: 0 })).toBeUndefined();
  });
});
