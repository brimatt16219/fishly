import { LOOKS } from './looks.ts';
import { STEPS } from './maps/coralSteps.ts';
import { LINES, SHORT_TABLE, STOOL } from './maps/coralTownThings.ts';
import type { Follower, Walker, WalkerLeg, WalkerSpot } from './townTypes.ts';
import type { CharacterLook } from './types.ts';
import { WORLD_RULES } from './world.ts';

/**
 * Who goes about their day on Coral Steps (task 5.115.2), by the rules of
 * `walkers.ts`: one who carries water up the stair and one who carries it down,
 * three who hang out washing one below the other, a gardener with a snail on a
 * lead, and two old men at a table with one short leg.
 */

const { step1: ONE, step2: TWO, step3: THREE, summit: TOP } = STEPS;
/** Seconds in a game hour. */
const HOUR = WORLD_RULES.dayLengthSeconds / 24;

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
const metres = (way: readonly WalkerSpot[]): number =>
  way.reduce((sum, [x, z], i) => {
    const before = way[i - 1];
    return before ? sum + Math.hypot(x - before[0], z - before[1]) : sum;
  }, 0);

/** A step before the doors of the homes in the risers they live in. */
const DOORS = {
  first: to(-13.4, 3.4, ONE),
  east: to(25.4, 3.1, ONE),
  farEast: to(27.7, 3.1, ONE),
  second: to(-21.95, -8.1, TWO),
  secondEast: to(13.9, -7.6, TWO),
  third: to(-8.75, -17.8, THREE),
} as const;

// ---------------------------------------------------------------- the water

/** Over one of the humped bridges, from its east end to its west. */
const bridge = (x: number, z: number, y: number): WalkerSpot[] => [
  to(x + 1.9, z, y),
  to(x + 0.9, z, y + 0.45),
  to(x, z, y + 0.62),
  to(x - 0.9, z, y + 0.45),
  to(x - 1.9, z, y),
];

/** From the pool of the village to the second step, up to where the two of them meet. */
const LOW_WAY = [
  to(12.5, 8.3, ONE),
  to(17.4, 8.2, ONE),
  to(20, 6.4, ONE),
  to(20, 5.7, ONE),
  to(20, 0.8, TWO),
  to(19.4, -4.2, TWO),
  ...bridge(6.5, -4.95, TWO),
  to(2, -4.95, TWO),
] as const;
/** From there to the spring at the top. */
const HIGH_WAY = [
  to(-4.6, -4.95, TWO),
  to(-6.6, -3.7, TWO),
  to(-9.2, -3.9, TWO),
  to(-10, -5, TWO),
  to(-10, -9.9, THREE),
  to(-9.4, -11.6, THREE),
  to(-9.2, -14.8, THREE),
  to(3.4, -15.35, THREE),
  ...back(bridge(6, -15.35, THREE)),
  to(12.8, -15.4, THREE),
  to(13.2, -15, THREE),
  to(13.2, -14.2, THREE),
  to(13.6, -13.6, THREE),
  to(15, -13.5, THREE),
  to(15, -14.7, THREE),
  to(15, -19.5, TOP),
  to(15, -20.2, TOP),
  to(13.6, -20, TOP),
  to(10.4, -20, TOP),
] as const;
/** Where each stops for a nod: whoever goes up keeps to the south, and whoever comes down to the north. */
const MEET_UP = to(-0.4, -4.55, TWO);
const MEET_DOWN = to(-1.9, -5.4, TWO);

const CARRY = 1.15;
const NODS = 1.8;
const POURS = 7;

const UP = {
  first: [...LOW_WAY, MEET_UP],
  second: [MEET_UP, ...HIGH_WAY],
} as const;
const DOWN = {
  first: [...back(HIGH_WAY), MEET_DOWN],
  second: [MEET_DOWN, ...back(LOW_WAY)],
} as const;
const takes = (way: readonly WalkerSpot[]): number => metres(way) / CARRY;

/**
 * How long one stands at the pool below, so that they meet at the same spot each
 * time, on the way there and on the way back: the way from it to the top is longer.
 */
