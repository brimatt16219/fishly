import { CITY, HIGH, LOW } from './insides/choirInsides.ts';
import { LOOKS } from './looks.ts';
import { BELOW_AT } from './places/choir/at.ts';
import type { Follower, Walker, WalkerLeg, WalkerSpot, WalkerThing } from './townTypes.ts';
import type { CharacterLook } from './types.ts';

/**
 * Who goes about their day in the Sunken Choir, by the rules of `walkers.ts`: two with
 * shopping nets, a lamplighter with nothing to light, one who sees a cat shark home every
 * evening, and one who carries small bells to be cooled. Each keeps to one room, and to
 * the ground that no song brings water to. Their spots are written round the middle of the
 * city below (`WALKED_ROUND` in `walkers.ts`), and not round the Spire.
 */
const look = (change: Partial<CharacterLook>): CharacterLook => ({
  ...LOOKS.starting,
  hat: 'none',
  back: 'none',
  ...change,
});
/** Spots of one room, by its own middle. */
const within = (room: string, y: number) => {
  const { x: left, z: back } = CITY[room] ?? BELOW_AT;
  return (x: number, z: number): WalkerSpot => [left - BELOW_AT.x + x, back - BELOW_AT.z + z, y];
};
const dock = within('choir-dock', LOW);
const nave = within('choir-nave', HIGH);
const street = within('choir-streets', HIGH);
const foundry = within('choir-foundry', LOW);
const runs = (held: WalkerThing, way: readonly WalkerSpot[]): WalkerLeg[] =>
  way.map((to) => ({ to, with: held }));

/** What one wears below: tarred, tight at the neck, and a window to look out of. */
const SUIT = {
  topStyle: 'puffer',
  top: 0xd8c49c,
  topTrim: 0xc89a34,
  bottomStyle: 'waders',
  bottom: 0xb89c70,
  shoeStyle: 'boots',
  hands: 'mittens',
  handsColor: 0xc89a34,
  glasses: 'mask',
  back: 'barrel',
} as const;

