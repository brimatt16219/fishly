/**
 * What lies inside the temple of Swelter (task 5.66.3): behind each of its five
 * doors a room with one colour and one trick, which can be done in any order.
 * Each leads on to the round hall, whose wheel turns for whoever has done all
 * five; from there it is in under a root to the house of the gardener, who never
 * moved out, and down to the quarry the temple was cut from, behind its own fall.
 *
 * The outlines are in `swelterInsides.json`, which Blender builds the shells
 * from (`tools/models/place_swelter_insides.py`); the tricks are in `../temple.ts`.
 */

import type { Inside, InsideRoom, Opens, RoomShape } from '../insideTypes.ts';
import { ASKING } from '../places/swelter/asking.ts';
import { onSwelter } from '../places/swelter/at.ts';
import { RAIN_IDS, type RainId } from '../templeTypes.ts';
import shapes from './swelterInsides.json' with { type: 'json' };

const rooms = shapes.rooms as unknown as Record<string, RoomShape>;
const shapeOf = (id: string): RoomShape => {
  const shape = rooms[id];
  if (!shape) throw new Error(`There is no outline of ${id}`);
  return shape;
};

/** The floor of every one of these rooms. */
export const TEMPLE_FLOOR = 1;
const F = TEMPLE_FLOOR;

/** So far from the middle of a room, by an angle in degrees: 0 is towards +z. */
const at = (degrees: number, far: number) => {
  const angle = (degrees * Math.PI) / 180;
  return {
    x: Math.round(Math.sin(angle) * far * 100) / 100,
    z: Math.round(Math.cos(angle) * far * 100) / 100,
  };
};
const RING = [45, 135, 225, 315];
/** What one uses in the rooms, from the middle of each. The rules read them from here too. */
export const TEMPLE_SPOTS = {
  stones: [30, 90, 150, 210, 270, 330].map((angle) => at(angle, 3)),
  chain: { x: 0, z: 0 },
  plates: RING.map((angle) => at(angle, 2.6)),
  vents: RING.map((angle) => at(angle - 45, 2.4)),
  dials: RING.map((angle) => at(angle, 5.2)),
  pegs: [
    { x: 2, z: 2.6 },
    { x: 3.3, z: 0 },
    { x: 2, z: -2.6 },
    { x: -2, z: -2.6 },
    { x: -3.3, z: 0 },
  ],
  wheel: { x: 0, z: 0 },
} as const;

const DRIZZLE: InsideRoom = {
  id: 'drizzle-room',
  name: 'Drizzle',
  shape: shapeOf('drizzle-room'),
  look: {
    rules: 0x5f98a8,
    breaks: 0xf2c14e,
    wears: 'a line of small lamps over the far ledge',
    light: { color: 0xd8f0f4, strength: 1.2 },
    soft: { above: 0x9cd0d8, below: 0x3f6878, strength: 1.35 },
    lamps: 0xffd890,
    lampsLit: 0.45,
    dark: 0x08161c,
    motes: [{ colors: [0xffffff, 0xb8ecf0, 0x5f98a8], rise: -2.4, every: 6, shape: 'dot' }],
    sounds: [{ effect: 'drip', every: [5, 11] }],
  },
  things: [['asking-mat', 0, F, 4.3, 0, 0]],
  hung: [
    ['drizzle-lamps', 0, F + 0.24, -7.58, 0],
    ['rain-arch', 0, F, 5.36, 180, 0],
    ['rain-arch', 0, F, -7.56, 0, 0],
  ],
};

