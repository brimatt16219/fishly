import { BOOK, VARIANTS } from '@fishly/content';
import type { BookEntry, CaughtFish } from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import { silhouette } from '../fish/sprite';
import { catchLines, catchStamp } from '../fishing/format';
import {
  either,
  entryLines,
  famousLines,
  likingLines,
  looksCaught,
  percent,
  roundLines,
} from './BookPanel';

const entry = (change: Partial<BookEntry> = {}): BookEntry => ({
  fishId: 'kelp-wrasse',
  catches: 3,
  heaviestGrams: 1250,
  giant: false,
  tiny: true,
  shiny: false,
  blessed: false,
  coats: [],
  sinceShiny: 3,
  tier: 0,
  nextTier: 10,
  ...change,
});

/** Those that count: a famous fish is kept as a coat is, and is none. */
const COATS = VARIANTS.coats.filter(({ famous }) => !famous).length;

describe('the book', () => {
  it('words a list of preferences, or says there is none', () => {
    expect(either([], 'at any time')).toBe('at any time');
    expect(either(['night'], 'any')).toBe('night');
    expect(either(['dawn', 'dusk'], 'any')).toBe('dawn or dusk');
    expect(either(['rain', 'fog', 'storm'], 'any')).toBe('rain, fog or storm');
  });

  it('gives chances to a tenth of a percent, and says when there is none', () => {
    expect(percent(0)).toBe('none');
    expect(percent(0.0004)).toBe('under 0.1%');
    expect(percent(0.0421)).toBe('4.2%');
    expect(percent(0.256)).toBe('26%');
  });

  it('says what mastery has not shown yet, and when it will', () => {
    expect(entryLines(entry())).toEqual([
      'Caught 3',
      'Heaviest 1.25 kg',
      'Giant: not yet   Tiny: caught',
      'Shiny: not yet   Blessed: not yet',
      'Shiny is 1 in 100, and certain within 297 more',
      `Coats: 0 of ${COATS}`,
      `Mastery 0 of 5. Next at 10 caught`,
      'Its bait: told at 1 caught',
      `Exact odds: shown at ${BOOK.mastery[2]} caught`,
      `Quick-reel: at ${BOOK.mastery[2]} caught`,
      `Sells for 5% more: at ${BOOK.mastery[2]} caught`,
      'Golden entry and a title: at 2,500 caught',
    ]);
  });

  it('tells what it likes bit by bit, and drops the riddle once all is said', () => {
    const riddle = 'It comes once the lamps are lit.';
    const prefers = { bait: ['glow-grub'], time: ['dusk', 'night'] as const };
    expect(likingLines(entry({ riddle, prefers }))).toEqual([
      riddle,
      'Likes: Glow Grub',
      'Bites best: dusk or night',
      'Its weather: told at 10 caught',
    ]);
    const all = likingLines(entry({ riddle, prefers: { ...prefers, weather: [], season: [] } }));
    expect(all).toHaveLength(4);
    expect(all).not.toContain(riddle);
  });

  it('tells the round of a fish that travels once it is known, and no odds', () => {
    expect(roundLines('pier-darter', 9)).toEqual([]);
    expect(roundLines('journeyman-salmon', 0)).toEqual([
      'In another water every day of the week. People hear where it is.',
    ]);
    const known = roundLines('journeyman-salmon', 3);
    expect(known).toHaveLength(7);
    expect(known[0]).toBe('Monday: in the harbour of Lanternquay');
    const lines = entryLines({ ...entry(), fishId: 'journeyman-salmon' });
    expect(lines.some((words) => words.startsWith('Exact odds'))).toBe(false);
  });

  it('says that one of a kind is famous, and who it is once it has been met', () => {
    const sprat = { ...entry(), fishId: 'dock-sprat' };
    expect(famousLines({ ...entry(), fishId: 'kelp-wrasse' })).toEqual([]);
    expect(famousLines(sprat)).toEqual([
      'One of them is famous. You will know it when you have it.',
    ]);
    expect(famousLines({ ...sprat, coats: ['famous-nelson'] })[0]).toContain('You have met Nelson');
  });

  it('promises quick-reel only for fish that can have it', () => {
    expect(entryLines(entry({ fishId: 'tidewarden' })).join()).not.toContain('Quick-reel');
  });

  it('says which variants are caught, and offers to show each', () => {
    const found = entry({ shiny: true, coats: ['glass', 'mossback'], sinceShiny: 299 });
    expect(entryLines(found)).toContain('Shiny: caught   Blessed: not yet');
    expect(entryLines(found)).toContain('Shiny is 1 in 100, and certain on the next one');
    expect(entryLines(found)).toContain(`Coats: 2 of ${COATS}. Mossback, Glass`);
    expect(looksCaught(found)).toEqual([
      {},
      { shiny: true },
      { coat: 'mossback' },
      { coat: 'glass' },
    ]);
    expect(looksCaught(entry())).toEqual([{}]);
  });

  it('stamps the catch card for a new fish or a new mastery tier', () => {
    const fish: CaughtFish = {
      fishId: 'kelp-wrasse',
      grams: 900,
      size: 'normal',
      value: 12,
      xp: 30,
      clean: true,
      isNew: false,
    };
    expect(catchStamp(fish)).toBeUndefined();
    expect(catchStamp({ ...fish, isNew: true })).toBe('New to your book');
    expect(catchStamp({ ...fish, tier: 3 })).toBe('Mastery 3');
    expect(catchLines({ ...fish, quick: true })).toContain('Quick-reel, clean catch');
  });

  it('shows what mastery has earned, by the names of the waters', () => {
    const lines = entryLines(
      entry({
        catches: 2500,
        tier: 5,
        nextTier: undefined,
        prefers: {
          time: ['dawn', 'dusk'],
          weather: ['storm', 'stars'],
          season: ['autumn'],
          bait: ['lugworm', 'eel-strip'],
        },
        odds: [
          { habitat: 'rocks', chance: 0.0612 },
          { habitat: 'shallows', chance: 0 },
        ],
      }),
    );
    expect(lines.slice(6)).toEqual([
      'Mastery 5 of 5, the highest',
      'Likes: Lugworm or Eel Strip',
      'Bites best: dawn or dusk',
      'In weather: Storm or Falling stars',
      'In season: Autumn',
      'Chance now, with your gear: Rocks 6.1%, Shallows none',
      'Quick-reel: lands at once, as a clean catch',
      'Sells for 5% more',
    ]);
  });

  it('draws a fish not yet caught as its shape alone, with a rim of its own', () => {
    // A 3 by 3 block of colour in a 5 by 5 picture: only the middle is not rim.
    const size = 5;
    const sprite = new Uint8ClampedArray(size * size * 4);
    for (let y = 1; y <= 3; y++) {
      for (let x = 1; x <= 3; x++) sprite.set([200, 100, 50, 255], (y * size + x) * 4);
    }
    const out = silhouette(sprite, size, size, [1, 2, 3], [9, 9, 9]);
    const at = (x: number, y: number) =>
      Array.from(out.slice((y * size + x) * 4, (y * size + x) * 4 + 4));
    expect(at(2, 2)).toEqual([1, 2, 3, 255]);
    expect(at(1, 1)).toEqual([9, 9, 9, 255]);
    expect(at(3, 2)).toEqual([9, 9, 9, 255]);
    expect(at(0, 0)).toEqual([0, 0, 0, 0]);
    expect(at(4, 2)).toEqual([0, 0, 0, 0]);
  });
});
