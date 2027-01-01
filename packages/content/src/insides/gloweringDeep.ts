import type { InsideRoom, RoomLook, RoomPool } from '../insideTypes.ts';
import type { Row } from '../maps/rows.ts';
import { type CaveShape, cave, standing } from './caves.ts';
import { BEAMS_CHAIN, CRYSTAL_BED, GARDEN_CHAIN } from './gloweringChains.ts';
import shapes from './gloweringInsides.json' with { type: 'json' };
import { type Growth, growth, LIGHTS, type Light, TONES, type Tone } from './growth.ts';

/**
 * Eleven of the thirteen caverns under Glowering (task 5.143): all but the Nave and the Last Light,
 * which are in `gloweringInsides.ts` with the ways between them. What stands in each by hand is what
 * one knows it by; everything else grows by itself (`growth.ts`).
 */
export type CaveId = keyof typeof shapes.rooms;
export const caveShape = (id: CaveId): CaveShape => shapes.rooms[id] as unknown as CaveShape;

interface Deep extends Omit<Growth, 'seed' | 'tone'> {
  name: string;
  tone: Tone;
  look: Omit<RoomLook, 'underfoot'>;
  water?: Pick<RoomPool, 'habitat' | 'pool' | 'glow' | 'shines'>;
  /** By hand, on whatever ground lies there, and how far round each nothing else grows. */
  stands?: readonly (readonly [Spot: Row, reach: number])[];
  /** What hangs in the air, or lies on the water. */
  hangs?: readonly Row[];
  /** Rock over a way, by the way's own direction, and crystals that cross over one. */
  arches?: readonly (readonly [x: number, z: number, turn: number, form: 0 | 1])[];
  crossed?: readonly (readonly [x: number, z: number, turn: number, light: Light])[];
  blocking?: InsideRoom['blocking'];
}

const BLOCKING = { 'glow-cluster': 0.6, 'cave-ridge': 0.86, 'cave-spike': 0.7 } as const;

function deep(id: CaveId, seed: number, one: Deep): InsideRoom {
  const shape = caveShape(id);
  const at = standing(shape);
  const stands = (one.stands ?? []).map(
    ([[model, x, , z, turn, variant, size]]): Row => at(model, x, z, turn, variant, size),
  );
  const over: Row[] = [
    ...(one.arches ?? []).map(([x, z, turn, form]) =>
      at('cave-arch', x, z, turn, TONES.indexOf(one.tone) * 2 + form),
    ),
    ...(one.crossed ?? []).map(([x, z, turn, light]) =>
      at('glow-cross', x, z, turn, LIGHTS.indexOf(light)),
    ),
  ];
  const keep = [
    ...(one.stands ?? []).map(([[, x, , z], reach]) => [x, z, reach] as const),
    ...over.flatMap(([, x, , z, turn = 0]) =>
      [-3.6, 3.6].map(
        (side) =>
          [
            x + Math.cos((turn * Math.PI) / 180) * side,
            z - Math.sin((turn * Math.PI) / 180) * side,
            1.2,
          ] as const,
      ),
    ),
    ...shape.mouths.map(({ x, z }) => [x, z, 4.5] as const),
    ...(one.keep ?? []),
  ];
  return cave(id, shape, {
    name: one.name,
    look: { ...one.look, underfoot: 'stone' },
    ...(one.water && { pools: [{ area: 'far-isles' as const, ...one.water }] }),
    things: [...stands, ...over, ...growth(shape, { ...one, seed, keep }), ...(one.hangs ?? [])],
    blocking: { ...BLOCKING, ...one.blocking },
  });
}

const put = (
  model: string,
  x: number,
  z: number,
  reach: number,
  turn = 0,
  variant = 0,
  size = 1,
): readonly [Row, number] => [[model, x, 0, z, turn, variant, size], reach];
const threads = (light: Light, ...spots: readonly (readonly [number, number, number])[]): Row[] =>
  spots.map(([x, y, z], i) => ['glow-threads', x, y, z, (i * 61) % 360, LIGHTS.indexOf(light)]);
