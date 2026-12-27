import { NAVE_PIERS } from '../clamorne.ts';
import type {
  DoorSide,
  Inside,
  InsideDoor,
  InsideRoom,
  RoomLook,
  RoomPool,
  RoomShape,
} from '../insideTypes.ts';
import { sideWalls } from '../maps/edges.ts';
import type { Row } from '../maps/rows.ts';
import { BELOW_AT, onSpire } from '../places/choir/at.ts';
import { WINCH } from '../places/choir/index.ts';
import { LULLABY_STONE } from '../quietThings.ts';
import type { Corner } from '../types.ts';
import shapes from './choirInsides.json' with { type: 'json' };
import { REHEARSAL_DOOR, REHEARSAL_HEAD, rehearsalRoom } from './rehearsalInside.ts';
import { FLEET_AT, FLEET_DOOR, FLEET_HEAD, fleetRoom } from './uprightFleet.ts';

/**
 * The drowned city under the Sunken Choir (task 5.25). A whole white city went down in the
 * middle of a song and has not stopped singing: colonnades, singers of stone with their
 * mouths open, glass that is lit from the far side, and weed for banners. It is blue
 * wherever the sea is, and gold wherever the sound is.
 *
 * The water in it changes floors with the song (`choir.ts`): a pool with a `song` stands
 * full for one of the two and is a floor to walk on for the other. The outlines are in
 * `choirInsides.json`, which Blender builds the shells from (`tools/models/place_choir_city.py`).
 */
const rooms = shapes.rooms as unknown as Record<string, RoomShape>;
const shapeOf = (id: string): RoomShape => {
  const shape = rooms[id];
  if (!shape) throw new Error(`There is no outline of ${id}`);
  return shape;
};
/** The floor of the city, and one flight of steps over it. */
export const LOW = 1;
export const HIGH = 2.05;

const below = (x: number, z: number) => ({ x: BELOW_AT.x + x, z: BELOW_AT.z + z });
const deep = (id: string, grade: number, name: string) => [
  { kind: 'depth' as const, grade, name, outline: shapeOf(id).shell },
];

const BUBBLES = [0xffffff, 0xa8ecff, 0x4a9cd0] as const;
const GOLD = [0xfff4c0, 0xffcf58, 0xb87c28] as const;
const LOOK: RoomLook = {
  rules: 0x3f78b8,
  breaks: 0xffcf58,
  wears: 'whatever sings',
  light: { color: 0xd4ecff, strength: 1.25 },
  soft: { above: 0x7cb4e4, below: 0x2c4a84, strength: 1.4 },
  lamps: 0xffd070,
  lampsLit: 0.5,
  dark: 0x061226,
  underfoot: 'stone',
  motes: [{ colors: BUBBLES, rise: 0.9, every: 4, shape: 'ring' }],
  sounds: [
    { effect: 'drip', every: [5, 12] },
    { effect: 'choirLow', every: [16, 34] },
  ],
};

const GLOW = { rim: 0x7cc4e0, deep: 0x1c5c9c, light: 0x5c9cd0 };
const GILT = { rim: 0xd8b064, deep: 0x2c5c94, light: 0x6494c4 };
/** Water of the city. What comes and goes is drawn by the page itself (`apps/client/src/choir`). */
const water = (
  room: string,
  pool: string,
  habitat: string,
  glow: RoomPool['glow'] = GLOW,
): RoomPool => {
  const one = shapeOf(room).pools?.[pool];
  if (!one) throw new Error(`${room} has no ${pool}`);
  const xs = one.outline.map(([x]) => x);
  const zs = one.outline.map(([, z]) => z);
  const [x, z] = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...zs) + Math.max(...zs)) / 2];
  const [w, d] = [Math.max(...xs) - x, Math.max(...zs) - z];
  return {
    area: 'sunken-choir',
    habitat,
    pool,
    glow,
    shines: [
      { x: x - w * 0.6, y: one.y + 1, z },
      { x: x + w * 0.6, y: one.y + 1, z },
      { x, y: one.y + 1, z: z - d * 0.6 },
      { x, y: one.y + 1, z: z + d * 0.6 },
    ],
    ...(one.song && { moves: true as const }),
  };
};

