import type { DoorKind, DoorSide, Inside, InsideDoor, InsideRoom } from '../insideTypes.ts';
import type { Row } from '../maps/rows.ts';
import { onGlowering } from '../places/glowering/at.ts';
import { type CaveShape, cave, standing } from './caves.ts';
import { type CaveId, caveShape, DEEP_CAVES } from './gloweringDeep.ts';
import { LIGHTS, type Light } from './growth.ts';

/**
 * The caverns under Glowering (task 5.143), which are the island: cave under cave, from the ring of
 * the sea cave down to the Last Light. Their outlines are in `gloweringInsides.json`, which Blender
 * reads too (`tools/models/cave_kit.py`, `inside_glowering.py`); `caves.ts` makes rooms of them.
 */
export const NAVE = 'glow-nave';
export const LAST_LIGHT = 'glow-last';
/** The crawl, and how it runs: too narrow for a chart to draw its walls. */
export const CRAWL = 'glow-breathe';
export const CRAWL_WAYS = caveShape(CRAWL).ways;

/** How a cave's things are written: each by its spot, on whatever ground lies there. */
function kitOf(shape: CaveShape) {
  const at = standing(shape);
  const crystals =
    (size: 0 | 1 | 2) =>
    (light: Light, ...spots: readonly (readonly [x: number, z: number, scale?: number])[]): Row[] =>
      spots.map(([x, z, scale = 1], i) =>
        at('glow-cluster', x, z, (i * 73) % 360, LIGHTS.indexOf(light) * 3 + size, scale),
      );
  return {
    at,
    small: crystals(0),
    tall: crystals(1),
    low: crystals(2),
    moss: (light: Light, ...spots: readonly (readonly [number, number])[]): Row[] =>
      spots.map(([x, z], i) =>
        at('glow-tuft', x, z, (i * 97) % 360, LIGHTS.indexOf(light) * 2 + (i % 2)),
      ),
    threads: (light: Light, ...spots: readonly (readonly [number, number, number])[]): Row[] =>
      spots.map(([x, y, z], i) => ['glow-threads', x, y, z, (i * 61) % 360, LIGHTS.indexOf(light)]),
  };
}
const GLOW_BLOCKING = { 'glow-cluster': 0.6 } as const;