const hung = (
  model: string,
  ...spots: readonly (readonly [number, number, number, number, number])[]
): Row[] => spots.map(([x, y, z, turn, variant]): Row => [model, x, y, z, turn, variant]);

/** The stones of a chain of light, dull as they are until somebody touches them, and where it begins. */
const stonesOf = ({ source, stones }: typeof GARDEN_CHAIN, family: 0 | 1) => [
  put('glow-source', ...source, 2, 0, family),
  ...stones.map(([x, z, , form], i) => put('glow-stone', x, z, 1.8, i * 72, form)),
];

/** Quiet and dark: one great light, and the sound of water. */
const wetCurtain = deep('glow-curtain', 311, {
  name: 'The Wet Curtain',
  tone: 'deep',
  look: {
    rules: 0x3c58c8,
    breaks: 0xffb040,
    wears: 'the lamp by the hearth, and every hem',
    light: { color: 0xc4ceff, strength: 1.25 },
    soft: { above: 0x6478d0, below: 0x384298, strength: 1.75 },
    lamps: 0xffb850,
    lampsLit: 0.9,
    dark: 0x070a18,
    motes: [{ colors: [0xffffff, 0xa8b8f0, 0x5068c0], rise: -0.7, every: 3, shape: 'dot' }],
    sounds: [
      { effect: 'gutterRuns', every: [3, 7], at: { x: -5, z: -12 } },
      { effect: 'waxDrip', every: [2, 6] },
    ],
  },
  water: {
    habitat: 'curtain-water',
    pool: 'curtain',
    glow: { rim: 0x90a8ff, deep: 0x080e28, light: 0x88a0f0, below: 0x2448a0 },
    shines: [{ x: -5, y: 1.2, z: -6 }],
  },
  lights: ['ink', 'ink', 'ice'],
  tall: 4,
  low: 4,
  small: 12,
  moss: 16,
  spikes: 14,
  ridges: 6,
  stands: [
    put('curtain-lamp', 21.4, 12.2, 3),
    put('glow-cluster', -26, 10, 1.4, 0, 21),
    put('glow-cluster', 30, -13, 1.6, 40, 22, 0.9),
  ],
  hangs: [
    ...hung(
      'curtain-sheet',
      [-14, 13, -16.6, 6, 2],
      [-3, 12.4, -17.4, -4, 0],
      [5.4, 13, -17, 8, 1],
      [-24, 13, -14.4, 38, 0],
      [22, 14.4, -18.4, -8, 0],
      [31, 13.6, -13, -46, 1],
      [-30, 11, -6, 78, 1],
    ),
  ],
  arches: [
    [-1, 3, 90, 0],
    [-13.4, 8, 0, 1],
  ],
  blocking: { 'curtain-lamp': 0.9 },
});