/** A flight down from a brink that runs along z: `way` is which side its foot is on. */
const flight = (brink: number, z: number, way: 1 | -1): Row => [
  'choir-steps',
  brink + way * 0.675,
  LOW,
  z,
  way * 90,
];
const beside = (brink: number, z: number, way: 1 | -1): Corner[][] =>
  sideWalls({ x: brink + way * 0.7, z, width: 1.3, depth: 2.8 }, 'x');

/** Rows of the same thing, a step apart along x or z. */
const row = (
  model: string,
  from: readonly [number, number],
  step: readonly [number, number],
  count: number,
  y: number,
  turn: number,
  variants = 1,
): Row[] =>
  Array.from({ length: count }, (_, i) => [
    model,
    from[0] + step[0] * i,
    y,
    from[1] + step[1] * i,
    turn,
    i % variants,
  ]);

const BLOCKING = {
  'choir-singer': 0.9,
  'choir-column': 0.7,
  'choir-pier': 0.9,
  'choir-stave': 0.8,
  'choir-cradle': 0.86,
  'choir-bell-cage': 0.8,
  'choir-stall': 1,
  'choir-rods': 1,
  'choir-house': 0.98,
  'choir-weed': 0.3,
  'choir-laundry': 0.2,
  'choir-mould': 0.94,
  'choir-furnace': 0.94,
  'choir-small-bell': 0.8,
  'choir-broom-pile': 0.8,
  'choir-boots': 0.9,
  'choir-chair': 0.8,
} as const;

/** Where boats that were swallowed stand and drip, each on its cradle. */
export const CRADLES = [
  { x: -18, z: -12, turn: 20 },
  { x: -19.5, z: -1.5, turn: 0 },
  { x: -17, z: 10, turn: -24 },
  { x: 19, z: 12, turn: 18 },
  { x: 20, z: 1, turn: 180 },
] as const;
/** Where one comes to who was taken down with a suit on. */
export const ARRIVALS = [
  [-9.6, 4],
  [-9.8, 7],
  [-9.4, 10],
  [-10.6, 1.6],
] as const;
export const KEEL = { x: -7.4, z: -13.4 } as const;
export const STOPP = { x: 9.6, z: -14 } as const;

const DOCK: InsideRoom = {
  id: 'choir-dock',
  name: 'The Dry Dock',
  shape: shapeOf('choir-dock'),
  look: {
    ...LOOK,
    wears: 'the lamps of the cradles',
    soft: { above: 0x86bce0, below: 0x3c5078, strength: 1.4 },
    sounds: [
      { effect: 'drip', every: [2, 6] },
      { effect: 'hullGroan', every: [14, 30] },
      { effect: 'choirLow', every: [22, 40] },
    ],
  },
  pools: [water('choir-dock', 'launch', 'launching-pool')],
  things: [
    ...CRADLES.map(({ x, z, turn }): Row => ['choir-cradle', x, LOW, z, turn]),
    ['choir-bell-cage', 17, LOW, -9.6, 0],
    ['choir-stall', KEEL.x, LOW, KEEL.z, 0],
    ['choir-rods', STOPP.x, LOW, STOPP.z, 0],
    ...row('choir-column', [-12, -17.4], [24, 0], 2, LOW, 0),
    ['choir-lamp', -3.4, LOW, -18, 0],
    ['choir-lamp', 3.4, LOW, -18, 0],
    ['choir-lamp', -13.6, LOW, 15.6, 0],
    ['choir-lamp', 14.4, LOW, 16.4, 0],
    ['choir-lamp', 13.4, LOW, -4, 0],
    ['bit-scales', KEEL.x + 0.6, LOW + 0.98, KEEL.z, 0],
    ['bit-tub', -11, LOW, -13, 0],
    ['bit-crate', -4, LOW, -15, 20, 0],
    ['bit-coil', 8, LOW, 15.6],
    ['bit-oars', -3, LOW, 16.4, 80],
    ['bit-net-heap', -11.6, LOW, 14.4, 20],
    ['bit-lifebelt', 12.4, LOW, 7, 60],
    ['bit-keg', 13.4, LOW, -14.6, 0, 1],
    FLEET_HEAD,
  ],
  hung: [
    ['choir-window', -16, LOW + 1.8, -21, 0, 0],
    ['choir-window', 16, LOW + 1.8, -21, 0, 1],
    ['choir-banner', -8.4, LOW + 3.8, -21, 0, 0],
    ['choir-banner', 8.4, LOW + 3.8, -21, 0, 1],
    ['choir-door', 0, LOW, -21, 0],
    // The way into the inn: a ship's stern, let into the wall.
    ['choir-stern', -26, LOW, 4.4, 90],
  ],
  blocking: BLOCKING,
  hazards: deep('choir-dock', 1, 'the Dry Dock'),
};