const FILLS = POURS + takes(UP.second) + takes(DOWN.first) - takes(DOWN.second) - takes(UP.first);
/** So much later than the one at the top does the one at the pool set out, in hours. */
const LATER = (takes(DOWN.first) - takes(UP.first)) / HOUR;

const NOD: WalkerLeg = { act: 'nod', seconds: NODS, with: 'yoke' };
const CLIMB: readonly WalkerLeg[] = [
  ...walks(UP.first.slice(1), 'yoke'),
  NOD,
  ...walks(UP.second.slice(1), 'yoke'),
];
const DESCENT: readonly WalkerLeg[] = [
  ...walks(DOWN.first.slice(1), 'yoke'),
  NOD,
  ...walks(DOWN.second.slice(1), 'yoke'),
];
const AT_TOP: WalkerLeg = { act: 'lift', seconds: POURS, turn: -120, with: 'yoke' };
const AT_POOL: readonly WalkerLeg[] = [
  { act: 'lift', seconds: 4, turn: -90, with: 'yoke' },
  { act: 'look', seconds: FILLS - 4, turn: -60, with: 'yoke' },
];

/** The hours between which they carry it. */
const CARRIES = { from: 6.6, until: 18.4 } as const;

// ---------------------------------------------------------------- the washing

/** Two who hang washing begin beside their basket and work along the line. */
const hangs = (x: number, z: number, turn: number, seconds: number): WalkerLeg[] => [
  { act: 'hang', seconds, turn },
  ...walks([to(x + 1.2, z)], 'basket'),
  { act: 'hang', seconds, turn },
  { act: 'look', seconds: 4, turn: turn === 0 ? 20 : 200, with: 'basket' },
];

const THIRD_WAY = [
  to(-8.7, -14.6),
  to(-8.3, LINES.third.z - 0.9),
  to(-7.4, LINES.third.z - 0.9),
] as const;
const SECOND_WAY = [
  to(-21.7, -5.4),
  to(-15.4, -5.3),
  to(-12.7, -3.8),
  to(-9.2, -3.2),
  to(-6, -3.4),
  to(-6, -5.5),
  to(-7.3, LINES.secondFoot.z + 1),
] as const;
const FIRST_WAY = [to(-11.9, 4.5), to(-8.9, LINES.first.z + 1.1)] as const;

