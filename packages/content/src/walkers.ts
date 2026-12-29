import { CHOIR_FOLLOWERS, CHOIR_WALKERS } from './choirWalkers.ts';
import { CORAL_FOLLOWERS, CORAL_WALKERS } from './coralWalkers.ts';
import { DANGLES_WALKERS } from './danglesTown.ts';
import { FEN_FOLLOWERS, FEN_WALKERS } from './fenWalkers.ts';
import { FROST_WALKERS } from './frostWalkers.ts';
import { GODSDEEP_WALKERS } from './godsdeepWalkers.ts';
import { JAW_FOLLOWERS, JAW_WALKERS } from './jawWalkers.ts';
import { LOOKS } from './looks.ts';
import { DECK, LAWN } from './maps/rows.ts';
import { BELOW_AT } from './places/choir/at.ts';
import { ABOVE_AT } from './places/dangles/at.ts';
import type { TownId } from './postTypes.ts';
import { STORM_FOLLOWERS, STORM_WALKERS } from './stormWalkers.ts';
import type { Follower, Walker, WalkerLeg, WalkerSpot } from './townTypes.ts';
import type { CharacterLook } from './types.ts';

/**
 * People who go about their day (task 5.115.1). They say nothing: whoever
 * speaks stays where they are, by the owner's choice. Where each of them is
 * follows from the hour, by `packages/shared/src/walkers.ts`, so all pages
 * agree with nothing sent. A game hour is a minute, and somebody at 1.2 m/s
 * goes about 70 m in one.
 *
 * To add one: a look out of what players wear, a speed, and the parts of their
 * day. Write their ways along where a player can walk: a test walks them all.
 * They go through doors by being `away` once they stand before one.
 */

const look = (change: Partial<CharacterLook>): CharacterLook => ({
  ...LOOKS.starting,
  hat: 'none',
  back: 'none',
  ...change,
});

const to = (x: number, z: number, y?: number): WalkerSpot => (y === undefined ? [x, z] : [x, z, y]);
const back = (way: readonly WalkerSpot[]): WalkerSpot[] => [...way].reverse();
const walks = (way: readonly WalkerSpot[], thing?: WalkerLeg['with']): WalkerLeg[] =>
  way.map((spot) => ({ to: spot, ...(thing && { with: thing }) }));

/** The doors of the houses they live in, a step before each. */
const DOORS = {
  /** The tall house north of the green, by the harbour lane. */
  harbourLane: to(26.2, -15, LAWN),
  /** The cottage at the end of the lane. */
  cottage: to(16.8, -31.4, LAWN),
  /** The Spare Blanket, where three have a bed, and the bakery on the lane. */
  inn: to(28.5, -30.8, LAWN),
  bakery: to(18.2, -24.4, LAWN),
} as const;

/** From the inn over the green to the harbour lane, and to the guild square. */
const FROM_INN = [to(24.6, -30.4), to(20, -28.6), to(20.4, -18), to(21.2, -11)] as const;
const TO_SQUARE = [to(10, -11), to(3, -10.6)] as const;

/** Up the harbour lane from the cottage to the harbour's front. */
const HARBOUR_LANE = [
  to(18.6, -29.6),
  to(20.4, -18),
  to(21.2, -11),
  to(21.2, 2),
  to(21.8, 11.8),
  to(22, 20),
  to(20.4, 23.4),
] as const;

/** The same from the tall house. */
const HOME_LANE = [to(22.4, -12.8), ...HARBOUR_LANE.slice(2)] as const;

/** On from there along the harbour road, to the yard behind the fish stall. */
const GREEN_WAY = [to(17.8, 22.6), to(11, 22.4)] as const;

/** Where two sit with one net between them, between the fish stall and the harbourmaster's hut. */
const NET = { left: to(9.2, 18.3), right: to(12.1, 18.6) } as const;

const LAUNDRY_WAY = [
  to(24.6, -30.4),
  to(20, -28.6),
  to(20.4, -20.8),
  to(22.6, -21.4),
  to(24.6, -20.9),
] as const;
const DOCK_WAY = [to(20.4, 25.7), to(20.2, 28), to(20, 30.4, DECK)] as const;