/** Where the greatest bell stood, in the floor of the Nave. */
export const BELL_MARK = { x: 0, z: -3 } as const;
/** The singer with its mouth shut, among all the others. */
export const SHUT_MOUTH = { x: 11.4, z: 9.8 } as const;
export const HATCH = { x: -26, z: -13 } as const;
export const HELD_DOOR = { x: -9.4, z: -17.9 } as const;

const NAVE: InsideRoom = {
  id: 'choir-nave',
  name: 'The Nave',
  shape: shapeOf('choir-nave'),
  look: {
    ...LOOK,
    wears: 'the glass, and the sound',
    motes: [
      { colors: BUBBLES, rise: 0.9, every: 3, shape: 'ring' },
      { colors: GOLD, rise: 0.5, every: 3, shape: 'dot' },
    ],
  },
  pools: [
    water('choir-nave', 'treble', 'treble-pool', GILT),
    water('choir-nave', 'alto', 'alto-pool', GILT),
    water('choir-nave', 'tenor', 'tenor-pool', GILT),
    water('choir-nave', 'bass', 'bass-pool', GILT),
  ],
  walkways: [
    flight(-13, -7, -1),
    flight(13, -7, 1),
    flight(-13, 12.1, -1),
    flight(13, 12.1, 1),
    flight(-38, 4, 1),
    flight(38, 4, -1),
  ],
  walls: [
    ...beside(-13, -7, -1),
    ...beside(13, -7, 1),
    ...beside(-13, 12.1, -1),
    ...beside(13, 12.1, 1),
    ...beside(-38, 4, 1),
    ...beside(38, 4, -1),
  ],
  things: [
    // Twenty-four singers in two rows up the aisle, and one of them has its mouth shut.
    ...row('choir-singer', [-11.4, -13.4], [0, 4.64], 7, HIGH, 90, 2).filter(
      ([, , , z]) => Math.abs(z + 7) > 2,
    ),
    ...row('choir-singer', [11.4, -13.4], [0, 4.64], 5, HIGH, -90, 2).filter(
      ([, , , z]) => Math.abs(z + 7) > 2,
    ),
    ['choir-singer', 11.4, HIGH, 14.4, -90, 1],
    ...row('choir-singer', [-41.8, -11], [0, 7.4], 2, HIGH, 90, 2),
    ...row('choir-singer', [41.8, -11], [0, 7.4], 2, HIGH, -90, 2),
    // The colonnade stands in the water, and out of it.
    ...row('choir-column', [-33, -14.6], [7.6, 0], 3, LOW, 0),
    ...row('choir-column', [17.8, -14.6], [7.6, 0], 3, LOW, 0),
    ...row('choir-column', [-33, 13.8], [7.6, 0], 3, LOW, 0),
    ...row('choir-column', [17.8, 13.8], [7.6, 0], 3, LOW, 0),
    // Stout enough to stand behind, with a ring for a rope: Clamorne's hall is either of them.
    ...NAVE_PIERS.flatMap(([out, z]): Row[] => [
      ['choir-pier', -out, LOW, z, 0],
      ['choir-pier', out, LOW, z, 180],
    ]),
    // By each pool its own strokes, to be read from the aisle.
    ['choir-stave', 12.2, HIGH, -11.1, 0, 0],
    ['choir-stave', 12.2, HIGH, 7.5, 0, 1],
    ['choir-stave', -12.2, HIGH, -11.1, 0, 2],
    ['choir-stave', -12.2, HIGH, 7.5, 0, 3],
    ['choir-bell-mark', BELL_MARK.x, HIGH, BELL_MARK.z, 0],
    ['choir-hatch', HATCH.x, LOW, HATCH.z, 0],
    ['choir-broom-pile', 5.4, HIGH, 13, 20],
    REHEARSAL_HEAD,
    ['choir-lamp', -4.4, HIGH, -14.4, 0],
    ['choir-lamp', 4.4, HIGH, -14.4, 0],
    ['choir-lamp', -4.4, HIGH, 16, 0],
    ['choir-lamp', 4.4, HIGH, 16, 0],
    ['choir-lamp', -41.6, HIGH, 8, 0],
    ['choir-lamp', 41.6, HIGH, 8, 0],
  ],
  hung: [
    ['choir-door', 0, HIGH, -18, 0],
    ['choir-window', -8.6, HIGH + 1.8, -18, 0, 0],
    ['choir-window', 8.6, HIGH + 1.8, -18, 0, 1],
    // Over each pool the mark of its voice: as many strokes as it is deep.
    ['choir-mark', 25.5, LOW + 4.6, -18, 0, 0],
    ['choir-window', 18.8, LOW + 2.8, -18, 0, 2],
    ['choir-window', 32.2, LOW + 2.8, -18, 0, 0],
    ['choir-mark', -25.5, LOW + 4.6, -18, 0, 2],
    ['choir-window', -18.8, LOW + 2.8, -18, 0, 1],
    ['choir-window', -32.2, LOW + 2.8, -18, 0, 2],
    ['choir-banner', -13, LOW + 5, -18, 0, 0],
    ['choir-banner', 13, LOW + 5, -18, 0, 1],
    ['choir-door', -44, HIGH, 0, 90],
    ['choir-door', 44, HIGH, 0, -90],
  ],
  blocking: BLOCKING,
  hazards: deep('choir-nave', 1, 'the Nave'),
};

