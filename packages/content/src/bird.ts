import type { BirdRules } from './birdTypes.ts';
import { LONG_LEGS_AT, LONG_LEGS_DECKS, LOOKOUT_PERCH } from './places/longLegs.ts';

/** The height of its bar over the deck. */
const BAR = 1.06;

/**
 * The plummet. It is a change from fishing and no second income: half XP, small
 * fish, and after six dives it wants to be left alone for a while, which nobody
 * has to wait for. `pnpm places bird` says what an hour of it brings.
 */
export const BIRD: BirdRules = {
  id: 'plummet',
  names: [
    'Ballast',
    'Bosun',
    'Crumpet',
    'Deacon',
    'Fathom',
    'Gravel',
    'Halfpenny',
    'Marmalade',
    'Mildew',
    'Mostly',
    'Pudding',
    'Soot',
    'Thimble',
    'Tuesday',
    'Vinegar',
    'Your Grace',
  ],
  looks: [
    { id: 'harbour', name: 'Harbour Black', variant: 0 },
    { id: 'fog', name: 'Fog Grey', variant: 1, earn: { fish: 40 } },
    { id: 'brass', name: 'Old Brass', variant: 2, earn: { page: 5 } },
    { id: 'regatta', name: 'Regatta Blue', variant: 3, earn: { page: 9 } },
  ],
  reach: { least: 2.5, most: 12, speed: 4.5 },
  fall: 0.45,
  strike: 1.6,
  shines: 0.95,
  dives: 6,
  rests: 150,
  carries: 3,
  xp: 0.5,
  only: {
    area: 'off-the-top',
    waters: {
      lanternquay: 'top-of-the-harbour',
      'near-isles': 'top-of-the-near-isles',
      'midway-isles': 'top-of-the-midway-isles',
      'coral-steps': 'top-of-the-lagoon',
      'mistmere-fen': 'top-of-the-fen',
      'far-isles': 'top-of-the-far-isles',
      'open-sea': 'top-of-the-sea',
    },
  },
  tale: {
    quest: 'long-service',
    from: 1,
    perch: {
      x: LONG_LEGS_AT.x + LOOKOUT_PERCH.x,
      y: LONG_LEGS_DECKS.upper + BAR,
      z: LONG_LEGS_AT.z + LOOKOUT_PERCH.z,
      turn: LOOKOUT_PERCH.turn,
    },
  },
};