const naveShape = caveShape(NAVE);
const nave = kitOf(naveShape);
const violetNave: InsideRoom = cave(NAVE, naveShape, {
  name: 'The Violet Nave',
  look: {
    rules: 0x8a5cf0,
    breaks: 0xe86cf0,
    wears: 'the window, the seams of the ledges and one crystal in four',
    light: { color: 0xe4d8ff, strength: 1.5 },
    soft: { above: 0xa894f0, below: 0x5c449c, strength: 1.7 },
    lamps: 0xb48cff,
    lampsLit: 0.6,
    dark: 0x0d0f20,
    underfoot: 'stone',
    motes: [
      { colors: [0xffffff, 0xd8c4ff, 0x8a5cf0], rise: 0.16, every: 3, shape: 'dot' },
      { colors: [0xffd8ff, 0xe86cf0], rise: 0.3, every: 1.2, shape: 'plus' },
    ],
    sounds: [{ effect: 'glassHum', every: [7, 14], at: { x: 0, z: -31 } }],
  },
  pools: [
    {
      area: 'far-isles',
      habitat: 'nave-well',
      pool: 'nave',
      glow: { rim: 0xb48cff, deep: 0x1e1650, light: 0xc8a4ff, below: 0x7a48f0 },
      shines: [
        { x: -8, y: 1.4, z: -2 },
        { x: 4, y: 1.4, z: 7 },
      ],
    },
  ],
  things: [
    nave.at('nave-organ', 0, -31.4),
    ...(
      [
        [-14.6, -10.2, 0],
        [14, -11.4, 1],
        [-18, 7.4, 1],
        [14.4, 13, 0],
        [-11.6, -20.6, 2],
        [11, -19.6, 2],
        [20.6, 17, 3],
        [-24.6, 19, 2],
        [3.8, 21, 3],
        [-30.6, -13, 2],
        [29.6, -27, 2],
        [-21.6, -16.4, 3],
        [26, 0.6, 3],
      ] as const
    ).map(([x, z, form], i) => nave.at('nave-column', x, z, i * 67, form)),
    ...nave.tall(
      'violet',
      [-12.6, -31.4],
      [-29.4, -20.4],
      [28, 14.6],
      [-30.4, 9.6],
      [22.4, -14.6, 0.8],
      [-13, 20.4, 0.8],
    ),
    ...nave.tall('magenta', [12.4, -31], [-16.6, 12.6, 0.8], [15.6, -5.6, 0.8], [11.4, 21.6]),
    ...nave.low(
      'ice',
      [17.6, -29],
      [18.4, -18],
      [24.6, 19.4],
      [-18.6, 21.4],
      [26.4, -26.6],
      [15.6, 19.6],
    ),
    ...nave.low('magenta', [-23.4, -28], [-27, 15.8], [8.4, -16.6, 0.8], [-8.6, -16.4, 0.8]),
    ...nave.small(
      'violet',
      [3.4, -12],
      [-3.4, -12],
      [-20.8, -3.4],
      [6.4, 13.6],
      [-8.6, 13.6],
      [23, 9.8],
      [30, -8.8],
      [-23, 9.2],
      [-15.6, 0],
      [-16.6, -14],
    ),
    ...nave.small('ice', [14.6, 0.2], [-5.6, 17.6], [20.6, 11.4], [-22.6, -10.4], [24.4, -3.4]),
    ...nave.small('teal', [16.4, -9.4], [31, 10.6], [18, -0.2], [32, 0.4]),
    ...nave.small('rose', [-33.4, -3.6], [-31.6, -9.6], [-31, 0.4]),
    ...nave.small('amber', [32.6, -23], [33.4, -16.6], [26, -16]),
    ...nave.moss(
      'violet',
      [5.6, 17],
      [-10, 14.6],
      [12, 6.4],
      [-16, 5.4],
      [-6, -11.8],
      [7.4, -11],
      [-11, -8],
      [18.6, 13.8],
      [-21, 16.4],
      [-4.8, -19],
      [5, -26],
      [-24.4, -20.6],
      [12.6, 16.6],
    ),
    ...nave.moss(
      'magenta',
      [-12, 17],
      [10.6, -7],
      [-28.6, 6],
      [-4, -24.4],
      [22.6, 14.4],
      [1.8, 19],
      [-24.6, -12],
      [25, -18.4],
    ),
    ...nave.moss('teal', [16, 3.6], [23.6, 2.4], [31.4, 7.6], [15.6, -2.6]),
    ['nave-chandelier', -8, 18, -24, 0, 0],
    ['nave-chandelier', 8.6, 17, -25, 90, 0],
    ['nave-chandelier', 19, 15, -27, 40, 1],
    ['nave-chandelier', -27, 17, -24, 200, 1],
    ...nave.threads('violet', [-19, 15, -30], [15, 14, -31], [-30, 14, -14]),
    ...nave.threads('ice', [26, 13, -27], [3, 17, -30]),
  ],
  hung: [['nave-rose', 0, 12.6, -34, 0]],
  blocking: { ...GLOW_BLOCKING, 'nave-column': 0.8, 'nave-organ': 0.9 },
});