const STREETS: InsideRoom = {
  id: 'choir-streets',
  name: 'The Streets',
  shape: shapeOf('choir-streets'),
  look: {
    ...LOOK,
    rules: 0x2f6a9c,
    wears: 'the windows, where somebody left a lamp on',
    soft: { above: 0x68a4cc, below: 0x24406c, strength: 1.4 },
  },
  pools: [
    water('choir-streets', 'cistern', 'drowned-streets'),
    water('choir-streets', 'west-lane', 'drowned-streets'),
    water('choir-streets', 'east-lane', 'drowned-streets'),
  ],
  walkways: [flight(-12, 2, -1), flight(12, 2, 1), ['choir-steps', 0, LOW, -14 - 0.675, 180]],
  walls: [
    ...beside(-12, 2, -1),
    ...beside(12, 2, 1),
    ...sideWalls({ x: 0, z: -14.7, width: 2.8, depth: 1.3 }, 'z'),
  ],
  things: [
    // Along the high street the houses are dry to the step.
    ['choir-house', -8.6, HIGH, -10.4, 40, 0],
    ['choir-house', 8.6, HIGH, -10.4, -40, 1],
    ['choir-house', -8.9, HIGH, 12.4, 90, 2],
    ['choir-house', 8.9, HIGH, 12.4, -90, 0],
    ['choir-house', -8.9, HIGH, 21, 90, 1],
    ['choir-house', 8.9, HIGH, 21, -90, 2],
    // The two lanes, which are street or water by the song.
    ['choir-house', -26, LOW, -25.4, 0, 0],
    ['choir-house', -35, LOW, -24, 14, 2],
    ['choir-house', -17.6, LOW, -25.4, 0, 1],
    ['choir-house', -40.6, LOW, 9.6, 90, 1],
    ['choir-house', -40.6, LOW, 18, 90, 0],
    ['choir-house', -24, LOW, 10, 90, 2],
    ['choir-house', -24, LOW, 20, 90, 0],
    ['choir-house', 26, LOW, -25.4, 0, 2],
    ['choir-house', 35, LOW, -24, -14, 1],
    ['choir-house', 17.6, LOW, -25.4, 0, 0],
    ['choir-house', 40.6, LOW, 9.6, -90, 0],
    ['choir-house', 40.6, LOW, 18, -90, 2],
    ['choir-house', 24, LOW, 10, -90, 1],
    ['choir-house', 24, LOW, 20, -90, 2],
    ['choir-laundry', -32.4, LOW, 14.4, 0],
    ['choir-laundry', 32.4, LOW, 14.4, 0],
    ['choir-laundry', 0, HIGH, 18, 0],
    ...(
      [
        [-20, -10],
        [-31, -8],
        [-36, -14],
        [-17, 6],
        [-32, 24],
        [20, -10],
        [31, -8],
        [36, -14],
        [17, 6],
        [32, 24],
        [-10.6, -24],
        [10.6, -20],
      ] as const
    ).map(([x, z], i): Row => ['choir-weed', x, LOW, z, i * 67, i % 2]),
    ['choir-lamp', -4.4, HIGH, -11.6, 0],
    ['choir-lamp', 4.4, HIGH, -11.6, 0],
    ['choir-lamp', -3.6, HIGH, 28.6, 0],
    ['choir-lamp', 3.6, HIGH, 28.6, 0],
    ['choir-lamp', -42, LOW, -4, 0],
    ['choir-lamp', 42, LOW, -4, 0],
    ['choir-lamp', -28, LOW, 3, 0],
    ['choir-lamp', 28, LOW, 3, 0],
    ['choir-singer', 0, HIGH, 5, 0, 0],
    ['bit-crate', 4.6, HIGH, 7, 20, 0],
    ['bit-basket', -4.4, HIGH, 6.4, 0, 1],
    ['bit-bucket', 4.8, HIGH, -4, 0, 0],
    ['bit-pot-plant', -5.2, HIGH, -7.4, 0, 1],
  ],
  hung: [
    ['choir-door', -46, LOW, 0, 90],
    ['choir-door', 46, LOW, 0, -90],
    ['choir-window', 0, LOW + 3, -31, 0, 2],
    ['choir-banner', -7, LOW + 4.2, -31, 0, 1],
    ['choir-banner', 7, LOW + 4.2, -31, 0, 0],
  ],
  blocking: BLOCKING,
  hazards: deep('choir-streets', 2, 'the Streets'),
};

