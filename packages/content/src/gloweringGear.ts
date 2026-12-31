import { inRoom } from './insides/index.ts';
import { onGlowering } from './places/glowering/at.ts';
import type { LookStyle, Rod } from './types.ts';

/**
 * What Glowering has to give (task 5.143): four rods, each with something of its own at the reel, and
 * what only Wendeline Murk sells, on the ledge over the landing.
 */
const ofMurk = (thing: string, price: number) =>
  ({ by: 'wardrobe', at: 'wendeline-murk', thing, price }) as const;

/** The scales, the mirror and the rod before the stall of Wendeline Murk. */
export const GLOWERING_COUNTER = onGlowering(18.8, 72);
export const GLOWERING_MIRROR = onGlowering(21, 71);
export const GLOWERING_STAND = onGlowering(12.6, 72);
/** Down in the Last Light, by the foot of the greatest of all crystals. */
export const LAST_STAND = inRoom('glow-last', 9, 13);

export const GLOWERING_LOOKS: Readonly<Record<'hat' | 'back', readonly LookStyle[]>> = {
  hat: [
    { id: 'dampcap', name: 'Damp cap', earn: ofMurk('dampcap', 26_000) },
    { id: 'rockcrown', name: 'Rock crown', earn: ofMurk('rockcrown', 36_000) },
  ],
  // What is there when the light is not.
  back: [{ id: 'littledark', name: 'Small dark', earn: { by: 'quest', quest: 'lights-out' } }],
};

export const GLOWERING_RODS: readonly Rod[] = [
  // It has an opinion on where a fish may go.
  {
    id: 'not-that-way-rod',
    name: 'Not That Way',
    description: 'Two gates and a stick. The fish may go wherever it likes, as long as it is here.',
    path: 'sidegrade',
    soldIn: 'far-isles',
    price: 290_000,
    level: 68,
    stats: { lure: 72, luck: 178, control: 28, calm: 29, strength: 24_000 },
    gives: {
      heavier: 1.06,
      moments: [{ kind: 'grates', holds: 3.4, stays: 2, reach: 0.035, seconds: 1 }],
    },
    effect: { kind: 'glint', colors: [0xffffff, 0xffc060, 0xc07028], rate: 2, burst: 14 },
  },
  // It is calm until something slips.
  {
    id: 'on-second-thoughts-rod',
    name: 'On Second Thoughts',
    description:
      'It lets a fish go, thinks it over, and minds after all. Then it is in no mood for talk.',
    path: 'quest',
    soldIn: null,
    price: 0,
    worth: 560_000,
    level: 90,
    stats: { lure: 80, luck: 236, control: 31, calm: 32, strength: 48_000 },
    gives: {
      heavier: 1.2,
      moments: [{ kind: 'temper', lasts: 4, narrower: 0.25, seconds: 0.75 }],
    },
    effect: { kind: 'glint', colors: [0xffffff, 0xff9c78, 0xd83c4c], rate: 2, burst: 14 },
  },
  // Two halves that could not agree.
  {
    id: 'for-better-or-worse-rod',
    name: 'For Better or Worse',
    description:
      'Half of what it says is good for you. It says all of it in the same tone of voice.',
    path: 'quest',
    soldIn: null,
    price: 0,
    worth: 900_000,
    level: 108,
    stats: { lure: 88, luck: 272, control: 30, calm: 31, strength: 92_000 },
    coat: { id: 'geodine', chance: 0.07 },
    gives: {
      heavier: 1.35,
      second: 0.08,
      moments: [
        {
          ...{ kind: 'spells', every: 2.6, stays: 2.2, seconds: 1.25, costs: 0.7, stops: 0.5 },
          ...{ near: 0.1, far: 0.2 },
        },
      ],
    },
    effect: { kind: 'glint', colors: [0xffffff, 0x9cf0c0, 0xe86cf0], rate: 3, burst: 16 },
  },
  // The northern lights, as far under the ground as one can have them.
  {
    id: 'up-all-night-rod',
    name: 'Up All Night',
    description:
      'It has the sky in it, down here, where there is none. Look for as long as you like.',
    path: 'sidegrade',
    soldIn: 'far-isles',
    price: 3_400_000,
    level: 146,
    stats: { lure: 90, luck: 332, control: 34, calm: 34, strength: 200_000 },
    gives: {
      heavier: 2.1,
      second: 0.15,
      moments: [
        {
          ...{ kind: 'aurora', holds: 1.6, count: 3, slips: 0.7, lasts: 4 },
          ...{ seconds: 0.2, stops: 1 },
        },
      ],
    },
    effect: { kind: 'glint', colors: [0xffffff, 0x7cf0b0, 0xb07cf8], rate: 4, burst: 16 },
  },
];