const DOWNPOUR: InsideRoom = {
  id: 'downpour-room',
  name: 'Downpour',
  shape: shapeOf('downpour-room'),
  // The floor is a raft. What moves is the wall (`TempleShow.ts` of the page).
  look: {
    rules: 0x2f4fa0,
    breaks: 0xf08a3c,
    wears: 'the raft one stands on',
    light: { color: 0xd4deff, strength: 1.15 },
    soft: { above: 0x7f9ae0, below: 0x2c3c80, strength: 1.4 },
    lamps: 0xffb468,
    lampsLit: 0.5,
    dark: 0x060a20,
    underfoot: 'boards',
    motes: [{ colors: [0xffffff, 0x9cb8ff, 0x4668c8], rise: -5, every: 6, shape: 'dot' }],
    sounds: [{ effect: 'gutterRuns', every: [6, 13] }],
  },
  things: [
    ['flood-chain', TEMPLE_SPOTS.chain.x, F, TEMPLE_SPOTS.chain.z, 0],
    ...TEMPLE_SPOTS.stones.map(({ x, z }, i) => ['figure-stone', x, F, z, 30 + i * 60, i] as const),
    ['asking-mat', 0, F, 3.9, 0, 1],
    ['asking-mat', 0, F, -3.9, 0, 1],
  ],
  hung: [
    ['rain-arch', 0, F, 4.56, 180, 1],
    ['rain-arch', 0, F, -4.56, 0, 1],
  ],
  blocking: { 'flood-chain': 0.7, 'figure-stone': 0.8 },
};

const STEAM: InsideRoom = {
  id: 'steam-room',
  name: 'Steam',
  shape: shapeOf('steam-room'),
  look: {
    rules: 0xb8584a,
    breaks: 0xffffff,
    wears: 'the steam, and what is written in it',
    light: { color: 0xffe0cc, strength: 1.2 },
    soft: { above: 0xf0a488, below: 0x7c3a34, strength: 1.35 },
    lamps: 0xff9a60,
    lampsLit: 0.5,
    dark: 0x1c0a08,
    motes: [{ colors: [0xffffff, 0xffe4d8, 0xe0a898], rise: 0.6, every: 3, shape: 'ring' }],
    sounds: [{ effect: 'ventSighs', every: [6, 14] }],
  },
  things: [
    ...TEMPLE_SPOTS.plates.map(({ x, z }) => ['cold-plate', x, F, z, 0] as const),
    ...TEMPLE_SPOTS.vents.map(({ x, z }, i) => ['floor-vent', x, F, z, i * 90] as const),
    ...TEMPLE_SPOTS.dials.map(({ x, z }, i) => ['figure-dial', x, F, z, 225 + i * 90] as const),
    ['asking-mat', 0, F, 4.5, 0, 2],
    ['asking-mat', 0, F, -4.5, 0, 2],
  ],
  hung: [
    ['rain-arch', 0, F, 5.36, 180, 2],
    ['rain-arch', 0, F, -5.36, 0, 2],
  ],
  blocking: { 'figure-dial': 0.9 },
};

const DEW: InsideRoom = {
  id: 'dew-room',
  name: 'Dew',
  shape: shapeOf('dew-room'),
  look: {
    rules: 0x6f9a3c,
    breaks: 0xf0a8c8,
    wears: 'the bowl that everything runs into',
    light: { color: 0xf4ffd8, strength: 1.35 },
    soft: { above: 0xc4e08c, below: 0x4c6c34, strength: 1.4 },
    lamps: 0xffb8d8,
    lampsLit: 0.45,
    dark: 0x0c1408,
    underfoot: 'grass',
    motes: [{ colors: [0xffffff, 0xe4ffb8, 0x9cc860], rise: 0.12, every: 2.4, shape: 'plus' }],
    sounds: [{ effect: 'drip', every: [7, 15] }],
  },
  things: [
    ...TEMPLE_SPOTS.pegs.map(({ x, z }, i) => ['dew-peg', x, F, z, i * 72] as const),
    ['dew-bowl', 0, F, 0, 0],
    ['asking-mat', 0, F, 4.1, 0, 3],
    ['asking-mat', 0, F, -4.1, 0, 3],
  ],
  hung: [
    ['rain-arch', 0, F, 4.96, 180, 3],
    ['rain-arch', 0, F, -4.96, 0, 3],
  ],
  blocking: { 'dew-bowl': 0.9, 'dew-peg': 0.8 },
};