/** The mould that has stood ready for eleven years, and has no note to be. */
export const MOULD = { x: 7.4, z: -4.6 } as const;

const FOUNDRY: InsideRoom = {
  id: 'choir-foundry',
  name: 'The Bell Foundry',
  shape: shapeOf('choir-foundry'),
  look: {
    ...LOOK,
    rules: 0x7a4c50,
    breaks: 0x6ce0f0,
    wears: 'the water that bells are cooled in',
    light: { color: 0xffd8b0, strength: 1.2 },
    soft: { above: 0xd89c7c, below: 0x4c3c60, strength: 1.35 },
    lamps: 0xff9c50,
    lampsLit: 0.55,
    dark: 0x160c14,
    motes: [
      {
        colors: [0xfff4d0, 0xffa848, 0xc04c28],
        rise: 1.4,
        every: 3,
        shape: 'dot',
        from: { x: 10, y: 2, z: -10, within: 2.4 },
      },
      {
        colors: BUBBLES,
        rise: 1.2,
        every: 3,
        shape: 'ring',
        from: { x: -7.5, y: 1, z: 2.5, within: 4.4 },
      },
    ],
    sounds: [
      { effect: 'tinyAnvil', every: [7, 16] },
      { effect: 'kilnTick', every: [9, 18] },
    ],
  },
  pools: [
    water('choir-foundry', 'quench', 'quench-pool', {
      rim: 0xb4fff0,
      deep: 0x2c7c94,
      light: 0xf4fff8,
    }),
  ],
  things: [
    ['choir-furnace', 11, LOW, -10.4, 0],
    ['choir-mould', MOULD.x, LOW, MOULD.z, 0],
    ['choir-small-bell', 1.8, LOW, -11.4, 0, 0],
    ['choir-small-bell', -2, LOW, -11.6, 30, 1],
    ['choir-small-bell', -13.4, LOW, -9.6, 60, 0],
    ['choir-small-bell', 5, LOW, 10.6, 10, 1],
    ['choir-lamp', 15.6, LOW, 7.4, 0],
    ['choir-lamp', -15, LOW, -6.6, 0],
    ['choir-lamp', 0.4, LOW, 11.4, 0],
    ['bit-bucket', 3.8, LOW, -1.4, 0, 0],
    ['bit-crate', -15, LOW, 9, 20, 0],
    ['bit-stool', 11.6, LOW, -1, 0, 0],
  ],
  hung: [
    ['choir-window', -8, LOW + 1.8, -14, 0, 1],
    ['choir-door', 18, LOW, 4, -90],
    ['choir-door', 6, LOW, -14, 0],
  ],
  blocking: BLOCKING,
  hazards: deep('choir-foundry', 1, 'the Bell Foundry'),
};