export const CHOIR_WALKERS: readonly Walker[] = [
  {
    // Up to the corner for onions, and home again. There are never any onions.
    id: 'shops-in-brass',
    town: 'sunken-choir',
    speed: 0.7,
    look: look({ ...SUIT, build: 'round', hairStyle: 'bun', hair: 0xd8d4cc }),
    day: [
      { from: 0, there: [street(3.4, 28.6)], away: true },
      {
        from: 7,
        there: [street(3.4, 26)],
        with: 'basket',
        round: [
          ...runs('basket', [street(5, 19.6), street(5, 10)]),
          { act: 'look', seconds: 5, turn: 90, with: 'basket' },
          ...runs('basket', [street(6.4, 2), street(6.4, -5)]),
          { act: 'offer', seconds: 6, turn: 200, with: 'basket' },
          ...runs('basket', [street(6.4, 2), street(5, 10), street(5, 19.6)]),
        ],
      },
      { from: 20, there: [street(3.4, 28.6)], with: 'basket', away: true },
    ],
  },
  {
    // The other half of the shopping, along the aisle, who has the list.
    id: 'has-the-list',
    town: 'sunken-choir',
    speed: 0.9,
    spare: true,
    look: look({
      ...SUIT,
      build: 'lean',
      hairStyle: 'short',
      hair: 0x5e4230,
      top: 0x9cb0b8,
      bottom: 0x7c8c98,
    }),
    day: [
      { from: 0, there: [nave(1.8, 16.4)], away: true },
      {
        from: 8,
        there: [nave(1.8, 12.6)],
        with: 'crate',
        round: [
          ...runs('crate', [nave(-5, 8), nave(-6.4, 0)]),
          { act: 'look', seconds: 6, turn: -90 },
          ...runs('crate', [nave(-5.4, -6), nave(0, -8), nave(5.4, -6)]),
          { act: 'stand', seconds: 4, turn: 90 },
          ...runs('crate', [nave(3, 2)]),
        ],
      },
      { from: 19, there: [nave(1.8, 16.4)], away: true },
    ],
  },
  {
    // Up and down the high street from the afternoon on, for form's sake.
    id: 'lamplighter',
    town: 'sunken-choir',
    speed: 1,
    look: look({
      build: 'slim',
      skin: 0xc4905e,
      hairStyle: 'short',
      hair: 0x26303c,
      hat: 'tophat',
      hatColor: 0x2f3a52,
      topStyle: 'longcoat',
      top: 0x2f3a52,
      topTrim: 0xffcf58,
      bottomStyle: 'trousers',
      bottom: 0x47708c,
      shoeStyle: 'boots',
    }),
    day: [
      { from: 0, there: [street(-2.4, 28.6)], away: true },
      {
        from: 16,
        there: [street(-3, 25.6)],
        with: 'lighter',
        round: [
          { act: 'light', seconds: 7, turn: 60, with: 'lighter' },
          ...runs('lighter', [street(-5.4, 16), street(-6, 2), street(-3.4, -8)]),
          { act: 'light', seconds: 7, turn: 190, with: 'lighter' },
          { act: 'look', seconds: 4, turn: 0, with: 'lighter' },
          ...runs('lighter', [street(-6, 2), street(-5.4, 16)]),
        ],
      },
      { from: 22, there: [street(-2.4, 28.6)], with: 'lighter', away: true },
    ],
  },
  {
    // It is quite able to go home by itself. They both know it.
    id: 'sees-it-home',
    town: 'sunken-choir',
    speed: 0.8,
    look: look({ ...SUIT, build: 'broad', hairStyle: 'none', top: 0xc87c3c }),
    day: [
      { from: 0, there: [dock(2.4, -18.8)], away: true },
      {
        from: 17,
        there: [dock(2.4, -16)],
        with: 'lead',
        round: [
          ...runs('lead', [dock(1, -9.8), dock(-10.8, -8)]),
          { act: 'stand', seconds: 6, turn: 0, with: 'lead' },
          ...runs('lead', [dock(-6, -2.6), dock(6, -2.6)]),
          { act: 'look', seconds: 5, turn: 40, with: 'lead' },
          ...runs('lead', [dock(4.4, -10)]),
        ],
      },
      { from: 23.5, there: [dock(2.4, -18.8)], with: 'lead', away: true },
    ],
  },
  {
    // Small bells, one at a time, from the fire to the water, and never two that agree.
    id: 'cools-the-bells',
    town: 'sunken-choir',
    speed: 0.8,
    spare: true,
    look: look({
      build: 'sturdy',
      skin: 0x8a5a3c,
      hairStyle: 'topknot',
      hair: 0x26303c,
      topStyle: 'tee',
      top: 0x7a4c50,
      bottomStyle: 'overalls',
      bottom: 0x5e4230,
      shoeStyle: 'boots',
      hands: 'mittens',
      handsColor: 0xd8a838,
    }),
    day: [
      { from: 0, there: [foundry(16, 2)], away: true },
      {
        from: 6,
        there: [foundry(8.6, 1.4)],
        round: [
          { act: 'mend', seconds: 8, turn: 180 },
          ...runs('crate', [foundry(0.4, 1.4)]),
          { act: 'look', seconds: 7, turn: -90 },
          ...runs('crate', [foundry(0.4, 6), foundry(8.6, 6)]),
        ],
      },
      { from: 18, there: [foundry(16, 2)], away: true },
    ],
  },
];

export const CHOIR_FOLLOWERS: readonly Follower[] = [
  {
    // It goes along the bottom like a dog, a little ahead, and later a little behind.
    id: 'cat-shark',
    town: 'sunken-choir',
    model: 'walker-catshark',
    after: 'sees-it-home',
    beside: [0.2, 0.5],
    lags: [
      { from: 0, seconds: -1.2 },
      { from: 20, seconds: 1.4 },
    ],
  },
];
