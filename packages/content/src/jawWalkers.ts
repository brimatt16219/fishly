import { LOOKS } from './looks.ts';
import type { Follower, Walker, WalkerLeg, WalkerSpot, WalkerThing } from './townTypes.ts';
import type { CharacterLook } from './types.ts';

/**
 * Who goes about their day on Emberjaw Caldera (task 5.115.3), by the rules of
 * `walkers.ts`: two under one ladder who want to be on opposite sides of the
 * mouth, one with a tray of hot stones, one who sweeps up the snores and one who
 * brushes the teeth, two children who jump when he breathes in, and the
 * gentleman whom none of Minna's plugs help.
 */

/** The heights of his tongue, his lip and the beach. */
const [TONGUE, LIP, SAND] = [1.7, 2.2, 0.5];

const look = (change: Partial<CharacterLook>): CharacterLook => ({
  ...LOOKS.starting,
  hat: 'none',
  back: 'none',
  ...change,
});
const to = (x: number, z: number, y = LIP): WalkerSpot => [x, z, y];
const back = (way: readonly WalkerSpot[]): WalkerSpot[] => [...way].reverse();
const walks = (way: readonly WalkerSpot[], thing?: WalkerThing): WalkerLeg[] =>
  way.map((spot) => ({ to: spot, ...(thing && { with: thing }) }));

/** Round the outside of his lip, from one corner of his mouth to the other. */
const CORNER = to(-17.6, 21);
const ROUND_THE_LIP = [
  to(-15.5, 19.5),
  to(-9, 26.4),
  to(4, 28.2),
  to(15.75, 25),
  to(16.5, 25),
  to(17.06, 24.59),
  to(24, 16.4),
  to(27, 9),
  to(27.5, 2),
  to(26.4, -8),
  to(24.3, -15.6),
] as const;

/** From the forge over the bridge and down his chin, to the beds on the beach. */
const FORGE = to(3.6, 9.2, TONGUE);
const TO_THE_BEDS = [
  to(9, 10.4, TONGUE),
  to(11.7, 11.7, TONGUE),
  to(14.9, 15),
  to(20.8, 20.8),
  to(22, 22),
  to(24.7, 24.6, SAND),
  to(20.4, 28.6, SAND),
] as const;

const sweeps = (turn: number, seconds = 8): WalkerLeg => ({
  act: 'sweep',
  seconds,
  turn,
  with: 'broom',
});

/** From Minna's tray to where the gentleman does not sleep. */
const HOME_AGAIN = [
  to(25.6, 8.6),
  to(25.6, -5),
  to(24.5, -13.75),
  to(24.75, -16.25),
  to(22, -18.75),
  to(18.6, -19.4),
] as const;

const KIDS = to(15.4, 24.4);