const ROSE: InsideRoom = {
  id: 'choir-rose',
  name: 'The Rose Room',
  shape: shapeOf('choir-rose'),
  look: {
    ...LOOK,
    rules: 0x5a4c9c,
    breaks: 0xff9cb4,
    wears: 'the rose, and what it lets fall on the floor',
    soft: { above: 0xa498e0, below: 0x3c3470, strength: 1.4 },
    lamps: 0xffb0c0,
    motes: [
      { colors: [0xffffff, 0xffb8cc, 0x9c7cd8], rise: -0.4, every: 4, shape: 'dot' },
      { colors: BUBBLES, rise: 0.9, every: 2, shape: 'ring' },
    ],
  },
  pools: [
    water('choir-rose', 'rose', 'under-the-rose', {
      rim: 0xffd4e8,
      deep: 0x4c4ca4,
      light: 0xfff4ff,
    }),
  ],
  things: [
    ['choir-rose-light', 0, LOW, 10.4, 0],
    ...Array.from({ length: 8 }, (_, i): Row => {
      const angle = ((i + 0.5) / 8) * Math.PI * 2;
      return [
        'choir-column',
        Math.round(Math.sin(angle) * 1220) / 100,
        LOW,
        Math.round(Math.cos(angle) * 1220) / 100,
        0,
      ];
    }).filter(([, , , z]) => z < 6),
    ['choir-lamp', -8.6, LOW, 6.4, 0],
    ['choir-lamp', 8.6, LOW, 6.4, 0],
  ],
  hung: [
    ['choir-rose', 0, LOW + 1.4, -14.7, 0],
    ['choir-door', -14.7, LOW, 0, 90],
    ['choir-door', 14.7, LOW, 0, -90],
  ],
  blocking: BLOCKING,
  hazards: deep('choir-rose', 2, 'the Rose Room'),
};

/** The inn: where its first berth is, by the middle of the room, and where one wakes, by that of the Dry Dock. */
export const CABINS = { bed: [-4.2, -2.4], wakes: [-22.2, 4.4] } as const;