const QUAY_WALKERS: readonly Walker[] = [
  {
    // Up before everybody, down the lanes with a tray, and to bed before noon.
    id: 'baker',
    town: 'lanternquay',
    speed: 1.25,
    look: look({
      build: 'round',
      face: 'rosy',
      hairStyle: 'buzz',
      hair: 0x8a8a90,
      hat: 'beret',
      hatColor: 0xf2ece0,
      hatTrim: 0xf2ece0,
      topStyle: 'waistcoat',
      top: 0xe6d8b8,
      topTrim: 0xf2ece0,
      bottomStyle: 'wide',
      bottom: 0xc8b07a,
      shoes: 0x5e4230,
    }),
    day: [
      { from: 0, there: [DOORS.bakery], away: true },
      {
        from: 4.6,
        there: [to(19.8, -24), to(20.4, -18), to(18.9, -15.7)],
        with: 'tray',
        round: [
          { act: 'offer', seconds: 6, turn: 0, with: 'tray' },
          ...walks([to(21.2, -11), to(10, -11), to(1, -9.4), to(-1.2, -1.2)], 'tray'),
          { act: 'offer', seconds: 6, turn: -90, with: 'tray' },
          ...walks([to(0, 9), to(0, 19), to(2, 22.6)], 'tray'),
          { act: 'offer', seconds: 6, turn: 120, with: 'tray' },
          ...walks([to(11, 22.6), to(17.8, 22.6), to(20.2, 25)], 'tray'),
          { act: 'offer', seconds: 7, turn: 40, with: 'tray' },
          ...walks([to(22, 20), to(21.8, 11.8), to(21.2, 2), to(21.2, -11)], 'tray'),
        ],
      },
      {
        from: 9.2,
        there: [to(20.4, -18), to(19.8, -24), DOORS.bakery],
        away: true,
      },
      { from: 16.5, there: [to(18.6, -26.8)], rests: { act: 'look', turn: 60 } },
      { from: 18.4, there: [DOORS.bakery], away: true },
    ],
  },
  {
    // Sweeps the market street. The leaves are of another opinion.
    id: 'sweeper',
    town: 'lanternquay',
    speed: 0.95,
    look: look({
      build: 'lean',
      skin: 0x8a5a3a,
      face: 'stern',
      hairStyle: 'short',
      hair: 0xd8d4cc,
      beard: 'short',
      hat: 'flatcap',
      hatColor: 0x47708c,
      topStyle: 'longcoat',
      top: 0x2f7052,
      topTrim: 0xd8a838,
      bottom: 0x3a2c24,
      shoeStyle: 'boots',
    }),
    day: [
      { from: 0, there: [DOORS.inn], away: true },
      {
        from: 6.6,
        there: [...FROM_INN, ...TO_SQUARE, to(0.4, -7)],
        with: 'broom',
        round: [
          { act: 'sweep', seconds: 9, turn: 20, with: 'broom' },
          ...walks([to(1.4, -4.4)], 'broom'),
          { act: 'sweep', seconds: 11, turn: -20, with: 'broom' },
          ...walks([to(-0.6, 0.6)], 'broom'),
          { act: 'sweep', seconds: 9, turn: 30, with: 'broom' },
          ...walks([to(0.4, 5.4), to(-1, 9.6)], 'broom'),
          { act: 'sweep', seconds: 12, turn: -60, with: 'broom' },
          // He turns round. They are all behind him.
          { act: 'look', seconds: 5, turn: 160, with: 'broom' },
          ...walks([to(1, 5.6), to(1, 0.4)], 'broom'),
          { act: 'sweep', seconds: 8, turn: 190, with: 'broom' },
        ],
      },
      {
        from: 18.2,
        there: [...back(TO_SQUARE), ...back(FROM_INN), DOORS.inn],
        with: 'broom',
        away: true,
      },
    ],
  },
  {
    // The two who mend one net, from both its ends, and never look up.
    id: 'mender-left',
    town: 'lanternquay',
    speed: 1.1,
    look: look({
      build: 'broad',
      skin: 0xe0b088,
      hairStyle: 'none',
      beard: 'full',
      hair: 0xb8482e,
      hat: 'beanie',
      hatColor: 0x2f3a52,
      topStyle: 'jumper',
      top: 0x47708c,
      topTrim: 0xe6d8b8,
      bottomStyle: 'waders',
      bottom: 0x4a4038,
      shoeStyle: 'wellies',
    }),
    day: [
      { from: 0, there: [DOORS.cottage], away: true },
      {
        from: 7,
        there: [...HARBOUR_LANE, ...GREEN_WAY, to(9.6, 20.6), NET.left],
        rests: { act: 'mend', turn: 84, with: 'net' },
      },
      {
        from: 18.6,
        there: [to(9.6, 20.6), ...back(GREEN_WAY), ...back(HARBOUR_LANE), DOORS.cottage],
        away: true,
      },
    ],
  },
  {
    id: 'mender-right',
    town: 'lanternquay',
    speed: 1.1,
    look: look({
      build: 'broad',
      skin: 0xe0b088,
      hairStyle: 'braids',
      hair: 0xb8482e,
      hat: 'headscarf',
      hatColor: 0xb5483a,
      topStyle: 'jumper',
      top: 0x8f3a34,
      topTrim: 0xe6d8b8,
      bottomStyle: 'waders',
      bottom: 0x4a4038,
      shoeStyle: 'wellies',
    }),
    day: [
      { from: 0, there: [DOORS.harbourLane], away: true },
      {
        from: 7.4,
        there: [...HOME_LANE, ...GREEN_WAY, NET.right],
        rests: { act: 'mend', turn: -96, with: 'net' },
      },
      {
        from: 18.3,
        there: [...back(GREEN_WAY), ...back(HOME_LANE), DOORS.harbourLane],
        away: true,
      },
    ],
  },
  {
    // Runs after a gull, round and round, and for an hour at noon it is the other way about.
    id: 'runner',
    town: 'lanternquay',
    speed: 2.5,
    size: 0.68,
    look: look({
      build: 'slim',
      skin: 0xb07a50,
      face: 'grin',
      hairStyle: 'curls',
      hair: 0x2a2018,
      topStyle: 'striped',
      top: 0xd8a838,
      topTrim: 0xf2ece0,
      bottomStyle: 'shorts',
      bottom: 0x3f6fb5,
      shoeStyle: 'barefoot',
    }),
    day: [
      { from: 0, there: [DOORS.inn], away: true },
      {
        from: 8,
        there: [
          ...FROM_INN,
          ...TO_SQUARE,
          to(-1.2, -14.9),
          to(-6.4, -15.6),
          to(-10.8, -14.8),
          to(-12.4, -12.8),
        ],
        round: [
          ...walks([to(-15.6, -11.2), to(-18.4, -6.4), to(-17, -1)]),
          { act: 'hop', seconds: 2 },
          ...walks([to(-12.6, -0.6), to(-12, -7)]),
          { act: 'look', seconds: 3 },
        ],
      },
      {
        from: 18.8,
        there: [to(-6.4, -15.6), to(-1.2, -14.9), ...back(TO_SQUARE), ...back(FROM_INN), DOORS.inn],
        away: true,
      },
    ],
  },
  {
    // From the goods before the warehouse down to the boat dock, crate by crate.
    id: 'porter',
    town: 'lanternquay',
    speed: 1.2,
    spare: true,
    look: look({
      build: 'sturdy',
      skin: 0x6e4630,
      hairStyle: 'topknot',
      hair: 0x2a2018,
      hat: 'headband',
      hatColor: 0xe0823a,
      topStyle: 'tank',
      top: 0xe6d8b8,
      bottomStyle: 'rolled',
      bottom: 0x47708c,
      shoeStyle: 'sandals',
      hands: 'wraps',
      handsColor: 0xe6d8b8,
    }),
    day: [
      { from: 0, there: [DOORS.harbourLane], away: true },
      {
        from: 7.8,
        there: [...HOME_LANE, to(23.2, 24.6), to(24.4, 25.7)],
        round: [
          { act: 'lift', seconds: 3, turn: 130 },
          ...walks([...DOCK_WAY, to(20, 39.6)], 'crate'),
          { act: 'lift', seconds: 3, turn: -60 },
          { act: 'look', seconds: 4, turn: 0 },
          ...walks(back(DOCK_WAY)),
        ],
      },
      {
        from: 12.2,
        there: [...DOCK_WAY, to(20.2, 38.8)],
        rests: { act: 'look', turn: 30 },
      },
      {
        from: 13.4,
        there: [...back(DOCK_WAY), to(24.4, 25.7)],
        round: [
          { act: 'lift', seconds: 3, turn: 130 },
          ...walks([...DOCK_WAY, to(20, 39.6)], 'crate'),
          { act: 'lift', seconds: 3, turn: -60 },
          ...walks(back(DOCK_WAY)),
        ],
      },
      {
        from: 17.6,
        there: [to(23.2, 24.6), ...back(HOME_LANE), DOORS.harbourLane],
        away: true,
      },
    ],
  },
  {
    // Hangs out the sheets of the inn in the morning, four pairs of them, and has them in before the dew.
    id: 'laundress',
    town: 'lanternquay',
    speed: 1.1,
    spare: true,
    look: look({
      build: 'sturdy',
      skin: 0xf6d6b8,
      face: 'gentle',
      hairStyle: 'bun',
      hair: 0xc89a48,
      topStyle: 'tee',
      top: 0x8cc4e0,
      topTrim: 0xf2ece0,
      bottomStyle: 'longskirt',
      bottom: 0x7a4f9a,
      shoeStyle: 'clogs',
      neck: 'none',
    }),
    day: [
      { from: 0, there: [DOORS.inn], away: true },
      ...[
        { from: 8.4, home: 11.6 },
        { from: 15.8, home: 17.9 },
      ].flatMap(({ from, home }) => [
        {
          from,
          there: LAUNDRY_WAY,
          with: 'basket' as const,
          round: [
            { act: 'hang' as const, seconds: 11, turn: 180 },
            ...walks([to(26.2, -20.9)], 'basket'),
            { act: 'hang' as const, seconds: 14, turn: 180 },
            ...walks([to(27.6, -20.9)], 'basket'),
            { act: 'hang' as const, seconds: 11, turn: 180 },
            { act: 'look' as const, seconds: 5, turn: 0, with: 'basket' as const },
          ],
        },
        {
          from: home,
          there: [...back(LAUNDRY_WAY), DOORS.inn],
          with: 'basket' as const,
          away: true as const,
        },
      ]),
    ],
  },
  {
    // Fishes off the end of the boat dock while the rest are asleep, and has never been seen to catch anything.
    id: 'night-fisher',
    town: 'lanternquay',
    speed: 1.05,
    look: look({
      build: 'slim',
      skin: 0xd9a878,
      face: 'sleepy',
      hairStyle: 'long',
      hair: 0x8a8a90,
      beard: 'long',
      hat: 'rainhat',
      hatColor: 0xd8a838,
      topStyle: 'raincoat',
      top: 0xd8a838,
      topTrim: 0x5e4230,
      bottom: 0x2f3a52,
      shoeStyle: 'wellies',
      shoes: 0x2f3a52,
    }),
    day: [
      {
        from: 4.8,
        there: [to(20, 39.2), ...back(DOCK_WAY), ...back(HARBOUR_LANE), DOORS.cottage],
        with: 'rod',
        away: true,
      },
      {
        from: 18.9,
        there: [...HARBOUR_LANE, ...DOCK_WAY, to(20, 39.2), to(18.6, 39.9)],
        with: 'rod',
        rests: { act: 'fish', turn: -20, with: 'rod' },
      },
    ],
  },
];

