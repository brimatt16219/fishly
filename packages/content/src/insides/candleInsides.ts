/**
 * The halls of Candlemouth (tasks 5.13 and 5.73.8), four of them and the Comb. They are
 * water from wall to wall, and a boat goes from one to the next (`candlemouth.ts`). Along
 * the wall of each runs a ledge, and the ledges are joined by the way of whoever snuffs
 * the candles, so that nobody is ever stuck there without a boat.
 *
 * Outlines are in `candleInsides.json`, which Blender reads too
 * (tools/models/place_candle_insides.py); who is there in `candleFolk.ts`.
 */

import type { Inside, InsideDoor, InsideRoom, RoomLook, RoomShape } from '../insideTypes.ts';
import type { Row } from '../maps/rows.ts';
import { CANDLE_DOOR, CANDLEMOUTH_AT } from '../places/candlemouth.ts';
import shapes from './candleInsides.json' with { type: 'json' };

type HallId = keyof typeof shapes.rooms;

/** How high the ledges are. */
export const CANDLE_LEDGE = shapes.rooms['candle-drip'].raised.ledge.y;
const L = CANDLE_LEDGE;

const BLOCKING = {
  'wax-pillar': 0.86,
  'wax-stub': 0.9,
  'great-candle': 0.92,
  'candle-shelf': 0.9,
  'candle-desk': 0.9,
  'wax-lump': 0.7,
  'snuffer-stool': 0.8,
  'comb-press': 0.9,
  'comb-stack': 0.8,
} as const;

/** The arch over a way for boats: `variant` is the hall behind it, by its light. */
const arch = (x: number, z: number, turn: number, variant: number): Row => [
  'candle-arch',
  x,
  0,
  z,
  turn,
  variant,
];

const hall = (
  id: HallId,
  name: string,
  habitat: string,
  glow: { rim: number; deep: number; light: number },
  look: RoomLook,
  things: readonly Row[],
): InsideRoom => ({
  id,
  name,
  shape: shapes.rooms[id] as unknown as RoomShape,
  look,
  pools: [{ area: 'candlemouth', habitat, pool: 'canal', glow, shines: [] }],
  things,
  blocking: BLOCKING,
});

const drip = hall(
  'candle-drip',
  'The Drip',
  'drip',
  { rim: 0xf0c890, deep: 0x4a2c20, light: 0xb88058 },
  {
    rules: 0xe0c090,
    breaks: 0x4a78a8,
    wears: 'the blue paint of the shelf and its glasses',
    light: { color: 0xffe2b0, strength: 0.95 },
    soft: { above: 0xd8a870, below: 0x7a5038, strength: 1.2 },
    lamps: 0xffc060,
    dark: 0x1c100a,
    motes: [{ colors: [0xffffff, 0xffe0a0, 0xe0a050], rise: 0.2, every: 1.6, shape: 'dot' }],
    sounds: [{ effect: 'waxDrip', every: [2, 6] }],
  },
  [
    arch(0, 13.2, 0, 0),
    arch(17.2, 0, 90, 1),
    arch(-17.2, 0, 270, 3),
    ['wax-pillar', -8.4, 0, 6.4, 0, 0],
    ['wax-pillar', 9.2, 0, 6.8, 80, 1],
    ['candle-shelf', -3.6, L, -12.2],
    ['candle-desk', 2.2, L, -11.7],
    ['candle-mat', 7.4, L, -11.7],
    ['candle-mat', -7, L, -11.7],
    ['wax-lump', -9.1, L, -10.4, 30, 0],
    ['wax-lump', 9.8, L, -11.8, 0, 1],
    ['candle-ring', -1.2, L, -8.4],
    ['candle-ring', 5.4, L, -8.4],
  ],
);

const stubs = hall(
  'candle-stubs',
  'The Stubs',
  'stubs',
  { rim: 0xb0a4f0, deep: 0x241a48, light: 0x7868b8 },
  {
    rules: 0x7468b0,
    breaks: 0xffc860,
    wears: 'the flames, once somebody lights them',
    light: { color: 0xd0c8ff, strength: 0.7 },
    soft: { above: 0x8878c8, below: 0x483878, strength: 1.4 },
    lamps: 0xffc860,
    dark: 0x100c20,
    motes: [{ colors: [0xffffff, 0xc8c0f0, 0x7868b0], rise: 0.5, every: 1.8, shape: 'dot' }],
    sounds: [{ effect: 'waxDrip', every: [5, 12] }],
  },
  [
    arch(-17.2, 4, 270, 0),
    arch(6, -13.2, 180, 2),
    ['wax-stub', -7, 0, -4.4, 0, 0],
    ['wax-stub', 0.4, 0, -0.6, 40, 1],
    ['wax-stub', 11, 0, -5, 80, 2],
    ['wax-stub', 10.4, 0, 5.6, 120, 0],
    ['wax-stub', 1, 0, 8.6, 200, 1],
    ['wax-stub', -10.6, 0, 9.4, 260, 2],
    ['snuffer-stool', -10.6, L, -11, 20],
    ['wax-lump', -14, L, -9.4, 60, 1],
    ['candle-mat', -15.8, L, -6.2, 0],
    ['candle-mat', -5.6, L, -11.8, 0],
  ],
);