const CABIN: InsideRoom = {
  id: 'choir-cabins',
  name: "The Captains' Cabins",
  shape: shapeOf('choir-cabins'),
  look: {
    ...LOOK,
    rules: 0x7c5038,
    wears: 'the last bit of daylight, folded at the corners',
    light: { color: 0xffe0b8, strength: 1.1 },
    soft: { above: 0xc8a488, below: 0x4c3c50, strength: 1.3 },
    lamps: 0xffb860,
    lampsLit: 0.35,
    underfoot: 'boards',
    motes: [{ colors: GOLD, rise: 0.05, every: 2, shape: 'dot' }],
    sounds: [
      { effect: 'hullGroan', every: [16, 34] },
      { effect: 'clockTick', every: [9, 17] },
    ],
  },
  things: [
    // Four sterns, sawn off whole, each with its captain's own berth and window.
    ...row('choir-berth', [CABINS.bed[0], -2.5], [2.8, 0], 4, LOW, 0, 4),
    ['choir-lamp', 5.4, LOW, 1.8, 0],
    ['bit-stool', -5.4, LOW, 1.6, 0, 0],
    ['bit-crate', 3.6, LOW, 2.9, 14, 1],
  ],
  hung: [],
  blocking: { ...BLOCKING, 'choir-berth': 0.9 },
  hazards: deep('choir-cabins', 1, 'the Dry Dock'),
};

const CRYPT: InsideRoom = {
  id: 'choir-crypt',
  name: 'Under the Tenors',
  shape: shapeOf('choir-crypt'),
  look: { ...LOOK, wears: 'one lamp, for a pair of boots' },
  things: [
    ['choir-boots', 0, LOW, -2, 0],
    ['choir-lamp', -3.4, LOW, -2.2, 0],
    LULLABY_STONE,
    ['bit-bucket', 3.4, LOW, -2, 0, 0],
  ],
  blocking: BLOCKING,
  hazards: deep('choir-crypt', 1, 'the Nave'),
};

const BREATH: InsideRoom = {
  id: 'choir-breath',
  name: 'The Held Breath',
  shape: shapeOf('choir-breath'),
  look: {
    ...LOOK,
    wears: 'a chair that somebody has just got up from',
    motes: [{ colors: GOLD, rise: 0.02, every: 2, shape: 'dot' }],
    // It is the one room in the city where nothing sings.
    sounds: [{ effect: 'clockTick', every: [6, 6.5] }],
  },
  things: [
    ['choir-chair', 0, LOW, -1.6, 0],
    ['choir-lamp', 3.6, LOW, -2.4, 0],
  ],
  hung: [['choir-window', 0, LOW + 1.2, -4.4, 0, 2]],
  blocking: BLOCKING,
  hazards: deep('choir-breath', 1, 'the Nave'),
};

const side = (
  room: string,
  x: number,
  z: number,
  facing: number,
  label: string,
  /** How far before it one comes to stand. */
  away = 1.7,
): DoorSide => ({
  room,
  x,
  z,
  reach: 0.95,
  label,
  stand: {
    x: x + Math.round(Math.sin((facing * Math.PI) / 180) * away * 100) / 100,
    z: z + Math.round(Math.cos((facing * Math.PI) / 180) * away * 100) / 100,
    facing,
  },
});

/** Where each room lies, round the middle of the city: near walls and all, none is seen from another. */
export const CITY: Readonly<Record<string, { x: number; z: number }>> = {
  'choir-nave': below(0, 0),
  'choir-dock': below(0, 92),
  'choir-streets': below(0, -104),
  'choir-foundry': below(-118, 0),
  'choir-rose': below(112, 0),
  'choir-crypt': below(-96, 92),
  'choir-breath': below(96, 92),
  'choir-cabins': below(-52, 147),
  'choir-rehearsal': below(52, 147),
  'upright-fleet': FLEET_AT,
};