export const WALKERS: readonly Walker[] = [
  ...QUAY_WALKERS,
  ...CORAL_WALKERS,
  ...FEN_WALKERS,
  ...JAW_WALKERS,
  ...FROST_WALKERS,
  ...STORM_WALKERS,
  ...CHOIR_WALKERS,
  ...GODSDEEP_WALKERS,
  ...DANGLES_WALKERS,
];

export const FOLLOWERS: readonly Follower[] = [
  {
    // Two seconds before the child, and at noon two seconds after.
    id: 'gull-ahead',
    town: 'lanternquay',
    model: 'gull',
    after: 'runner',
    beside: [0, 0.5],
    lags: [
      { from: 8, seconds: -1.1 },
      { from: 12, seconds: 1.2 },
      { from: 13.2, seconds: -1.1 },
    ],
  },
  {
    id: 'leaves-behind',
    town: 'lanternquay',
    model: 'walker-leaves',
    after: 'sweeper',
    beside: [-0.9, 0.2],
    lags: [{ from: 0, seconds: 0.9 }],
  },
  ...CORAL_FOLLOWERS,
  ...FEN_FOLLOWERS,
  ...JAW_FOLLOWERS,
  ...STORM_FOLLOWERS,
  ...CHOIR_FOLLOWERS,
];

/**
 * What the spots of a town's walkers are written round, and how wide they go, where it is
 * not the middle of its place in the sea: those of the Sunken Choir walk in the city below.
 */
export const WALKED_ROUND: Readonly<
  Partial<Record<TownId, { x: number; z: number; radius: number }>>
> = {
  'sunken-choir': { ...BELOW_AT, radius: 170 },
  'the-dangles': { ...ABOVE_AT, radius: 40 },
};