const garden = deep('glow-garden', 317, {
  name: 'The Unpicked Garden',
  tone: 'warm',
  look: {
    rules: 0xf07898,
    breaks: 0xa8f078,
    wears: 'every stalk, and the light under the pond',
    light: { color: 0xffe0e4, strength: 1.45 },
    soft: { above: 0xf0a0b0, below: 0x8c4870, strength: 1.65 },
    lamps: 0xff98a8,
    lampsLit: 0.6,
    dark: 0x180d18,
    motes: [
      { colors: [0xffffff, 0xffc8d0, 0xf07898], rise: 0.24, every: 2.6, shape: 'dot' },
      { colors: [0xf0ffd0, 0xa8f078], rise: 0.4, every: 1.2, shape: 'plus' },
    ],
    sounds: [{ effect: 'glassHum', every: [8, 16] }],
  },
  water: {
    habitat: 'garden-water',
    pool: 'rose',
    glow: { rim: 0xffb0b8, deep: 0x3c1838, light: 0xffc8c0, below: 0x90d868 },
    shines: [
      { x: -11, y: 1.3, z: 3 },
      { x: -2, y: 1.3, z: 3 },
    ],
  },
  lights: ['rose', 'coral', 'lime'],
  tall: 5,
  low: 7,
  small: 20,
  moss: 44,
  spikes: 4,
  ridges: 8,
  stands: [
    put('garden-tree', -17, -9.6, 2.6, 30, 1),
    put('garden-tree', 27.6, -16, 3, 200, 0),
    put('garden-tree', -34, -14, 2.6, 90, 0),
    ...(
      [
        [-30, -24, 6],
        [-18, -28, 7],
        [3, -26, 6],
        [16, -21, 7],
        [33.4, -10.6, 6],
        [25, -9.6, 4],
        [-31, 19, 6],
        [-20.6, 20, 7],
        [-9, 20.6, 5],
        [33.4, 17, 7],
        [35.4, 9, 4],
        [23.4, -1.6, 4],
        [-16.6, 11.4, 4],
        [0.6, -2.8, 5],
        [-31, 5, 5],
        [-20, -19, 4],
        [14, -1.4, 3],
        [9, 17.6, 3],
        [-12, -25, 5],
        [30, -21, 5],
        [-29.6, -10, 5],
        [-1, 25, 4],
        [20, 21.4, 5],
      ] as const
    ).map(([x, z, form], i) => put('garden-bloom', x, z, 0.8, i * 71, form)),
    ...stonesOf(GARDEN_CHAIN, 0),
    put('crystal-bed', ...CRYSTAL_BED, 6),
    put('garden-slide', ...GARDEN_CHAIN.door, 3),
  ],
  hangs: threads('lime', [-25, 14, -26], [8, 15, -24], [30, 15, -19], [-36, 12, -16]),
  crossed: [
    [11, -7, 90, 'coral'],
    [-26.4, 8, 0, 'rose'],
  ],
  arches: [
    [31, -5, 90, 0],
    [29.6, 5.6, 0, 1],
  ],
  // The beds where players' own crystals grow stay free.
  keep: [[...CRYSTAL_BED, 8]],
  blocking: {
    'garden-tree': 0.8,
    'garden-bloom': 0.6,
    'glow-stone': 0.8,
    'glow-source': 0.9,
    'crystal-bed': 0.95,
  },
});

const points = deep('glow-points', 331, {
  name: 'The Points',
  tone: 'warm',
  look: {
    rules: 0xf0a040,
    breaks: 0x40d8c0,
    wears: 'the small cubes that nobody carted off',
    light: { color: 0xffe8c4, strength: 1.4 },
    soft: { above: 0xe0a868, below: 0x744048, strength: 1.6 },
    lamps: 0xffb850,
    lampsLit: 0.65,
    dark: 0x181014,
    motes: [{ colors: [0xffffff, 0xffe0a0, 0xe09840], rise: 0.3, every: 3, shape: 'dot' }],
    sounds: [{ effect: 'glassHum', every: [10, 18] }],
  },
  water: {
    habitat: 'points-water',
    pool: 'amber',
    glow: { rim: 0xffd080, deep: 0x38180c, light: 0xffd890, below: 0xe88020 },
    shines: [{ x: -3, y: 1.3, z: -2 }],
  },
  lights: ['amber', 'amber', 'teal'],
  low: 5,
  small: 10,
  moss: 18,
  spikes: 7,
  ridges: 8,
  stands: [
    put('points-cubes', -9, -24.6, 1.8, 70, 1),
    put('points-cubes', 40, -17.4, 1.8, 30, 1),
    put('points-cubes', 27, -9.6, 1.8, 50, 4),
    put('points-cubes', 15.6, 18.6, 1.8, 110, 1),
    put('points-cubes', -4, 18.6, 1.8, 10, 4),
    put('points-cubes', -28.4, 17, 1.8, 0, 1),
    put('points-cubes', -36.6, 3.4, 1.8, 30, 1),
    put('points-cubes', 13.4, -6, 1, 40, 3),
    // The yard: where carts were turned, filled, mended and forgotten.
    put('points-turntable', -9, 9.6, 3.6),
    put('points-box', 24.4, 17.4, 3, 160),
    put('points-tipper', 3.4, 6.2, 2, 90, 0),
    put('points-tipper', -1.4, 6.4, 2, 84, 1),
    put('points-tipper', 25.8, -4.6, 2, 8, 2),
    put('points-tipper', 16, -4.4, 2.4, 190, 3),
    put('points-lamps', 4, -12.4, 1, 90, 0),
    put('points-lamps', -14, -9, 1, 70, 0),
    put('points-lamps', 22.6, -22.6, 1, 0, 0),
    put('points-lamps', 20.8, 0.8, 1, 0, 0),
    put('points-lamps', -25, 2.6, 1, 0, 0),
    put('points-lever', 13.2, 5.8, 1, 0, 0),
    put('points-lever', 14.4, -11.4, 1, 0, 1),
  ],
  hangs: [
    ...threads('amber', [-26, 15, -25], [-12, 14, -22], [34, 14, -24]),
    // As big as houses, and still half in the rock.
    ...hung(
      'points-great',
      [-21, 4.4, -28.4, 4, 0],
      [-36.4, 4.4, -24.4, 48, 1],
      [-4, 4.4, -28, -6, 2],
      [12.4, 0, -20.6, 0, 1],
      [35.4, 3.2, -25.4, -26, 0],
    ),
  ],
  arches: [[23.4, 11, 90, 0]],
  crossed: [[-31.6, -1.6, 0, 'amber']],
  keep: [
    [-9, 11, 3],
    [12.4, -17.6, 3.6],
    [-21, -24.6, 3],
    [-34, -21.6, 3.6],
    [-4, -25, 2.6],
    [33.6, -21.6, 3.4],
    ...(
      [
        [4, -8.4],
        [4, -16.4],
        [18.6, -22.6],
        [26.6, -22.6],
        [16.8, 0.8],
        [24.8, 0.8],
        [-29, 2.6],
        [-21, 2.6],
      ] as const
    ).map(([x, z]) => [x, z, 1] as const),
  ],
  blocking: {
    'points-cubes': 0.86,
    'points-great': 0.9,
    'points-lever': 0.7,
    'points-tipper': 0.94,
    'points-box': 0.96,
  },
});

