import { LOOKS } from './looks.ts';
import { SOUNDINGS } from './places/godsdeep/index.ts';
import type { Walker, WalkerLeg, WalkerSpot, WalkerThing } from './townTypes.ts';
import type { CharacterLook } from './types.ts';

/**
 * The six in felt slippers who carry ropes past each other through Soundings without a
 * word, by the rules of `walkers.ts`. Three go one way about the hole and three the other,
 * at three speeds, so that they meet somewhere else each time. By day it is four, by night
 * the two who take over from them. They are the Soft Soles (`places/crews/softSoles.ts`).
 */
const { deck: DECK, step: STEP } = SOUNDINGS;

const look = (change: Partial<CharacterLook>): CharacterLook => ({
  ...LOOKS.starting,
  hat: 'none',
  back: 'none',
  topStyle: 'jumper',
  bottomStyle: 'trousers',
  shoeStyle: 'boots',
  shoes: 0xb8b0a0,
  ...change,
});
const on = (x: number, z: number): WalkerSpot => [x, z, DECK];
const up = (x: number, z: number): WalkerSpot => [x, z, STEP];
const carries = (held: WalkerThing, way: readonly WalkerSpot[]): WalkerLeg[] =>
  way.map((to) => ({ to, with: held }));

/** Before the door of the after-cabin, down the west stair and to the deck. */
const CABIN = up(-9.4, -13);
const DOWN = [up(-5, -12.8), on(-5, -9.9)];
/** Before the gangway, where the boats are. */
const GANGWAY = on(4.2, 19.4);

/** Round the hole, from the north on by the west. */
const NORTH_WEST = on(-11.6, -9.9);
const WEST = on(-12.8, -2.6);
/** Clear of the winch. */
const BY_WINCH = on(-12.8, 4.2);
const SOUTH_WEST = on(-10, 6.2);
const SOUTH = on(-1, 11.4);
const SOUTH_EAST = on(6.4, 11.4);
const EAST = on(18.8, 6.6);
/** Between the spar and the bench. */
const ROUND_BENCH = [on(6, 13), on(11, 11.6), on(12.4, 6.6)];
const NORTH_EAST = on(18.4, -1);
const NORTH = on(5, -9.9);