const DRY: InsideRoom = {
  id: 'dry-room',
  name: 'Dry',
  shape: shapeOf('dry-room'),
  // Nearly bare, on purpose: two footprints in the dust, and time.
  look: {
    rules: 0xd8ccb0,
    breaks: 0x6fd3d6,
    wears: 'one drop, when it comes',
    light: { color: 0xfff6e0, strength: 1.4 },
    soft: { above: 0xf0e4c8, below: 0xa89878, strength: 1.35 },
    lampsLit: 0.3,
    dark: 0x18140c,
    underfoot: 'sand',
    motes: [{ colors: [0xffffff, 0xf0e4c8, 0xc8b890], rise: -0.06, every: 1.2, shape: 'dot' }],
  },
  things: [['worn-feet', 0, F, 0, 0]],
  hung: [
    ['rain-arch', 0, F, 4.96, 180, 4],
    ['rain-arch', 0, F, -4.96, 0, 4],
  ],
};

/** Where each way out of the hall lies, in degrees from its middle. */
const HALL_WAYS: Readonly<Record<RainId | 'house' | 'cave', number>> = {
  drizzle: 270,
  downpour: 225,
  steam: 180,
  dew: 135,
  dry: 90,
  house: 45,
  cave: 315,
};
const inHall = (way: keyof typeof HALL_WAYS, far: number) => at(HALL_WAYS[way], far);
const HALL_WALL = 7.16;

const HALL: InsideRoom = {
  id: 'round-hall',
  name: 'The Round Hall',
  shape: shapeOf('round-hall'),
  look: {
    rules: 0xa9603f,
    breaks: 0x4cc8c2,
    wears: 'the wheel in the middle, and the light that stands on it',
    light: { color: 0xffe8cc, strength: 1.25 },
    soft: { above: 0xe8b890, below: 0x6c4030, strength: 1.35 },
    lamps: 0x7fe8e0,
    lampsLit: 0.5,
    dark: 0x180c08,
    motes: [
      {
        colors: [0xffffff, 0xc8fff8, 0x6fd3d6],
        rise: -0.5,
        every: 3,
        shape: 'dot',
        from: { x: 0, y: 4.2, z: 0, within: 1.4 },
      },
    ],
    sounds: [{ effect: 'drip', every: [4, 10], at: { x: 0, z: 0 } }],
  },
  things: [
    ['hall-plan', 0, F, 0, 0],
    ['rain-wheel', TEMPLE_SPOTS.wheel.x, F, TEMPLE_SPOTS.wheel.z, 0],
    ['cut-block', 0, F, 5.8, 80, 1],
    ['asking-mat', inHall('house', 5.9).x, F, inHall('house', 5.9).z, 45, 5],
    ['asking-mat', inHall('cave', 5.9).x, F, inHall('cave', 5.9).z, -45, 6],
  ],
  hung: [
    ...RAIN_IDS.map(
      (id, i) =>
        [
          'rain-arch',
          inHall(id, HALL_WALL).x,
          F,
          inHall(id, HALL_WALL).z,
          HALL_WAYS[id] - 180,
          i,
        ] as const,
    ),
    ['rain-arch', inHall('house', HALL_WALL).x, F, inHall('house', HALL_WALL).z, 225, 5],
    ['rain-arch', inHall('cave', HALL_WALL).x, F, inHall('cave', HALL_WALL).z, 135, 6],
  ],
  blocking: { 'rain-wheel': 0.9, 'cut-block': 0.9 },
};