const well = deep('glow-well', 337, {
  name: 'The Winding Well',
  tone: 'slate',
  look: {
    rules: 0x5a68e0,
    breaks: 0x40e8d0,
    wears: 'the foot of the stair, and all that shines up the shaft',
    light: { color: 0xd4dcff, strength: 1.35 },
    soft: { above: 0x8c90f0, below: 0x2c6c88, strength: 1.65 },
    lamps: 0x80a8ff,
    lampsLit: 0.6,
    dark: 0x0a0d1c,
    motes: [
      {
        colors: [0xffffff, 0x9cfff0, 0x40c8b8],
        rise: 1.1,
        every: 4,
        shape: 'dot',
        from: { x: 0.5, y: 0, z: 0.5, within: 8 },
      },
      { colors: [0xe0d8ff, 0x8a5cf0], rise: 0.2, every: 1, shape: 'plus' },
    ],
    sounds: [{ effect: 'glassHum', every: [7, 14], at: { x: 0, z: 0 } }],
  },
  lights: ['violet', 'ink', 'teal'],
  low: 5,
  small: 16,
  moss: 20,
  spikes: 5,
  ridges: 4,
  stands: [
    put('well-needle', 9, -22, 2, -20, 1),
    put('well-needle', -9, -23.6, 2, 15, 1),
    put('well-needle', 18, -13.6, 2, -40, 1),
    put('well-needle', -4.6, -11.8, 1.1, 0, 0),
    put('well-needle', 7, -11.8, 1.1, 0, 0),
    put('well-needle', -26.4, -14, 2, 60, 3),
    put('well-needle', -24.6, -1.4, 2, 90, 3),
    put('well-needle', -12, -3, 1.1, 90, 2),
    put('well-needle', -12.2, 5, 1.1, 90, 2),
    put('well-needle', -22.6, 13, 1.6, 120, 4),
    put('well-needle', -14, 21.4, 1.1, 160, 4),
    put('well-needle', 2, 13.4, 1.1, 180, 4),
    put('well-needle', 9, 21.6, 1.1, 190, 4),
    put('well-needle', 14, -5.4, 2, -70, 7),
    put('well-needle', 21.6, -3, 2, -90, 7),
    put('well-needle', 13.6, 6, 1.1, -110, 6),
    put('well-needle', 22, 10.6, 1.1, -120, 6),
  ],
  hangs: [
    ...hung('nave-chandelier', [2, 25, -21, 30, 0], [-20, 22, -17, 0, 1]),
    ...threads('ink', [-28, 18, -8], [14, 23, -22]),
  ],
  blocking: { 'well-needle': 0.8 },
});

