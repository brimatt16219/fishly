import { LOOKS } from './looks.ts';
import { LEVEL } from './places/stormcrown/shape.ts';
import type { Follower, Walker, WalkerLeg, WalkerSpot } from './townTypes.ts';
import type { CharacterLook } from './types.ts';

/**
 * Who goes about their day in Lee Harbour, by the rules of `walkers.ts`: one who goes
 * from hook to hook along the street, one who chases a hat and is chased by it, one who
 * holds a door that has no house any more, and one who sweeps up slates.
 */

const { quay: QUAY, town: TOWN } = LEVEL;

const look = (change: Partial<CharacterLook>): CharacterLook => ({
  ...LOOKS.starting,
  hat: 'none',
  back: 'none',
  ...change,
});
const town = (x: number, z: number): WalkerSpot => [x, z, TOWN];
const quay = (x: number, z: number): WalkerSpot => [x, z, QUAY];
const holds = (seconds: number, turn: number): WalkerLeg => ({ act: 'lift', seconds, turn });
const sweeps: WalkerLeg = { act: 'sweep', seconds: 9, turn: 0, with: 'broom' };

const YELLOW = {
  topStyle: 'puffer',
  top: 0xd8a838,
  topTrim: 0x5e4230,
  bottomStyle: 'longskirt',
  bottom: 0xd8a838,
  shoeStyle: 'boots',
  hands: 'mittens',
} as const;

/** Along the street from the west end to the square. */
const STREET = [
  town(-25.6, 128.4),
  town(-22.4, 121.6),
  town(-14, 121.4),
  town(-7.6, 121.6),
  town(2, 125.6),
  town(12.4, 128),
] as const;
const runs = (way: readonly WalkerSpot[]): WalkerLeg[] => way.map((to) => ({ to }));

export const STORM_WALKERS: readonly Walker[] = [
  {
    // She has never once let go of one before she had hold of the next.
    id: 'hook-to-hook',
    town: 'stormcrown-isles',
    speed: 0.8,
    look: look({
      ...YELLOW,
      build: 'round',
      skin: 0xc4905e,
      hairStyle: 'bun',
      hair: 0xd8d4cc,
      hat: 'headscarf',
      hatColor: 0x47708c,
      handsColor: 0x47708c,
    }),
    day: [
      { from: 0, there: [town(-26.6, 128.8)], away: true },
      {
        from: 6,
        there: [town(-22.4, 126.4), town(-19, 126.6), town(-19, 129.2)],
        round: [
          holds(5, 200),
          { to: town(-14.4, 121.4) },
          { act: 'look', seconds: 4, turn: 0 },
          ...runs([town(-7.6, 121.6), town(2, 125), town(9, 120.4), town(10.4, 118.8)]),
          holds(6, 180),
          ...runs([town(2, 125), town(-7.6, 121.6), town(-14.4, 121.4), town(-19, 129.2)]),
        ],
      },
      { from: 21, there: [town(-19, 126.6), town(-22.4, 126.4), town(-26.6, 128.8)], away: true },
    ],
  },
  {
    // Out of the door at eight, and after it until dusk. The hat has the better of the corners.
    id: 'after-a-hat',
    town: 'stormcrown-isles',
    speed: 2.1,
    look: look({
      hairStyle: 'short',
      topStyle: 'puffer',
      top: 0x47708c,
      topTrim: 0xf2ece0,
      shoeStyle: 'boots',
    }),
    day: [
      { from: 0, there: [town(18.6, 108.8)], away: true },
      {
        from: 8,
        there: [town(18.8, 118), town(12.4, 128)],
        round: [
          ...runs([...STREET].reverse().slice(1)),
          { act: 'stand', seconds: 3, turn: 0 },
          { act: 'hop', seconds: 3, turn: 0 },
          ...runs(STREET.slice(1)),
          { act: 'look', seconds: 4, turn: 90 },
          { act: 'hop', seconds: 2, turn: 90 },
        ],
      },
      { from: 18.6, there: [town(18.8, 118), town(18.6, 108.8)], away: true },
    ],
  },
  {
    // The house went in the spring. He was holding the door at the time.
    id: 'keeps-the-door',
    town: 'stormcrown-isles',
    speed: 0.9,
    look: look({
      ...YELLOW,
      face: 'stern',
      hairStyle: 'short',
      hair: 0xd8d4cc,
      bottomStyle: LOOKS.starting.bottomStyle,
      bottom: 0x5e4230,
      handsColor: 0x5e4230,
    }),
    day: [
      { from: 0, there: [town(-34.6, 105.6)], rests: { act: 'lift', turn: 210 } },
      // He stretches his legs at noon, and is back before anybody could have knocked.
      { from: 12, there: [town(-30.6, 111.6)], rests: { act: 'look', turn: 150 } },
      { from: 13, there: [town(-34.6, 105.6)], rests: { act: 'lift', turn: 210 } },
    ],
  },
  {
    // What the wind takes off the roofs, she sweeps to the wall.
    id: 'slate-sweeper',
    town: 'stormcrown-isles',
    speed: 0.9,
    spare: true,
    look: look({
      build: 'round',
      skin: 0xc4905e,
      hairStyle: 'bun',
      hair: 0x5e4230,
      topStyle: 'puffer',
      top: 0x5e4230,
      topTrim: 0xd8a838,
      bottomStyle: 'longskirt',
      bottom: 0x47708c,
      shoeStyle: 'boots',
    }),
    day: [
      { from: 0, there: [quay(-26, 156)], away: true },
      {
        from: 7,
        there: [quay(-16, 155.4)],
        with: 'broom',
        round: [
          sweeps,
          { to: quay(-6, 155.6), with: 'broom' },
          sweeps,
          { to: quay(4, 155.4), with: 'broom' },
          { act: 'look', seconds: 5, turn: 20, with: 'broom' },
          { to: quay(-16, 155.4), with: 'broom' },
        ],
      },
      { from: 19, there: [quay(-26, 156)], with: 'broom', away: true },
    ],
  },
];

export const STORM_FOLLOWERS: readonly Follower[] = [
  {
    // Always two steps ahead. In the afternoon it is behind him, and he has not noticed.
    id: 'the-hat',
    town: 'stormcrown-isles',
    model: 'walker-hat',
    after: 'after-a-hat',
    beside: [0.5, 0.3],
    lags: [
      { from: 8, seconds: -1.1 },
      { from: 14, seconds: 1.4 },
      { from: 16, seconds: -1.1 },
    ],
  },
];