export const JAW_WALKERS: readonly Walker[] = [
  {
    // The one in front. The far side needs it more.
    id: 'ladder-fore',
    town: 'emberjaw-caldera',
    speed: 0.9,
    look: look({
      build: 'sturdy',
      skin: 0x6e4630,
      hairStyle: 'short',
      hair: 0x2a2018,
      hat: 'flatcap',
      hatColor: 0xb5483a,
      topStyle: 'striped',
      top: 0xe6d8b8,
      topTrim: 0xb5483a,
      bottomStyle: 'overalls',
      bottom: 0x47708c,
      shoeStyle: 'boots',
    }),
    day: [
      { from: 0, there: [CORNER], away: true },
      {
        from: 7.2,
        round: [
          ...walks(ROUND_THE_LIP, 'ladder'),
          { act: 'look', seconds: 6, with: 'ladder' },
          ...walks([...back(ROUND_THE_LIP.slice(0, -1)), CORNER], 'ladder'),
          { act: 'look', seconds: 6, with: 'ladder' },
        ],
        rests: { act: 'look', with: 'ladder' },
      },
      { from: 18.8, away: true },
    ],
  },
  {
    // Stones from the forge, for whoever is cold. Dulcie has asked for more.
    id: 'hot-stones',
    town: 'emberjaw-caldera',
    speed: 1,
    look: look({
      build: 'broad',
      skin: 0xc4905e,
      face: 'rosy',
      hairStyle: 'topknot',
      hair: 0x7a2f28,
      hat: 'headband',
      hatColor: 0xe0823a,
      topStyle: 'tank',
      top: 0x8f3a34,
      bottomStyle: 'longskirt',
      bottom: 0x3a2c24,
      shoeStyle: 'clogs',
      hands: 'mittens',
    }),
    day: [
      { from: 0, there: [FORGE], away: true },
      {
        from: 7.8,
        round: [
          ...walks(TO_THE_BEDS, 'stones'),
          { act: 'offer', seconds: 9, turn: 215, with: 'stones' },
          ...walks([...back(TO_THE_BEDS.slice(0, -1)), FORGE]),
          { act: 'lift', seconds: 8, turn: -150 },
        ],
        rests: { act: 'look' },
      },
      { from: 19.2, away: true },
    ],
  },
  {
    // Sweeps up the snores. There is always one more.
    id: 'snore-sweeper',
    town: 'emberjaw-caldera',
    speed: 0.85,
    look: look({
      build: 'round',
      skin: 0xf0c8a0,
      face: 'sleepy',
      hairStyle: 'none',
      hair: 0xd8d4cc,
      beard: 'handlebar',
      hat: 'none',
      topStyle: 'waistcoat',
      top: 0x6a4f7a,
      topTrim: 0xf2ece0,
      bottom: 0x3a2c24,
      shoeStyle: 'slippers',
    }),
    day: [
      { from: 0, there: [to(17.6, 18.8)], away: true },
      {
        from: 6.6,
        there: [to(16.8, 16.6)],
        with: 'broom',
        round: [
          sweeps(-135),
          ...walks([to(18.2, 14)], 'broom'),
          sweeps(-110),
          ...walks([to(19.2, 11.6)], 'broom'),
          sweeps(-100, 11),
          { act: 'look', seconds: 4, turn: -120, with: 'broom' },
        ],
        rests: { act: 'sweep', turn: -135, with: 'broom' },
      },
      { from: 20.2, there: [to(17.6, 18.8)], with: 'broom', away: true },
    ],
  },
  {
    // Brushes his teeth, from the outside, in small circles.
    id: 'tooth-brusher',
    town: 'emberjaw-caldera',
    speed: 0.9,
    spare: true,
    look: look({
      build: 'slim',
      skin: 0x8a5a3a,
      face: 'bright',
      hairStyle: 'bob',
      hair: 0x2a2018,
      hat: 'headscarf',
      hatColor: 0xf2ece0,
      topStyle: 'raincoat',
      top: 0xf2ece0,
      topTrim: 0x3fa89a,
      bottom: 0x3fa89a,
      shoeStyle: 'wellies',
      hands: 'gloves',
    }),
    day: [
      { from: 0, there: [to(23.9, 9.2)], away: true },
      {
        from: 7.4,
        there: [to(24.5, 8), to(24.8, 2.8)],
        with: 'broom',
        round: [
          sweeps(-90, 12),
          ...walks([to(24.8, -0.6)], 'broom'),
          sweeps(-90, 12),
          ...walks([to(23.8, -4.4)], 'broom'),
          sweeps(-90, 12),
          ...walks([to(24.8, -0.6)], 'broom'),
        ],
        rests: { act: 'sweep', turn: -90, with: 'broom' },
      },
      { from: 18.4, there: [to(24.5, 8), to(23.9, 9.2)], with: 'broom', away: true },
    ],
  },
  {
    // Jumps when he breathes in, or one is swallowed. So far it has worked.
    id: 'breath-first',
    town: 'emberjaw-caldera',
    speed: 1.6,
    size: 0.68,
    look: look({
      build: 'slim',
      skin: 0x6e4630,
      face: 'grin',
      hairStyle: 'twintails',
      hair: 0x2a2018,
      topStyle: 'dress',
      top: 0xe0823a,
      topTrim: 0xf2ece0,
      shoeStyle: 'boots',
    }),
    day: [
      { from: 0, there: [KIDS], away: true },
      { from: 8.2, there: [to(13.2, 20.6)], rests: { act: 'breath', turn: -150 } },
      { from: 12.2, there: [KIDS], away: true },
      { from: 14.1, there: [to(13.2, 20.6)], rests: { act: 'breath', turn: -150 } },
      { from: 18.9, there: [KIDS], away: true },
    ],
  },
  {
    // Jumps a little late, and has not been swallowed either. It is being discussed.
    id: 'breath-second',
    town: 'emberjaw-caldera',
    speed: 1.6,
    size: 0.62,
    look: look({
      build: 'round',
      skin: 0xf0c8a0,
      face: 'freckled',
      hairStyle: 'curls',
      hair: 0xb06a30,
      hat: 'bucket',
      hatColor: 0x47708c,
      topStyle: 'jumper',
      top: 0x47708c,
      topTrim: 0xe2c878,
      bottomStyle: 'shorts',
      bottom: 0x5e4230,
      shoeStyle: 'boots',
    }),
    day: [
      { from: 0, there: [KIDS], away: true },
      { from: 8.25, there: [to(14.6, 19.6)], rests: { act: 'breath', turn: -135 } },
      { from: 12.15, there: [KIDS], away: true },
      { from: 14.15, there: [to(14.6, 19.6)], rests: { act: 'breath', turn: -135 } },
      { from: 18.85, there: [KIDS], away: true },
    ],
  },
  {
    // Buys a box of plugs, goes home, puts them in, and hears him all the same.
    id: 'plug-gentleman',
    town: 'emberjaw-caldera',
    speed: 0.8,
    spare: true,
    look: look({
      build: 'lean',
      skin: 0xf6d6b8,
      face: 'moody',
      hairStyle: 'sideswept',
      hair: 0x8a8a90,
      beard: 'moustache',
      hat: 'nightcap',
      hatColor: 0x6f86b0,
      topStyle: 'robe',
      top: 0x6f86b0,
      topTrim: 0xf2ece0,
      shoeStyle: 'slippers',
      hands: 'none',
    }),
    day: [
      {
        from: 11.6,
        there: [...back(HOME_AGAIN.slice(0, -1)), to(20.5, 17.8)],
        rests: { act: 'nod', turn: -45 },
      },
      {
        from: 12.9,
        there: HOME_AGAIN,
        rests: { act: 'ears', turn: 20 },
      },
    ],
  },
];

export const JAW_FOLLOWERS: readonly Follower[] = [
  {
    // The one behind. The near side needs it more.
    id: 'ladder-aft',
    town: 'emberjaw-caldera',
    after: 'ladder-fore',
    look: look({
      build: 'round',
      skin: 0xe0b088,
      face: 'stern',
      hairStyle: 'bun',
      hair: 0xe2c878,
      hat: 'flatcap',
      hatColor: 0x47708c,
      topStyle: 'striped',
      top: 0xe6d8b8,
      topTrim: 0x47708c,
      bottomStyle: 'overalls',
      bottom: 0x8f3a34,
      shoeStyle: 'boots',
    }),
    beside: [-2.6, 0],
    rides: { up: 0, with: 'ladder' },
    lags: [{ from: 0, seconds: 0 }],
  },
];
