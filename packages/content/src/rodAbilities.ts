import type { GearGives } from './gearTypes.ts';
import type { Rod } from './types.ts';

/**
 * What a few rods can do of their own (task 5.92), one thing each, so that every one of
 * them is another way to fish. They stand here together to be weighed against each
 * other; `rods.ts` and `calderaGear.ts` put them on the rods.
 *
 * - All of it is help and nothing punishes. A rod that players own is never made worse.
 * - What helps in the fight counts only for a hand that works the reel (`stepReel`).
 * - None of them multiplies luck: a point more on a rod is all there is.
 * - `pnpm reel` and `pnpm gear` say what each comes to.
 */

/** The Reefheart grows: it eats what it has put its own coat on. In full flower it is about as good as the Ferrypole, no better. */
export const REEFHEART = {
  grows: {
    coat: 'reefgrown',
    steps: [
      { meals: 3, name: 'A first bud', gives: { stats: { luck: 4, lure: 2 } } },
      { meals: 10, name: 'A branch', gives: { stats: { control: 2, calm: 2 } } },
      { meals: 25, name: 'In full flower', gives: { stats: { luck: 6 }, coats: 1.1 } },
    ],
  },
} as const satisfies GearGives;

/** The Moonrake leaves the moon where it found it, for everybody. */
export const MOONRAKE = {
  leaves: {
    every: 3,
    seconds: 90,
    radius: 3.5,
    wait: 0.9,
    coat: { id: 'bogwrapped', chance: 0.04 },
  },
} as const satisfies GearGives;

/** The Manyhands forgives. */
export const MANYHANDS = { hearts: { most: 3, back: 0.3 } } as const satisfies GearGives;

/** Whatever is on the Mothwing is wanted, and each bait for something else. */
export const MOTHWING = {
  byBait: {
    coat: { coats: 1.15 },
    luck: { heavier: 1.2 },
    lure: { xp: 1.1 },
    steady: { reel: { start: 0.1 } },
    // The cheapest: nothing but a little more of what it is.
    plain: { bait: { kept: 0.3, stronger: 1 } },
  },
} as const satisfies GearGives;

/** A gull keeps count for the Gullwake. */
export const GULLWAKE = { helper: { every: 8, who: 'a gull' } } as const satisfies GearGives;

/** The Cradlerail rocks, and whoever rocks along has the fish asleep the sooner. */
export const CRADLERAIL = {
  beat: { every: 2.4, window: 0.12, seconds: 0.6 },
} as const satisfies GearGives;

/** The Hundredheat grows hot on a fish, and goes into the sea when it slips. */
export const HUNDREDHEAT = {
  heat: { seconds: 2, most: 4, fill: 0.05 },
} as const satisfies GearGives;

/** The rod for the clumsy: nobody sells it and nobody can be good enough for it. */
export const ALL_THUMBS: Rod = {
  id: 'all-thumbs-rod',
  name: 'All Thumbs',
  description: 'Somebody saw you lose all those fish, and made you this. It is all thumbs as well.',
  path: 'quest',
  soldIn: null,
  price: 0,
  worth: 2_500,
  level: 1,
  earn: { by: 'lost', fish: 25 },
  stats: { lure: 16, luck: 20, control: 16, calm: 14, strength: 500 },
  gives: { falls: { start: 0.1, most: 3 } },
};

/** The rod in the ice of the larder (`larder.ts`). It is no better than its price until its player has been out in the cold for a while. */
export const LONG_THAW: Rod = {
  id: 'long-thaw-rod',
  name: 'Long Thaw',
  description:
    'It has waited longer than you have. Stay out in the cold with it, and it warms to you.',
  path: 'quest',
  soldIn: null,
  price: 0,
  worth: 420_000,
  level: 96,
  stats: { lure: 40, luck: 150, control: 25, calm: 24, strength: 60_000 },
  gives: { chill: { seconds: 60, most: 5, each: { lure: 8, luck: 16, calm: 1 } } },
  effect: {
    kind: 'embers',
    colors: [0xffffff, 0xffc890, 0xff9a4a, 0x8fc4de],
    rate: 1.6,
    burst: 14,
  },
};
