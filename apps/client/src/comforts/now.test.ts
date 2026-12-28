import { FISH, pageOf, RODS } from '@fishly/content';
import type { BookEntry } from '@fishly/shared';
import { describe, expect, it } from 'vitest';
import { bitingNow, nextPage, nextPlace, nextRod, windTo } from './now';

const page = pageOf(FISH, 'lanternquay');
const entry = (at: number, prefers?: BookEntry['prefers']): BookEntry =>
  ({ fishId: page[at]?.id ?? '', catches: 5, prefers }) as unknown as BookEntry;
const moment = { time: 'night', weather: 'rain', season: 'autumn' } as const;

describe('what bites now', () => {
  it('goes by what the book tells, and names nothing that is dark', () => {
    const records = [
      entry(0, { time: ['night'] }),
      entry(1, { time: [], weather: ['rain'] }),
      entry(2, { time: ['dawn', 'dusk'], weather: ['fog'] }),
      entry(3, { bait: [] }),
      entry(4, { time: [], only: 'bell' }),
    ];
    const { now, later, untold, dark } = bitingNow(records, 'lanternquay', moment);
    expect(now.map(({ species }) => species.id).sort()).toEqual([page[0]?.id, page[1]?.id].sort());
    expect(later.map(({ species, waits }) => [species.id, waits])).toEqual([
      [page[2]?.id, ['dawn or dusk', 'fog']],
    ]);
    // The fish that came later bite too, though the page does not count them.
    const came = FISH.filter((one) => one.area === 'lanternquay' && one.later).length;
    expect([untold, dark]).toEqual([2, page.length + came - 5]);
    expect(Object.keys(bitingNow([], 'lanternquay', moment)).length).toBe(4);
  });
});

describe('what is next', () => {
  it('is a better rod than any the player has', () => {
    const next = nextRod(['driftwood-rod'], 1, 0);
    expect(next?.rod.soldIn).not.toBeNull();
    expect(next?.coins).toBe(next?.rod.price);
    expect(
      nextRod(
        RODS.map(({ id }) => id),
        300,
        0,
      ),
    ).toBeUndefined();
  });

  it('is the page that lacks the fewest', () => {
    expect(nextPage([])).toBeUndefined();
    const all = page.slice(1).map((_, i) => entry(i + 1));
    expect(nextPage(all)).toMatchObject({ caught: page.length - 1, of: page.length });
  });

  it('is the nearest place not seen, with the way to it', () => {
    const places = [
      { id: 'a', x: 0, z: 0, radius: 5 },
      { id: 'b', x: 0, z: -50, radius: 5 },
      { id: 'c', x: 200, z: 0, radius: 5 },
    ];
    expect(nextPlace(places, ['a'], { x: 0, z: 0 })).toMatchObject({ away: 45, wind: 'north' });
    expect(nextPlace(places, ['a', 'b', 'c'], { x: 0, z: 0 })).toBeUndefined();
    expect(windTo({ x: 0, z: 0 }, { x: 9, z: 9 })).toBe('south-east');
    expect(windTo({ x: 0, z: 0 }, { x: -9, z: 0 })).toBe('west');
  });
});