export const CORAL_WALKERS: readonly Walker[] = [
  {
    // Carries water up to the spring, where it comes from.
    id: 'water-up',
    town: 'coral-steps',
    speed: CARRY,
    look: look({
      build: 'broad',
      skin: 0x8a5a3a,
      hairStyle: 'buzz',
      hair: 0x2a2018,
      beard: 'short',
      hat: 'headband',
      hatColor: 0xb5483a,
      topStyle: 'tank',
      top: 0xf2ece0,
      bottomStyle: 'rolled',
      bottom: 0x47708c,
      shoeStyle: 'sandals',
    }),
    day: [
      { from: 0, there: [DOORS.secondEast], away: true },
      {
        from: 4.9,
        there: [to(14, -5.6, TWO), to(19.4, -4.2, TWO), ...back(LOW_WAY.slice(0, 5))],
        with: 'yoke',
        rests: { act: 'look', turn: -60, with: 'yoke' },
      },
      { from: CARRIES.from + LATER, round: [...CLIMB, AT_TOP, ...DESCENT, ...AT_POOL] },
      {
        from: CARRIES.until + LATER,
        there: [...LOW_WAY.slice(1, 5), to(19.4, -4.2, TWO), to(14, -5.6, TWO), DOORS.secondEast],
        with: 'yoke',
        away: true,
      },
    ],
  },
  {
    // Fetches fresh water from the spring down to the pool, where it was going anyway.
    id: 'water-down',
    town: 'coral-steps',
    speed: CARRY,
    look: look({
      build: 'broad',
      skin: 0xc4905e,
      hairStyle: 'topknot',
      hair: 0x7a2f28,
      hat: 'headband',
      hatColor: 0x47708c,
      topStyle: 'tank',
      top: 0xb5483a,
      bottomStyle: 'rolled',
      bottom: 0xc8b07a,
      shoeStyle: 'sandals',
    }),
    day: [
      { from: 0, there: [DOORS.third], away: true },
      {
        from: 5,
        there: [to(-8.7, -15.4, THREE), ...HIGH_WAY.slice(7)],
        with: 'yoke',
        rests: { act: 'look', turn: -120, with: 'yoke' },
      },
      { from: CARRIES.from, round: [...DESCENT, ...AT_POOL, ...CLIMB, AT_TOP] },
      {
        from: CARRIES.until,
        there: [...back(HIGH_WAY.slice(7)), to(-8.7, -15.4, THREE), DOORS.third],
        with: 'yoke',
        away: true,
      },
    ],
  },
  {
    // The first of the three who hang washing. Nothing has ever dripped on her.
    id: 'washing-third',
    town: 'coral-steps',
    speed: 1.05,
    look: look({
      build: 'round',
      skin: 0xf0c8a0,
      face: 'grin',
      hairStyle: 'bun',
      hair: 0xe2c878,
      hat: 'headscarf',
      hatColor: 0xd8a838,
      topStyle: 'sundress',
      top: 0xd8a838,
      topTrim: 0xf2ece0,
      shoeStyle: 'clogs',
    }),
    day: [
      { from: 0, there: [DOORS.third], away: true },
      {
        from: 7.6,
        there: THIRD_WAY,
        with: 'basket',
        round: hangs(-7.4, LINES.third.z - 0.9, 0, 15),
      },
      { from: 12.1, there: [...back(THIRD_WAY), DOORS.third], with: 'basket', away: true },
      {
        from: 14.2,
        there: THIRD_WAY,
        with: 'basket',
        round: hangs(-7.4, LINES.third.z - 0.9, 0, 15),
      },
      { from: 17.7, there: [...back(THIRD_WAY), DOORS.third], with: 'basket', away: true },
    ],
  },
  {
    // The second, who has a line under the first one's and another over the third's.
    id: 'washing-second',
    town: 'coral-steps',
    speed: 1.05,
    look: look({
      build: 'sturdy',
      skin: 0x6e4630,
      face: 'stern',
      hairStyle: 'braids',
      hair: 0x2a2018,
      hat: 'headscarf',
      hatColor: 0x47708c,
      topStyle: 'raincoat',
      top: 0x2f8f8a,
      topTrim: 0x2f3a52,
      bottomStyle: 'longskirt',
      bottom: 0x8f3a34,
      shoeStyle: 'clogs',
    }),
    day: [
      { from: 0, there: [DOORS.second], away: true },
      {
        from: 7.9,
        there: SECOND_WAY,
        with: 'basket',
        round: [
          ...hangs(-7.3, LINES.secondFoot.z + 1, 180, 10),
          ...walks([to(-6, -5.5), to(-6, -3.4), to(-9.2, LINES.secondEdge.z - 0.9)], 'basket'),
          ...hangs(-9.2, LINES.secondEdge.z - 0.9, 0, 10),
          ...walks([to(-6, -3.4), to(-6, -5.5)], 'basket'),
        ],
      },
      { from: 17.2, there: [...back(SECOND_WAY), DOORS.second], with: 'basket', away: true },
    ],
  },
  {
    // The third, who has got herself a hat for it.
    id: 'washing-first',
    town: 'coral-steps',
    speed: 1.05,
    look: look({
      build: 'round',
      skin: 0xe0b088,
      face: 'sleepy',
      hairStyle: 'bun',
      hair: 0x8a8a90,
      hat: 'rainhat',
      hatColor: 0xd8a838,
      topStyle: 'raincoat',
      top: 0xd8a838,
      topTrim: 0x5e4230,
      bottomStyle: 'longskirt',
      bottom: 0x7a4f9a,
      shoeStyle: 'wellies',
    }),
    day: [
      { from: 0, there: [DOORS.first], away: true },
      {
        from: 8.2,
        there: FIRST_WAY,
        with: 'basket',
        round: hangs(-8.9, LINES.first.z + 1.1, 180, 13),
      },
      { from: 12.4, there: [...back(FIRST_WAY), DOORS.first], with: 'basket', away: true },
      {
        from: 13.8,
        there: FIRST_WAY,
        with: 'basket',
        round: hangs(-8.9, LINES.first.z + 1.1, 180, 13),
      },
      { from: 18.1, there: [...back(FIRST_WAY), DOORS.first], with: 'basket', away: true },
    ],
  },
  {
    // Takes the snail out. It is the snail that says how fast.
    id: 'gardener',
    town: 'coral-steps',
    speed: 0.5,
    look: look({
      build: 'slim',
      skin: 0xf6d6b8,
      face: 'gentle',
      hairStyle: 'none',
      hair: 0xd8d4cc,
      beard: 'long',
      hat: 'straw',
      hatColor: 0xe2c878,
      topStyle: 'checked',
      top: 0x4f8f45,
      topTrim: 0xe6d8b8,
      bottomStyle: 'overalls',
      bottom: 0x3f6fb5,
      shoeStyle: 'wellies',
      hands: 'gloves',
      handsColor: 0xe0823a,
    }),
    day: [
      { from: 0, there: [DOORS.third], away: true },
      {
        from: 6.4,
        there: [to(-11, -15), to(-11.6, -12.5), to(-14, -11.6)],
        with: 'lead',
        round: [
          ...walks([to(-19.4, -11.3)], 'lead'),
          { act: 'look', seconds: 8, with: 'lead' },
          ...walks([to(-19.6, -15.4), to(-16.1, -15.4)], 'lead'),
          { act: 'look', seconds: 8, with: 'lead' },
          ...walks([to(-15.4, -13.4)], 'lead'),
        ],
      },
      {
        from: 19.1,
        there: [to(-11.6, -12.5), to(-11, -15), DOORS.third],
        with: 'lead',
        away: true,
      },
    ],
  },
  {
    // It is his turn. Whatever is on the table slides to him, so it always is.
    id: 'table-left',
    town: 'coral-steps',
    speed: 0.8,
    look: look({
      build: 'lean',
      skin: 0xf0c8a0,
      hairStyle: 'none',
      hair: 0xd8d4cc,
      beard: 'full',
      hat: 'flatcap',
      hatColor: 0x47708c,
      topStyle: 'waistcoat',
      top: 0x5e4230,
      topTrim: 0xf2ece0,
      bottom: 0x3a2c24,
      shoeStyle: 'slippers',
    }),
    day: [
      { from: 0.4, there: [to(25.35, 7), DOORS.east], away: true },
      {
        from: 8.6,
        there: [to(25.35, 7), to(SHORT_TABLE.x - STOOL, SHORT_TABLE.z)],
        rests: { act: 'play', turn: 90 },
      },
    ],
  },
  {
    // It has not been his turn since spring. He is quite happy.
    id: 'table-right',
    town: 'coral-steps',
    speed: 0.8,
    look: look({
      build: 'round',
      skin: 0x8a5a3a,
      face: 'grin',
      hairStyle: 'short',
      hair: 0xd8d4cc,
      beard: 'short',
      hat: 'beret',
      hatColor: 0x8f3a34,
      topStyle: 'jumper',
      top: 0xe6d8b8,
      topTrim: 0x8f3a34,
      bottom: 0x47708c,
      shoeStyle: 'slippers',
    }),
    day: [
      { from: 0.3, there: [to(27.45, 7), DOORS.farEast], away: true },
      {
        from: 8.8,
        there: [to(27.45, 7), to(SHORT_TABLE.x + STOOL, SHORT_TABLE.z)],
        rests: { act: 'sit', turn: -90 },
      },
    ],
  },
];

export const CORAL_FOLLOWERS: readonly Follower[] = [
  {
    // On its lead, and never yet pulled at it.
    id: 'snail',
    town: 'coral-steps',
    model: 'walker-snail',
    after: 'gardener',
    beside: [0, -0.32],
    lags: [{ from: 0, seconds: 2.4 }],
  },
];