const HOUSE: InsideRoom = {
  id: 'gardener-house',
  name: "The Gardener's House",
  shape: shapeOf('gardener-house'),
  look: {
    rules: 0xd88a3c,
    breaks: 0x3f8f52,
    wears: 'the root that has come in and sat down',
    light: { color: 0xffe0b0, strength: 1.4 },
    soft: { above: 0xf4c080, below: 0x7c5030, strength: 1.35 },
    lamps: 0xffb050,
    lampsLit: 0.6,
    dark: 0x1a0f06,
    underfoot: 'boards',
    motes: [{ colors: [0xfff4d0, 0xe8c080, 0xa87c48], rise: -0.06, every: 1.8, shape: 'dot' }],
    sounds: [{ effect: 'rootCreaks', every: [9, 20], at: { x: -2.8, z: -2 } }],
  },
  things: [
    ['great-root', -3.1, F, -2, 20],
    ['potting-table', 1.9, F, -3.1, 0],
    ['gardener-bed', 3.7, F, 0.4, 90],
    ['pot-tower', -3.9, F, 1.4, 40, 0],
    ['pot-tower', 4.2, F, -2.5, 10, 1],
    ['watering-can', -1.4, F, 1.5, -30],
    ['asking-mat', 0, F, 2.3, 0, 5],
  ],
  hung: [['seed-wall', 0.6, F, -4.18, 0]],
  blocking: {
    'great-root': 0.75,
    'potting-table': 0.95,
    'gardener-bed': 0.95,
    'pot-tower': 0.8,
    'watering-can': 0.7,
  },
};

const CAVE: InsideRoom = {
  id: 'under-the-fall',
  name: 'Behind the Fall',
  shape: shapeOf('under-the-fall'),
  look: {
    rules: 0x2f5f68,
    breaks: 0xfff2cc,
    wears: 'one bare lamp on a hook',
    light: { color: 0xc8e8ec, strength: 0.95 },
    soft: { above: 0x6fa8b0, below: 0x2c4c54, strength: 1.35 },
    lamps: 0xfff0c0,
    lampsLit: 0.55,
    dark: 0x061216,
    sounds: [{ effect: 'deepDrop', every: [6, 14], at: { x: 0, z: -1 } }],
  },
  pools: [
    {
      area: 'swelter',
      habitat: 'cistern',
      pool: 'cistern',
      glow: { rim: 0x8fe3cf, deep: 0x1f6f80, light: 0xe8fffa },
      shines: [
        { x: -2.4, y: 1.4, z: -1.6 },
        { x: 2, y: 1.4, z: -1.8 },
        { x: 0, y: 1.4, z: 0.6 },
      ],
    },
  ],
  things: [
    ['bare-lamp', -5.6, F, 1.2, 0],
    ['cut-block', 5.6, F, -1.4, 20, 0],
    ['cut-block', 4.6, F, 3.6, -30, 1],
    ['cut-block', -5.4, F, -3, 50, 1],
    ['quarry-sledge', -3.6, F, 3.7, 80],
    ['asking-mat', 0, F, 4.3, 0, 6],
  ],
  hung: [
    ['quarry-tally', -0.4, F, -5.9, 0],
    ['fall-mouth', 7.3, F, 0.8, -90],
  ],
  blocking: { 'bare-lamp': 0.6, 'cut-block': 0.9, 'quarry-sledge': 0.9 },
};

const side = (
  room: string,
  [x, z, reach]: readonly [number, number, number],
  label: string,
  [standX, standZ, facing]: readonly [number, number, number],
) => ({ room, x, z, reach, label, stand: { x: standX, z: standZ, facing } });

/** Every one of the five rains let back in. */
const ALL: Opens = { rains: RAIN_IDS };

/** Each room by its rain, how far before and behind its middle its doors lie, and what its doors have to say. */
const ROOMS: Readonly<
  Record<RainId, { room: string; front: number; back: number; push: string; shut: string }>
