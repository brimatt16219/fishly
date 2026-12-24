import { LOOKS } from './looks.ts';
import { LEVEL } from './places/frostspireReach/at.ts';
import type { Walker, WalkerLeg, WalkerSpot } from './townTypes.ts';
import type { CharacterLook } from './types.ts';

/**
 * Who goes about their day on Frostspire Reach (task 5.115.3), by the rules of
 * `walkers.ts`: one who sweeps the snow back where it came from, and two
 * children out on the lake with one skate each.
 */

const { welt: WELT, top: TOP } = LEVEL;
/** What one stands on out on the lake. */
const ICE = TOP + 0.06;

const look = (change: Partial<CharacterLook>): CharacterLook => ({
  ...LOOKS.starting,
  hat: 'none',
  back: 'none',
  ...change,
});
const welt = (x: number, z: number): WalkerSpot => [x, z, WELT];

const sweeps = (turn: number): WalkerLeg => ({ act: 'sweep', seconds: 9, turn, with: 'broom' });

/** A ring on the ice, in so many corners, begun at an angle and gone round one way or the other. */
const CORNERS = 14;
const ring = (x: number, z: number, wide: number, deep: number, turns: 1 | -1): WalkerSpot[] =>
  Array.from({ length: CORNERS }, (_, i): WalkerSpot => {
    const a = turns * ((i + 1) / CORNERS) * Math.PI * 2;
    const spot = (n: number): number => Math.round(n * 100) / 100;
    return [spot(x + Math.sin(a) * wide), spot(z - Math.cos(a) * deep), ICE];
  });
const skates = (way: readonly WalkerSpot[]): WalkerLeg[] => way.map((spot) => ({ to: spot }));

const LAKE = { x: -56, z: 38 } as const;
const BANK: WalkerSpot = [-52, 12, TOP];

export const FROST_WALKERS: readonly Walker[] = [
  {
    // Sweeps the snow off the welt until noon, and back until the evening. It is only fair.
    id: 'snow-sweeper',
    town: 'frostspire-reach',
    speed: 0.9,
    look: look({
      build: 'round',
      skin: 0xc4905e,
      face: 'stern',
      hairStyle: 'bun',
      hair: 0xd8d4cc,
      hat: 'headscarf',
      hatColor: 0xb5483a,
      topStyle: 'puffer',
      top: 0x47708c,
      topTrim: 0xf2ece0,
      bottomStyle: 'longskirt',
      bottom: 0x5e4230,
      shoeStyle: 'boots',
      hands: 'mittens',
      handsColor: 0xb5483a,
    }),
    day: [
      { from: 0, there: [welt(131.2, 58.2)], away: true },
      {
        from: 6.8,
        there: [welt(127.75, 63.75), welt(127.4, 64.6)],
        round: [
          sweeps(45),
          { to: welt(123.4, 66.4), with: 'broom' },
          sweeps(45),
          { to: welt(119.6, 66), with: 'broom' },
          sweeps(45),
          { act: 'look', seconds: 4, turn: 45, with: 'broom' },
        ],
        with: 'broom',
        rests: { act: 'sweep', turn: 45, with: 'broom' },
      },
      {
        from: 12.4,
        round: [
          sweeps(-135),
          { to: welt(123.4, 66.4), with: 'broom' },
          sweeps(-135),
          { to: welt(119.6, 66), with: 'broom' },
          sweeps(-135),
          { act: 'look', seconds: 4, turn: 45, with: 'broom' },
        ],
        rests: { act: 'sweep', turn: -135, with: 'broom' },
      },
      { from: 19, there: [welt(127.75, 63.75), welt(131.2, 58.2)], with: 'broom', away: true },
    ],
  },
  {
    // Has the left one, and goes round to the left.
    id: 'skate-left',
    town: 'frostspire-reach',
    speed: 2.4,
    size: 0.7,
    glides: true,
    look: look({
      build: 'slim',
      skin: 0xf0c8a0,
      face: 'grin',
      hairStyle: 'pigtails',
      hair: 0xe2c878,
      hat: 'beanie',
      hatColor: 0xe0823a,
      topStyle: 'puffer',
      top: 0xe0823a,
      topTrim: 0xf2ece0,
      bottom: 0x47708c,
      shoeStyle: 'boots',
      neck: 'longscarf',
      neckColor: 0x3fa89a,
      hands: 'mittens',
    }),
    day: [
      { from: 0, there: [BANK], away: true },
      {
        from: 8.4,
        there: [
          [-54, 20, ICE],
          [LAKE.x, LAKE.z - 11, ICE],
        ],
        round: skates(ring(LAKE.x, LAKE.z, 7, 11, 1)),
        rests: { act: 'look' },
      },
      { from: 18.2, there: [[-54, 20, ICE], BANK], away: true },
    ],
  },
  {
    // Has the right one. They meet twice in each round, and nobody has thought of swapping.
    id: 'skate-right',
    town: 'frostspire-reach',
    speed: 2.3,
    size: 0.66,
    glides: true,
    look: look({
      build: 'round',
      skin: 0x8a5a3a,
      face: 'bright',
      hairStyle: 'afro',
      hair: 0x2a2018,
      hat: 'headband',
      hatColor: 0x6a4f7a,
      topStyle: 'puffer',
      top: 0x6a4f7a,
      topTrim: 0xe2c878,
      bottom: 0x3a2c24,
      shoeStyle: 'boots',
      hands: 'mittens',
    }),
    day: [
      { from: 0, there: [BANK], away: true },
      {
        from: 8.5,
        there: [
          [-54, 20, ICE],
          [LAKE.x, LAKE.z - 9.4, ICE],
        ],
        round: skates(ring(LAKE.x, LAKE.z, 5.4, 9.4, -1)),
        rests: { act: 'look' },
      },
      { from: 18.1, there: [[-54, 20, ICE], BANK], away: true },
    ],
  },
];