const DOORS: readonly InsideDoor[] = [
  {
    // The way back up, for everybody and at any time. Down it goes for whoever knows what is there.
    id: 'choir-winch-bell',
    kind: 'lift',
    a: {
      ...onSpire(WINCH.x, WINCH.z),
      reach: 2.4,
      label: 'Go down in the bell',
      stand: { ...onSpire(WINCH.x + 2.2, WINCH.z + 0.6), facing: 90 },
    },
    b: {
      room: 'choir-dock',
      x: 17,
      z: -9.6,
      reach: 2.4,
      label: 'Go up in the bell',
      stand: { x: 14.4, z: -8.4, facing: -90 },
    },
    opens: { quest: { id: 'the-missing-note', from: 1 }, warm: 'depth' },
    shut: 'It takes only those in a suit who have been below. There is one other way down, and you sail into it.',
  },
  {
    id: 'choir-dock-gate',
    kind: 'door',
    a: side('choir-dock', 0, -20.4, 0, 'Into the Nave'),
    b: side('choir-nave', 0, 17.4, 180, 'To the Dry Dock'),
  },
  {
    id: 'choir-cabin-door',
    kind: 'door',
    a: side('choir-dock', -25.3, 4.4, 90, "To the Captains' Cabins"),
    b: side('choir-cabins', 0.2, 3.7, 180, 'To the Dry Dock'),
  },
  {
    id: 'choir-street-gate',
    kind: 'door',
    a: side('choir-nave', 0, -17.4, 0, 'Into the Streets'),
    b: side('choir-streets', 0, 30.4, 180, 'Into the Nave'),
  },
  {
    id: 'choir-foundry-gate',
    kind: 'door',
    a: side('choir-nave', -43.4, 0, 90, 'To the Bell Foundry'),
    b: side('choir-foundry', 17.4, 4, -90, 'Into the Nave'),
  },
  {
    id: 'choir-rose-gate',
    kind: 'door',
    a: side('choir-nave', 43.4, 0, -90, 'To the Rose Room'),
    b: side('choir-rose', -14.1, 0, 90, 'Into the Nave'),
  },
  {
    id: 'choir-foundry-back',
    kind: 'door',
    a: side('choir-streets', -45.4, 0, 90, 'To the Bell Foundry'),
    b: side('choir-foundry', 6, -13.4, 0, 'Into the Streets'),
  },
  {
    id: 'choir-rose-back',
    kind: 'door',
    a: side('choir-streets', 45.4, 0, -90, 'To the Rose Room'),
    b: side('choir-rose', 14.1, 0, -90, 'Into the Streets'),
  },
  {
    // In the floor of the tenors' pool: a floor only while the high song is sung.
    id: 'choir-hatch-way',
    kind: 'ladder',
    a: {
      room: 'choir-nave',
      ...HATCH,
      reach: 2.2,
      label: 'Lift the lid',
      stand: { x: HATCH.x, z: HATCH.z + 2.2, facing: 0 },
    },
    b: {
      room: 'choir-crypt',
      x: 0,
      z: 3.2,
      reach: 2.2,
      label: 'Climb out',
      stand: { x: 0, z: 1.4, facing: 180 },
    },
    opens: { song: 'high' },
    shut: 'There is a lid in the floor down there, under all the water.',
  },
  {
    // Between two songs, and never else.
    id: 'choir-held-door',
    kind: 'crawl',
    a: {
      room: 'choir-nave',
      ...HELD_DOOR,
      reach: 2.4,
      label: 'Push at the wall',
      stand: { x: HELD_DOOR.x, z: HELD_DOOR.z + 1.8, facing: 0 },
    },
    b: {
      room: 'choir-breath',
      x: 0,
      z: 3.6,
      reach: 1.3,
      label: 'Go out',
      stand: { x: 0, z: 1.8, facing: 180 },
    },
    opens: { song: 'between' },
    shut: 'It is a wall, and it hums. It might give, if it ever stopped to breathe in.',
  },
  REHEARSAL_DOOR,
  FLEET_DOOR,
];

export const CHOIR_INSIDES: readonly Inside[] = [
  {
    id: 'the-drowned-city',
    name: 'The Sunken Choir',
    of: 'sunken-choir',
    pack: 'choir',
    rooms: [
      DOCK,
      NAVE,
      STREETS,
      FOUNDRY,
      ROSE,
      CRYPT,
      BREATH,
      CABIN,
      rehearsalRoom(LOOK),
      fleetRoom(LOOK),
    ],
    doors: DOORS,
  },
];