const lastShape = caveShape(LAST_LIGHT);
const last = kitOf(lastShape);
const lastLight: InsideRoom = cave(LAST_LIGHT, lastShape, {
  name: 'The Last Light',
  look: {
    rules: 0x5cf0b0,
    breaks: 0xb08cff,
    wears: 'the upper half of every curtain, and the root',
    light: { color: 0xd0f4ff, strength: 1.4 },
    soft: { above: 0x7cd8d0, below: 0x4a3c90, strength: 1.75 },
    lamps: 0x8cffd0,
    lampsLit: 0.6,
    dark: 0x080a18,
    underfoot: 'stone',
    motes: [
      { colors: [0xffffff, 0x9cffd8, 0x3cb8a0], rise: 0.42, every: 3.4, shape: 'dot' },
      { colors: [0xe8d8ff, 0xb08cff], rise: 0.2, every: 1.4, shape: 'plus' },
    ],
    sounds: [{ effect: 'glassHum', every: [5, 11], at: { x: 1, z: -1 } }],
  },
  pools: [
    {
      area: 'far-isles',
      habitat: 'last-water',
      pool: 'last',
      glow: { rim: 0x5cf0b0, deep: 0x0c1c44, light: 0x9cffd8, below: 0x22b8a4 },
      shines: [
        { x: -12, y: 1.6, z: 6 },
        { x: 13, y: 1.6, z: 7 },
        { x: 14, y: 1.6, z: -8 },
        { x: -12, y: 1.6, z: -8 },
      ],
    },
  ],
  things: [
    last.at('last-root', 1, -1.4),
    last.at('last-cage', 38.6, 8, -90),
    ...(
      [
        [-11, -34.4, 2, 3],
        [9.4, -34.8, -3, 4],
        [-29, -25.4, 40, 0],
        [30.4, -25, -46, 4],
        [36, -14, -80, 1],
        [-36.4, 2, 90, 5],
        [-15, -21.6, 24, 6],
        [20, -13.6, -40, 2],
        [22.6, 23, 200, 6],
        [-20, 25.6, 160, 2],
        [-34, 14.6, 120, 6],
        [34.4, 0.4, 90, 1],
      ] as const
    ).map(([x, z, turn, form]) => last.at('last-curtain', x, z, turn, form)),
    ...(
      [
        [-24, 13],
        [-9, 24],
        [10, 25.6],
        [19, 20.4],
        [27, 13],
        [-33.6, -7.6],
        [-26, -4.4],
        [26.6, -8.6],
        [33.6, -8.6],
        [-26, -20.4],
        [9.6, -27.4],
        [-2, -26.4],
        [-12, 17.4],
        [9, 17.6],
        [24.6, 3.4],
        [-23.6, 10.6],
      ] as const
    ).map(([x, z], i) => last.at('last-bloom', x, z, i * 83, i % 3)),
    ...last.tall('dawn', [-32.6, -20.4], [30.6, 17], [-5.4, 28.4], [16.6, -24.4, 0.8]),
    ...last.tall('violet', [-18.6, -28.6], [15.4, 27.4], [-28.4, 21.6], [27, -21.4, 0.9]),
    ...last.low('teal', [-24.6, 17.6], [35, 12], [4.6, 28.6], [-27.6, -14.6, 0.8]),
    ...last.low('magenta', [-14.4, 27.6], [27.6, 21], [-4, -33.4], [22, -21.6, 0.8]),
    ...last.small(
      'dawn',
      [-19.6, 12.6],
      [18.6, 13.6],
      [-6, 16.8],
      [13.6, 16.6],
      [-22.6, 5.6],
      [23.6, -7],
      [-13, -16.6],
      [-21.4, -12],
    ),
    ...last.small('violet', [-32.4, 6.6], [35.6, -8], [-36, -20], [2.6, -35], [12.6, -20.4]),
    ...last.moss(
      'dawn',
      [-17, 18],
      [-3, 24.6],
      [6, 19.4],
      [14, 23.6],
      [22, 10],
      [-26.6, 11.6],
      [32, 12.4],
      [-6, -17.6],
      [8, -18.4],
      [-34, -14],
      [-20, -23],
      [24, -28],
      [-31.6, 0],
      [27.6, -12],
    ),
    ...last.moss(
      'teal',
      [-11, 21.6],
      [20, 17.6],
      [-31, 17.4],
      [26.4, 7],
      [-14, -31],
      [0.6, -33],
      [17.4, -28.6],
      [-25, 0],
    ),
    ['last-hang', -13, 17, -27, 0, 0],
    ['last-hang', 14, 17, -29, 80, 0],
    ['last-hang', 26, 16, -20, 30, 1],
    ['last-hang', -29, 16, -18, 140, 1],
    ...last.threads('dawn', [-20, 16, -26], [21, 15, -26], [-34, 13, -4], [33, 14, -10]),
    ...last.threads('violet', [4, 18, -32], [-6, 17, -31]),
  ],
  blocking: { ...GLOW_BLOCKING, 'last-root': 0.9, 'last-curtain': 0.9, 'last-bloom': 0.5 },
});

/** A cave's own way on, by its place in the list of its mouths, as one side of a door. */
const mouthOf = (room: CaveId, which: number, label: string): DoorSide => {
  const { x, z, turn } = caveShape(room).mouths[which] ?? { x: 0, z: 0, turn: 0 };
  const [sin, cos] = [
    Math.round(Math.sin((turn * Math.PI) / 180)),
    Math.round(Math.cos((turn * Math.PI) / 180)),
  ];
  return {
    room,
    x,
    z,
    reach: 1.6,
    label,
    stand: { x: x + sin * 3.4, z: z + cos * 3.4, facing: turn },
  };
};
const outside = (x: number, z: number, facing: number, label: string): DoorSide => {
  const at = onGlowering(x, z);
  const a = (facing * Math.PI) / 180;
  return {
    ...at,
    reach: 2,
    label,
    stand: {
      x: at.x + Math.round(Math.sin(a) * 18) / 10,
      z: at.z + Math.round(Math.cos(a) * 18) / 10,
      facing,
    },
  };
};
/** A side of a door that is no mouth in the rock: a hole in the floor, or the foot of a ladder. */
const spotIn = (
  room: CaveId,
  x: number,
  z: number,
  label: string,
  [sx, sz, facing]: readonly [number, number, number],
): DoorSide => ({ room, x, z, reach: 1.8, label, stand: { x: sx, z: sz, facing } });
const way = (id: string, a: DoorSide, b: DoorSide, kind: DoorKind = 'door'): InsideDoor => ({
  id,
  kind,
  a,
  b,
});

