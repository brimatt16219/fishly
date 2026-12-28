import { JUNE_DRESS, JUNE_SPOTS, JUNE_WALLS } from './festivalDress.ts';
import { MUFFLING } from './festivalsMuffling.ts';
import { SECONDS } from './festivalsSeconds.ts';
import { WHOS_THERE } from './festivalsWhosThere.ts';
import type { Festival } from './festivalTypes.ts';
import type { AreaId, Habitat } from './types.ts';

/**
 * The festivals (task 5.53). Each comes every year, by its dates and nothing else: the
 * room and every page work out from the calendar whether one is on
 * (`packages/shared/src/festivals.ts`), so nobody has to begin or end it. While it lasts
 * its dress lies over Lanternquay, its fish bite there and its stall sells; what somebody
 * bought, caught or was given is theirs for good. There is no money of a festival's own.
 *
 * A new one is an entry here, a dress in `festivalDress.ts`, its fish in `fish/festivals.ts`
 * and `secret/festivals.ts`, what it leaves behind in `festivalGear.ts`, and its models in
 * `tools/models/festival.py`. June stands here; the other three of the year have a file each,
 * a pack of models each (`festival_winter.py` and so on), and one thing to do that no other
 * has (`deed`, 5.124.2).
 */

/** The page of the book that the fish of all festivals are on. No other page and no rod asks for it. */
export const FESTIVAL_PAGE: AreaId = 'high-days';
/** Its waters, which are nowhere: a fish of a festival bites in the waters of the town. */
export const FESTIVAL_WATERS: readonly Habitat[] = [
  { id: 'shut-till-june', name: 'Shut Till June' },
  { id: 'whos-there', name: "Who's There" },
  { id: 'seconds', name: 'Seconds' },
  { id: 'little-muffling', name: 'Little Muffling' },
];

export const FESTIVALS: readonly Festival[] = [
  {
    id: 'shut-till-june',
    name: 'Shut Till June',
    line: 'The beach was shut till June. It is June, and nobody knows what to do.',
    // Sixteen days, so that there are always two weekends in it.
    from: { month: 6, day: 12 },
    to: { month: 6, day: 27 },
    soon: { days: 7, line: 'Somebody is dusting the south beach.' },
    over: 'The beach is shut again. Somebody is counting the sand.',
    where: 'on the south beach',
    go: 'Go down to the south beach',
    pack: 'festival',
    dress: JUNE_DRESS,
    walls: JUNE_WALLS,
    area: 'lanternquay',
    fish: [
      { fish: 'bucket-and-spadefish', habitats: ['shallows', 'harbour'] },
      { fish: 'other-flip-flop', habitats: ['shallows', 'rocks'] },
      { fish: 'sunburnt-sole', habitats: ['shallows', 'harbour'] },
      { fish: 'folding-skate', habitats: ['shallows', 'rocks'] },
      { fish: 'out-of-office', habitats: ['shallows', 'harbour', 'rocks'] },
    ],
    stall: {
      name: 'The Beach, Open',
      at: 'The cart on the south beach of Lanternquay',
      keeper: 'The attendant',
      says: [
        'Welcome to the beach. It is that way. You are on it.',
        'Eleven months I have guarded this sand. Every grain was here this morning.',
        'No running, no shouting, no enjoying it before June. It is June. Carry on.',
        'Somebody asked me what one does on a beach. I have written to head office.',
      ],
      ...JUNE_SPOTS.cart,
      reach: 2.6,
      wares: [
        { kind: 'bobber', id: 'beach-ball', price: 1_200 },
        {
          kind: 'decor',
          id: 'little-deckchair',
          price: 2_400,
          says: 'It took somebody an hour to put up. Please do not fold it.',
        },
        {
          kind: 'look',
          id: 'hanky',
          price: 3_000,
          says: 'A knot at each corner. It keeps off the sun, and any respect.',
        },
      ],
    },
    together: {
      name: 'The Long Castle',
      goal: 'Land fish here for sand',
      load: 'Sand to build with',
      give: 'Build with your sand',
      empty: 'You have no sand to build with. Land a fish here first.',
      done: 'The Long Castle stands. Nobody knows what it is for.',
      ...JUNE_SPOTS.castle,
      reach: 3.6,
      model: 'long-castle',
      stages: 6,
      needs: { least: 10, each: 6, most: 60 },
      carries: 6,
      stands: 240,
      thanks: { bait: { id: 'shore-shrimp', count: 12 } },
      steps: [
        { day: 2, kind: 'decor', id: 'small-castle' },
        { day: 4, kind: 'bobber', id: 'castle-flag' },
        { day: 6, kind: 'look', id: 'rubberring' },
      ],
    },
  },
  WHOS_THERE,
  SECONDS,
  MUFFLING,
];