const egg = deep('glow-egg', 347, {
  name: 'The Inside of an Egg',
  tone: 'slate',
  look: {
    rules: 0xffc050,
    breaks: 0xff7858,
    wears: 'one crystal in three',
    light: { color: 0xfff0cc, strength: 1.5 },
    soft: { above: 0xffc870, below: 0xa86038, strength: 1.7 },
    lamps: 0xffc860,
    lampsLit: 0.7,
    dark: 0x14121c,
    motes: [{ colors: [0xffffff, 0xfff0b0, 0xffc050], rise: 0.12, every: 4, shape: 'plus' }],
    sounds: [{ effect: 'glassHum', every: [6, 11], at: { x: 0, z: 0 } }],
  },
  water: {
    habitat: 'egg-water',
    pool: 'egg',
    glow: { rim: 0xffe090, deep: 0x5c2c10, light: 0xfff0b0, below: 0xffa830 },
    shines: [{ x: -1.5, y: 1.2, z: 1.8 }],
  },
  lights: ['amber', 'coral'],
  tall: 3,
  low: 5,
  small: 10,
  moss: 8,
  hangs: hung('last-hang', [-4, 11, -6, 0, 0]).map(
    ([, x, y, z, turn]): Row => ['glow-threads', x, y, z, turn, LIGHTS.indexOf('amber')],
  ),
});

/** Tight and dark: one light in the middle of it, and moss to go by. */
const breatheIn = deep('glow-breathe', 349, {
  name: 'The Breathe-In',
  tone: 'fern',
  look: {
    rules: 0x48b878,
    breaks: 0x58e0d0,
    wears: 'the last bend before the ledge',
    light: { color: 0xd0f8dc, strength: 1.2 },
    soft: { above: 0x60b088, below: 0x306c58, strength: 1.6 },
    lamps: 0xa8f070,
    lampsLit: 0.9,
    dark: 0x08120f,
    motes: [{ colors: [0xe0ffc0, 0x90d860], rise: 0.1, every: 1.4, shape: 'dot' }],
    sounds: [{ effect: 'waxDrip', every: [3, 8] }],
  },
  lights: ['lime', 'teal'],
  small: 7,
  moss: 46,
  spikes: 9,
  stands: [put('breathe-lamp', 3.4, 4.8, 1.4)],
  hangs: threads('lime', [-25.4, 8.4, -15.6], [6.4, 8, -9.4]),
  arches: [
    [-16, -6, 0, 1],
    [-20, 12.6, 75, 0],
    [17, 3, 0, 1],
  ],
  blocking: { 'breathe-lamp': 0.8 },
});