export const GLOWERING_INSIDE: Inside = {
  id: 'under-glowering',
  name: 'The Caverns of Glowering',
  of: 'glowering',
  pack: 'glowering',
  rooms: [violetNave, ...DEEP_CAVES, lastLight],
  doors: [
    // From outside.
    way(
      'nave-mouth',
      outside(8, -12.4, 0, 'Into the violet light'),
      mouthOf(NAVE, 0, 'Out to the sea cave'),
    ),
    way(
      'curtain-mouth',
      outside(25, -12.4, 0, 'Behind the fall'),
      mouthOf('glow-curtain', 0, 'Out through the fall'),
    ),
    way(
      'garden-mouth',
      outside(-63.2, 4.4, -18, 'Into the rosy light'),
      mouthOf('glow-garden', 0, 'Out to the Prickles'),
    ),
    way(
      'points-mouth',
      outside(-23.6, 16, 90, 'Into the amber light'),
      mouthOf('glow-points', 0, 'Out to Underledge'),
    ),
    // The upper caves.
    way('nave-well', mouthOf(NAVE, 1, 'To the Well'), mouthOf('glow-well', 0, 'To the Nave')),
    way(
      'nave-curtain',
      mouthOf(NAVE, 2, 'To the Wet Curtain'),
      mouthOf('glow-curtain', 1, 'To the Nave'),
    ),
    way('nave-garden', mouthOf(NAVE, 3, 'To the Garden'), mouthOf('glow-garden', 1, 'To the Nave')),
    way(
      'curtain-well',
      mouthOf('glow-curtain', 2, 'To the Well'),
      mouthOf('glow-well', 1, 'To the Wet Curtain'),
    ),
    // Down the Well.
    way(
      'well-egg',
      mouthOf('glow-well', 4, 'Crawl in'),
      mouthOf('glow-egg', 0, 'Crawl out'),
      'crawl',
    ),
    way(
      'well-breathe',
      mouthOf('glow-well', 2, 'Breathe in'),
      mouthOf('glow-breathe', 0, 'To the Well'),
    ),
    way(
      'well-shallows',
      mouthOf('glow-well', 3, 'To the Shallows'),
      mouthOf('glow-shallows', 0, 'Up the Well'),
    ),
    way(
      'breathe-ledge',
      mouthOf('glow-breathe', 1, 'To the Shallows'),
      mouthOf('glow-shallows', 1, 'Breathe in'),
    ),
    way(
      'breathe-parlour',
      mouthOf('glow-breathe', 2, 'To the Parlour'),
      mouthOf('glow-parlour', 0, 'Breathe in'),
    ),
    way(
      'parlour-shallows',
      mouthOf('glow-parlour', 1, 'To the Shallows'),
      mouthOf('glow-shallows', 2, 'To the Parlour'),
    ),
    {
      ...way(
        'siding-out',
        mouthOf('glow-siding', 1, 'Crawl out'),
        mouthOf('glow-points', 4, 'Crawl in'),
        'crawl',
      ),
      oneWay: true,
    },
    // To the bottom.
    way(
      'shallows-beams',
      mouthOf('glow-shallows', 3, 'Down to the Beams'),
      mouthOf('glow-beams', 0, 'Up to the Shallows'),
    ),
    {
      ...way(
        'beams-last',
        mouthOf('glow-beams', 1, 'To the last light'),
        mouthOf(LAST_LIGHT, 0, 'To the Beams'),
      ),
      opens: { chain: 'last-door' },
      shut: 'The rock is shut, and one can see that it is a door. It waits for light.',
    },
    // Short cuts. The slide goes down only; the ladder and the lift are let go from below, once and for good.
    {
      ...way(
        'garden-slide',
        spotIn('glow-garden', -30, -19.5, 'Slide down', [-27, -18.4, 90]),
        spotIn('glow-parlour', -23, -22.6, 'Up the slide', [-21, -19.6, 60]),
        'slide',
      ),
      oneWay: true,
      opens: { chain: 'garden-slide' },
      shut: 'Petals as hard as glass have closed over it. They would open for light.',
    },
    {
      ...way(
        'shallows-ladder',
        outside(-30, 85.6, 0, 'Down the ladder'),
        spotIn('glow-shallows', -38, 17, 'Up the ladder', [-34.4, 17.4, 90]),
        'ladder',
      ),
      opens: { found: 'let-down-ladder' },
      shut: 'A hatch, with a ladder rolled up under it. Somebody has to let it down from below.',
    },
    {
      ...way(
        'last-lift',
        outside(-7.5, 47.4, 0, 'Down to the last light'),
        mouthOf(LAST_LIGHT, 1, 'Up to the landing'),
        'lift',
      ),
      opens: { found: 'last-lift-sent' },
      shut: 'A cage on a chain, and the brake is on at the other end. That is a long way down.',
    },
  ],
};