const runs = hall(
  'candle-runs',
  'The Runs',
  'runs',
  { rim: 0xa8e8c8, deep: 0x123c38, light: 0x58a48c },
  {
    rules: 0x68b098,
    breaks: 0xf08888,
    wears: 'the wax that ran down last, and is still soft',
    light: { color: 0xd0ffe8, strength: 0.8 },
    soft: { above: 0x78c0a8, below: 0x306858, strength: 1.3 },
    lamps: 0xffb070,
    dark: 0x081814,
    motes: [{ colors: [0xffffff, 0xb8f0d8, 0x60a890], rise: -0.6, every: 2.2, shape: 'dot' }],
    sounds: [
      { effect: 'waxDrip', every: [2, 4] },
      { effect: 'waxNote', every: [6, 14] },
    ],
  },
  [
    arch(6, 13.2, 0, 1),
    arch(-17.2, -2, 270, 3),
    ['wax-pillar', 0, 0, -1.4, 0, 2],
    ['wax-pillar', -5.4, 0, 6.6, 120, 0],
    ['wax-pillar', 3, 0, -9.6, 200, 1],
    ['wax-pillar', -6.6, 0, -9.4, 40, 2],
    ['wax-pillar', -12, 0, 5.4, 300, 1],
    ['candle-mat', 15.4, L, -8.4, 0],
    ['candle-mat', 15.2, L, 5.2, 0],
  ],
);

const burn = hall(
  'candle-burn',
  'The Long Burn',
  'burn',
  { rim: 0xf0a088, deep: 0x481820, light: 0xb06850 },
  {
    rules: 0xb85848,
    breaks: 0xfff4d8,
    wears: 'the great candle',
    light: { color: 0xffd8c0, strength: 0.9 },
    soft: { above: 0xd07860, below: 0x702c30, strength: 1.25 },
    lamps: 0xfff0c0,
    dark: 0x1a080a,
    motes: [
      { colors: [0xffffff, 0xffd080, 0xf07040, 0x803020], rise: 0.9, every: 2.4, shape: 'dot' },
    ],
    sounds: [{ effect: 'waxGutter', every: [5, 13] }],
  },
  [
    arch(17.2, 4, 90, 2),
    arch(-3, 13.2, 0, 0),
    arch(-6, -13.2, 180, 4),
    ['great-candle', 5.4, 0, -2.4],
    ['seal-wall', -16.4, L, -1, 90],
    ['snuffer-stool', -12.4, L, 1.8, 100],
    ['candle-mat', -14.6, L, 5.2, 0],
    ['candle-mat', -13.8, L, -9.2, 0],
    ['wax-lump', -15.8, L, 3, 0, 1],
  ],
);

const comb = hall(
  'candle-comb',
  'The Comb',
  'comb',
  { rim: 0xffd060, deep: 0x6a3808, light: 0xd89838 },
  {
    rules: 0xe0a030,
    breaks: 0x583018,
    wears: 'the cells that are not filled yet',
    light: { color: 0xffe8a8, strength: 1.05 },
    soft: { above: 0xf0b850, below: 0x8a5018, strength: 1.3 },
    lamps: 0xffe070,
    dark: 0x201004,
    motes: [
      { colors: [0xffffff, 0xfff0a0, 0xffc040, 0xc07818], rise: 0.1, every: 3.4, shape: 'plus' },
    ],
    sounds: [{ effect: 'combHum', every: [4, 9] }],
  },
  [
    arch(0, 13.4, 0, 3),
    ['comb-press', 1, L, -11.8, 0],
    ['comb-stack', -6.8, L, -11.6, 20, 0],
    ['comb-stack', 6.8, L, -11.4, -20, 1],
    ['candle-mat', -4, L, -11.8, 0],
  ],
);

type End = readonly [room: HallId, x: number, z: number, facing: number, label: string];

/** The way of whoever snuffs the candles, from one ledge to the next. */
const crawl = (id: string, a: End, b: End): InsideDoor => {
  const side = ([room, x, z, facing, label]: End) => {
    const turn = (facing / 180) * Math.PI;
    const stand = { x: x + Math.sin(turn) * 1.1, z: z + Math.cos(turn) * 1.1, facing };
    return { room, x, z, reach: 1.3, label, stand };
  };
  return { id, kind: 'crawl', a: side(a), b: side(b) };
};

const DOOR = { x: CANDLEMOUTH_AT.x + CANDLE_DOOR.x, z: CANDLEMOUTH_AT.z + CANDLE_DOOR.z };

export const CANDLE_INSIDE: Inside = {
  id: 'inside-candlemouth',
  name: 'Candlemouth',
  of: 'candlemouth',
  pack: 'candle',
  rooms: [drip, stubs, runs, burn, comb],
  doors: [
    {
      id: 'candle-door',
      kind: 'door',
      a: {
        x: DOOR.x,
        z: DOOR.z + 0.7,
        reach: 1.6,
        label: 'In by the small door',
        stand: { x: DOOR.x, z: DOOR.z + 2, facing: 0 },
      },
      b: {
        room: 'candle-drip',
        x: 7.4,
        z: -12.2,
        reach: 0.9,
        label: 'Out to the landing',
        stand: { x: 7.4, z: -10.2, facing: 0 },
      },
    },
    crawl(
      'snuffer-first',
      ['candle-drip', -7, -12, 0, "The snuffer's way"],
      ['candle-stubs', -5.6, -12, 270, 'Back to the Drip'],
    ),
    crawl(
      'snuffer-second',
      ['candle-stubs', -15.8, -6.6, 0, 'On to the Runs'],
      ['candle-runs', 15.4, -8.6, 0, 'Back to the Stubs'],
    ),
    crawl(
      'snuffer-third',
      ['candle-runs', 15.4, 5.4, 180, 'On to the Long Burn'],
      ['candle-burn', -14.6, 5.4, 180, 'Back to the Runs'],
    ),
    {
      ...crawl(
        'snuffer-last',
        ['candle-burn', -13.8, -9.4, 0, 'On into the warm'],
        ['candle-comb', -4, -12, 0, 'Back to the Long Burn'],
      ),
      opens: { quest: { id: 'a-warm-wall', from: 5 } },
      shut: 'Wax, all the way up. It is warm. Brother Gutter may know why.',
    },
  ],
};