const parlour = deep('glow-parlour', 353, {
  name: 'The Damp Parlour',
  tone: 'fern',
  look: {
    rules: 0x90e058,
    breaks: 0xff88b0,
    wears: 'the caps that nobody sits under',
    light: { color: 0xecffd4, strength: 1.4 },
    soft: { above: 0xa0d078, below: 0x486848, strength: 1.6 },
    lamps: 0xc0f078,
    lampsLit: 0.6,
    dark: 0x0c1412,
    motes: [
      { colors: [0xffffff, 0xe8ffb0, 0x90e058], rise: 0.34, every: 3.4, shape: 'dot' },
      { colors: [0xffe0ec, 0xff88b0], rise: 0.2, every: 1, shape: 'plus' },
    ],
    sounds: [{ effect: 'waxDrip', every: [3, 8] }],
  },
  water: {
    habitat: 'parlour-water',
    pool: 'damp',
    glow: { rim: 0xc8f890, deep: 0x14301c, light: 0xd0ffa0, below: 0x30b898 },
    shines: [
      { x: -7, y: 1.3, z: -1 },
      { x: 7, y: 1.3, z: 0 },
    ],
  },
  lights: ['lime', 'amber', 'rose'],
  low: 3,
  small: 12,
  moss: 56,
  spikes: 4,
  ridges: 7,
  stands: [
    put('parlour-cap', -33, -21, 3, 0, 2),
    put('parlour-cap', 0.6, -14, 2.4, 80, 8),
    put('parlour-cap', 30, -23, 3, 30, 5),
    put('parlour-cap', 34.6, -2.6, 2.6, 200, 2),
    put('parlour-cap', -33, 14.4, 2.6, 0, 8),
    ...(
      [
        [-20, -24, 1],
        [-15, -10, 7],
        [-37, -10, 4],
        [14, -25, 7],
        [28, -12.4, 1],
        [16.4, -4.6, 4],
        [29, 14.6, 7],
        [13, 21, 1],
        [-14, 20.6, 4],
        [-20, 2, 1],
        [2, 21, 6],
        [-6, -25, 3],
        [36, -14, 3],
        [-31.6, 1, 6],
        [-17, 6, 0],
        [9, 5.8, 3],
        [-24, -22, 0],
        [23, -21, 6],
        [31, 6.8, 0],
        [15, 13, 0],
        [-28, 19.6, 3],
      ] as const
    ).map(([x, z, form], i) => put('parlour-cap', x, z, form % 3 ? 1.5 : 1, i * 67, form)),
    put('parlour-seat', 24, 19.6, 1.2, -20, 0),
    put('parlour-seat', 21.4, 20.4, 1.4, 0, 1),
    put('parlour-seat', 18.6, 20.8, 1.2, 30, 0),
  ],
  hangs: [
    ...threads('lime', [-24, 16, -24], [10, 16, -26], [22, 17, -25], [-38, 14, -14]),
    ...threads('rose', [-12, 16, -24], [34, 15, -18]),
  ],
  arches: [[21, 1, 0, 0]],
  blocking: { 'parlour-cap': 0.6, 'parlour-seat': 0.9 },
});

const shallows = deep('glow-shallows', 359, {
  name: 'The Lit Shallows',
  tone: 'slate',
  look: {
    rules: 0x30d8c8,
    breaks: 0xb8f060,
    wears: 'one leaf in four of every book',
    light: { color: 0xd4fff8, strength: 1.45 },
    soft: { above: 0x78d8d8, below: 0x305c98, strength: 1.7 },
    lamps: 0x70f0e0,
    lampsLit: 0.6,
    dark: 0x08101c,
    motes: [
      { colors: [0xffffff, 0xb0fff0, 0x30d8c8], rise: 0.3, every: 3.4, shape: 'dot' },
      { colors: [0xe8ffc0, 0xb8f060], rise: 0.2, every: 1.2, shape: 'plus' },
    ],
    sounds: [
      { effect: 'waxDrip', every: [3, 8] },
      { effect: 'glassHum', every: [9, 16] },
    ],
  },
  water: {
    habitat: 'lit-shallows',
    pool: 'lit',
    glow: { rim: 0x90fff0, deep: 0x0c2450, light: 0xc0fff4, below: 0x18b0c8 },
    shines: [
      { x: -14, y: 1.5, z: 4 },
      { x: 4, y: 1.5, z: -4 },
      { x: 20, y: 1.5, z: 6 },
      { x: 2, y: 1.5, z: 14 },
    ],
  },
  lights: ['teal', 'ice', 'lime'],
  tall: 5,
  low: 8,
  small: 24,
  moss: 40,
  spikes: 5,
  ridges: 7,
  stands: [
    ...(
      [
        [-42, -26, 2],
        [-30, -31, 5],
        [-10, -23, 1],
        [8, -29.6, 4],
        [20.4, -26, 1],
        [31.6, -22, 2],
        [40, -20, 4],
        [36.6, -8, 1],
        [31, -9, 0],
        [-41.6, -7, 1],
        [-29, -8, 4],
        [-33, 24.4, 2],
        [-20, 27, 3],
        [-8, 26.6, 1],
        [6, 27.4, 0],
        [33, 23, 4],
        [30, 14, 1],
        [-4.6, 6.8, 0],
        [12, 1.4, 3],
        [-20, -16, 1],
        [2, -17.6, 3],
      ] as const
    ).map(([x, z, form], i) =>
      put('shallows-book', x, z, [1, 1.6, 2.2][form % 3] ?? 2, (i * 77) % 360, form),
    ),
  ],
  hangs: [
    ...hung('last-hang', [-10, 20, -28, 0, 1], [30, 19, -25, 90, 1]),
    ...threads('teal', [-34, 20, -29], [14, 18, -29], [40, 16, -20]),
    ...threads('ice', [2, 19, -30]),
    ...(
      [
        [-15, 10, 0],
        [-14, -4, 1],
        [2, -7, 2],
        [17, -4, 0],
        [22, 1, 1],
        [3, 11.4, 2],
        [19, 12, 1],
        [-20, -1, 2],
      ] as const
    ).map(([x, z, form], i): Row => ['shallows-lily', x, -0.33, z, i * 61, form]),
  ],
  arches: [
    [30, -14, 90, 0],
    [-8, 23, 90, 1],
  ],
  crossed: [[-36, -8, 0, 'teal']],
  // The landing of the raft, and the foot of the ladder.
  keep: [
    [26.4, 17, 3],
    [-38, 17, 2.4],
  ],
  blocking: { 'shallows-book': 0.7 },
});