export const GODSDEEP_WALKERS: readonly Walker[] = [
  {
    // The oldest. He has a coil for each of the winches, and takes neither the short way.
    id: 'felt-first',
    town: 'godsdeep',
    speed: 0.7,
    look: look({
      build: 'broad',
      hairStyle: 'none',
      hat: 'beanie',
      hatColor: 0x5c6c88,
      top: 0x5c6c88,
      bottom: 0x3c4458,
    }),
    day: [
      { from: 0, there: [CABIN], away: true },
      {
        from: 6,
        there: [...DOWN],
        with: 'coil',
        round: [
          ...carries('coil', [NORTH_WEST, WEST]),
          { act: 'mend', seconds: 7, turn: 90 },
          ...carries('coil', [NORTH_WEST, on(-5, -9.9)]),
          { act: 'stand', seconds: 3, turn: 0, with: 'coil' },
        ],
      },
      { from: 19, there: [on(-5, -9.9), up(-5, -12.8), CABIN], with: 'coil', away: true },
    ],
  },
  {
    // The other way about, and quicker, and has never yet said good morning.
    id: 'felt-second',
    town: 'godsdeep',
    speed: 1,
    look: look({
      build: 'slim',
      skin: 0x8a5a3c,
      hairStyle: 'bun',
      hair: 0x26303c,
      top: 0xc8a050,
      bottom: 0x5e4a38,
    }),
    day: [
      { from: 0, there: [CABIN], away: true },
      {
        from: 7,
        there: [...DOWN],
        round: [
          ...carries('coil', [NORTH_WEST, WEST, BY_WINCH, SOUTH_WEST]),
          { act: 'look', seconds: 5, turn: 90, with: 'coil' },
          ...carries('coil', [BY_WINCH, WEST, NORTH_WEST, on(-5, -9.9)]),
        ],
      },
      { from: 20, there: [on(-5, -9.9), up(-5, -12.8), CABIN], away: true },
    ],
  },
  {
    // From the boats to the hole with a new one, and back with an old one. They look the same.
    id: 'felt-third',
    town: 'godsdeep',
    speed: 0.8,
    look: look({
      build: 'sturdy',
      hairStyle: 'short',
      hair: 0xa05c30,
      top: 0x7c4c50,
      bottom: 0x2f3a52,
    }),
    day: [
      { from: 0, there: [GANGWAY], away: true },
      {
        from: 6.5,
        there: [on(4, 15)],
        with: 'coil',
        round: [
          ...carries('coil', [SOUTH_EAST, SOUTH]),
          { act: 'mend', seconds: 8, turn: 180 },
          ...carries('coil', [SOUTH_EAST, on(4, 15), GANGWAY]),
          { act: 'stand', seconds: 5, turn: 0 },
          ...carries('coil', [on(4, 15)]),
        ],
      },
      { from: 18.5, there: [GANGWAY], with: 'coil', away: true },
    ],
  },
  {
    // Along the east side, on tiptoe, though the slippers would do.
    id: 'felt-fourth',
    town: 'godsdeep',
    speed: 0.9,
    look: look({
      build: 'lean',
      skin: 0xe0b088,
      hairStyle: 'bob',
      hair: 0xd8d4cc,
      top: 0x7ca098,
      bottom: 0x47586c,
    }),
    day: [
      { from: 0, there: [GANGWAY], away: true },
      {
        from: 8,
        there: [...ROUND_BENCH, EAST],
        with: 'coil',
        round: [
          ...carries('coil', [NORTH_EAST]),
          { act: 'look', seconds: 6, turn: -90, with: 'coil' },
          ...carries('coil', [EAST]),
          { act: 'stand', seconds: 4, turn: 200 },
        ],
      },
      { from: 21, there: [...[...ROUND_BENCH].reverse(), GANGWAY], with: 'coil', away: true },
    ],
  },
  {
    // The night: two, and between them they feel each of the lines once.
    id: 'felt-fifth',
    town: 'godsdeep',
    speed: 0.7,
    look: look({
      build: 'round',
      hairStyle: 'topknot',
      hair: 0x5e4230,
      top: 0x2f3a52,
      bottom: 0x26303c,
      hat: 'beanie',
      hatColor: 0xb8b0a0,
    }),
    day: [
      { from: 0, there: [NORTH_WEST], round: nightRound() },
      { from: 5, there: [on(-5, -9.9), up(-5, -12.8), CABIN], away: true },
      { from: 20.5, there: [...DOWN, NORTH_WEST], round: nightRound() },
    ],
  },
  {
    id: 'felt-sixth',
    town: 'godsdeep',
    speed: 0.6,
    spare: true,
    look: look({
      build: 'slim',
      skin: 0xc4905e,
      hairStyle: 'short',
      hair: 0x26303c,
      top: 0x8c7898,
      bottom: 0x3c4458,
    }),
    day: [
      { from: 0, there: [NORTH], round: eastRound() },
      { from: 5.5, there: [NORTH, on(7, -9.9), up(7, -12.8)], away: true },
      { from: 21, there: [up(7, -12.8), on(7, -9.9)], round: eastRound() },
    ],
  },
];

function nightRound(): WalkerLeg[] {
  return [
    ...carries('coil', [WEST]),
    { act: 'mend', seconds: 9, turn: 90 },
    ...carries('coil', [BY_WINCH, SOUTH_WEST]),
    { act: 'look', seconds: 8, turn: 90 },
    ...carries('coil', [BY_WINCH, WEST, NORTH_WEST]),
  ];
}

function eastRound(): WalkerLeg[] {
  return [
    ...carries('coil', [NORTH]),
    { act: 'look', seconds: 9, turn: 0 },
    ...carries('coil', [on(-2, -9.9)]),
    { act: 'mend', seconds: 7, turn: 0 },
  ];
}