> = {
  drizzle: {
    room: 'drizzle-room',
    front: 5,
    back: -7.1,
    push: 'Push the first door',
    shut: 'It hums. It would like to be crossed quietly first.',
  },
  downpour: {
    room: 'downpour-room',
    front: 4.2,
    back: -4.2,
    push: 'Push the second door',
    shut: 'It is under water, on the other side, by the sound of it.',
  },
  steam: {
    room: 'steam-room',
    front: 4.9,
    back: -4.9,
    push: 'Push the third door',
    shut: 'It is too hot to touch, and waits for a word.',
  },
  dew: {
    room: 'dew-room',
    front: 4.5,
    back: -4.5,
    push: 'Push the fourth door',
    shut: 'One long drop hangs from the latch, and will not fall.',
  },
  dry: {
    room: 'dry-room',
    front: 4.5,
    back: -4.5,
    push: 'Push the fifth door',
    shut: 'It is not locked. It is waiting.',
  },
};

export const SWELTER_INSIDES: readonly Inside[] = [
  {
    id: 'the-asking',
    name: 'Inside the Asking',
    of: 'swelter',
    pack: 'swelter',
    rooms: [DRIZZLE, DOWNPOUR, STEAM, DEW, DRY, HALL, HOUSE, CAVE],
    doors: [
      ...RAIN_IDS.flatMap((id, i) => {
        const { room, front, back, push, shut } = ROOMS[id];
        const { x = 0 } = ASKING.doors[i] ?? {};
        const [arrive, stand] = [inHall(id, 6.7), inHall(id, 5.2)];
        return [
          {
            id: `asking-${id}`,
            kind: 'door' as const,
            a: {
              ...onSwelter(x, ASKING.head + 0.4),
              reach: 1.5,
              label: push,
              stand: { ...onSwelter(x, ASKING.head + 1.6), facing: 0 },
            },
            b: side(room, [0, front, 0.7], 'Out into the wet', [0, front - 1.3, 180]),
          },
          {
            id: `hall-${id}`,
            kind: 'door' as const,
            opens: { rains: [id] },
            shut,
            a: side(room, [0, back, 0.7], 'On, into the hall', [0, back + 1.3, 0]),
            b: side('round-hall', [arrive.x, arrive.z, 0.7], 'Back through the room', [
              stand.x,
              stand.z,
              HALL_WAYS[id] - 180,
            ]),
          },
        ];
      }),
      {
        id: 'asking-house',
        kind: 'crawl',
        opens: ALL,
        shut: 'A root has grown right across it. It looks thirsty. It could do with all five.',
        a: side(
          'round-hall',
          [inHall('house', 6.3).x, inHall('house', 6.3).z, 1.2],
          'In under the root',
          [inHall('house', 4.8).x, inHall('house', 4.8).z, 225],
        ),
        b: side('gardener-house', [0, 2.6, 1], 'Out under the root', [0, 1.2, 180]),
      },
      {
        id: 'asking-cave',
        kind: 'stairs',
        opens: ALL,
        shut: 'Steps, and at the foot of them a slab as thick as a bed. Five holes in it, all dry.',
        a: side(
          'round-hall',
          [inHall('cave', 6.7).x, inHall('cave', 6.7).z, 0.7],
          'Down to the quarry',
          [inHall('cave', 5.2).x, inHall('cave', 5.2).z, 135],
        ),
        b: side('under-the-fall', [0, 4.7, 0.6], 'Up to the hall', [0, 3.5, 180]),
      },
      {
        // The short way for whoever comes back to fish.
        id: 'behind-the-fall',
        kind: 'crawl',
        opens: ALL,
        shut: 'Behind the water there is a wall. Behind the wall there is more water.',
        a: {
          ...onSwelter(19.4, -91.6),
          reach: 1.6,
          label: 'In behind the fall',
          stand: { ...onSwelter(20.4, -90.6), facing: 60 },
        },
        b: side('under-the-fall', [6.6, 0.8, 1], 'Out through the fall', [5.2, 0.8, -90]),
      },
    ],
  },
];