const siding = deep('glow-siding', 367, {
  name: 'The Wrong Siding',
  tone: 'warm',
  look: {
    rules: 0xff5848,
    breaks: 0x48f0d0,
    wears: 'a fleck in the opal, and nothing else',
    light: { color: 0xffd8c8, strength: 1.4 },
    soft: { above: 0xf08068, below: 0x803048, strength: 1.65 },
    lamps: 0xff7850,
    lampsLit: 0.75,
    dark: 0x180a10,
    motes: [
      { colors: [0xffffff, 0xffc090, 0xff5848], rise: 0.6, every: 4, shape: 'dot' },
      { colors: [0xffd8f0, 0xe050c0], rise: 0.3, every: 1.4, shape: 'plus' },
    ],
    sounds: [{ effect: 'glassHum', every: [6, 12], at: { x: -8, z: -11 } }],
  },
  water: {
    habitat: 'siding-water',
    pool: 'opal',
    glow: { rim: 0xffb098, deep: 0x380c18, light: 0xffc8a0, below: 0xe03838 },
    shines: [{ x: -7.5, y: 1.2, z: 3 }],
  },
  lights: ['coral', 'magenta', 'amber'],
  tall: 3,
  low: 4,
  small: 10,
  moss: 14,
  ridges: 2,
  stands: [put('siding-opal', 5.6, -9.4, 4, -10), put('siding-wreck', 11.4, 4.6, 1.6, 40)],
  hangs: threads('coral', [-12, 12, -13]),
  blocking: { 'siding-opal': 0.86, 'siding-wreck': 0.9 },
});

/** A river in the dark, with one lantern at its bend and small lights overhead. */
const reach = deep('glow-reach', 373, {
  name: 'The Dark Reach',
  tone: 'deep',
  look: {
    rules: 0x283c80,
    breaks: 0xb8f0c0,
    wears: 'the small lights overhead',
    light: { color: 0xb4c0f0, strength: 1.05 },
    soft: { above: 0x4c5ca4, below: 0x28326c, strength: 1.6 },
    lamps: 0xa0dcff,
    lampsLit: 0.9,
    dark: 0x04060f,
    motes: [{ colors: [0xffffff, 0xb8f0c0, 0x406880], rise: 0.05, every: 1.6, shape: 'dot' }],
    sounds: [{ effect: 'gutterRuns', every: [5, 12] }],
  },
  water: {
    habitat: 'dark-reach',
    pool: 'reach',
    glow: { rim: 0x90a8d8, deep: 0x04081c, light: 0x3c6488, below: 0x142860 },
    shines: [],
  },
  lights: ['ink', 'dawn'],
  small: 12,
  moss: 26,
  spikes: 24,
  ridges: 12,
  stands: [put('reach-lantern', 0.4, -2.4, 1.6, 0)],
  hangs: hung(
    'reach-stars',
    [-40, 13, -8, 0, 0],
    [-31, 14, -2, 60, 1],
    [-22, 12.6, 5, 120, 2],
    [-13, 14, 9, 30, 3],
    [-4, 13, 4, 200, 4],
    [10, 13.4, -7, 80, 5],
    [18, 14, -10, 10, 0],
    [27, 13, -5, 240, 1],
    [35, 13.6, 3, 160, 2],
    [43, 13, 7, 300, 3],
    [-18, 14, -3, 20, 4],
    [24, 14, 2, 100, 5],
  ),
});

const beams = deep('glow-beams', 379, {
  name: 'The Crossed Beams',
  tone: 'frost',
  look: {
    rules: 0xa8e0ff,
    breaks: 0xffd890,
    wears: 'every third beam, and the glow from below',
    light: { color: 0xecf8ff, strength: 1.45 },
    soft: { above: 0xa0c8f0, below: 0x3c7890, strength: 1.7 },
    lamps: 0xc0ecff,
    lampsLit: 0.6,
    dark: 0x0a1020,
    motes: [
      { colors: [0xffffff, 0xd0f4ff, 0x90c0e0], rise: -0.16, every: 2.4, shape: 'dot' },
      {
        colors: [0xffffff, 0xa0ffd8, 0x50c0a8],
        rise: 0.9,
        every: 3,
        shape: 'plus',
        from: { x: 0, y: -2, z: 0, within: 18 },
      },
    ],
    sounds: [{ effect: 'glassHum', every: [6, 13], at: { x: 0, z: 0 } }],
  },
  water: {
    habitat: 'beams-water',
    pool: 'cold',
    glow: { rim: 0xc8f0ff, deep: 0x102448, light: 0xe0f8ff, below: 0x48b0d0 },
    shines: [{ x: 35, y: 1.3, z: 17 }],
  },
  lights: ['ice', 'ice', 'dawn'],
  tall: 5,
  low: 8,
  small: 22,
  moss: 24,
  spikes: 6,
  ridges: 6,
  stands: [
    put('beams-stump', -40, -22, 2, 30, 0),
    put('beams-stump', -20, -27, 2, -20, 1),
    put('beams-stump', 24, -26.4, 2, 10, 0),
    put('beams-stump', 38.6, -14, 2, 70, 0),
    put('beams-stump', -36.4, 20, 2, 0, 1),
    put('beams-stump', -12, 25, 3, 12, 2),
    put('beams-stump', 23, 27, 2, 200, 1),
    put('beams-stump', -29, 9.4, 1.6, 100, 1, 0.8),
    put('beams-stump', -8, -18.4, 1.4, 45, 1, 0.8),
    ...stonesOf(BEAMS_CHAIN, 1),
  ],
  hangs: [
    ...hung(
      'beams-great',
      [-6, 15, -26, 18, 0],
      [16, 17.4, -29, -24, 1],
      [-32, 13.6, -21, 62, 2],
      [34, 14, -20, -52, 4],
      [-2, -7.5, -6, 32, 3],
      [2, -11, 6, -38, 0],
      [8, -5.4, -4, 75, 2],
    ),
  ],
  arches: [[-33.6, 7, 0, 0]],
  crossed: [[-14, 21, 105, 'ice']],
  // The landing of the raft, and the chain of light to the door.
  keep: [[28.6, 17, 2.4]],
  blocking: { 'beams-stump': 0.7, 'glow-stone': 0.8, 'glow-source': 0.9 },
});

/** The caverns between the Nave and the Last Light, from the top down. */
export const DEEP_CAVES: readonly InsideRoom[] = [
  wetCurtain,
  garden,
  points,
  well,
  egg,
  breatheIn,
  parlour,
  shallows,
  siding,
  reach,
  beams,
];
