/**
 * What lies inside Coral Steps (task 5.7): the house of the woman who makes the
 * village's cups, with a stair behind her kiln that goes down to the scullery
 * of whoever the great stair was made for; and the painter's room on the second
 * step. The outlines are in `coralInsides.json`, which Blender builds the
 * shells from (`tools/models/inside_coral.py`).
 *
 * The people of the village are the measure of everything in the first room and
 * of nothing in the third: there a spoon is a bridge and a bar of soap is a boat.
 */

import type { Inside, RoomShape } from '../insideTypes.ts';
import type { Row } from '../maps/rows.ts';
import shapes from './coralInsides.json' with { type: 'json' };

const rooms = shapes.rooms as unknown as Record<string, RoomShape>;
const shapeOf = (id: string): RoomShape => {
  const shape = rooms[id];
  if (!shape) throw new Error(`There is no outline of ${id}`);
  return shape;
};

/** The middle of Coral Steps in the sea, as `sea.ts` has it: it cannot be read from there without a circle. */
export const CORAL_AT = { x: 128, z: 380 } as const;
const outside = (x: number, z: number) => ({ x: CORAL_AT.x + x, z: CORAL_AT.z + z });

/** The floor of every one of these rooms. */
export const FLOOR = 1;
/** The kiln's hearth, the draining rack and the landing of the stair, over that. */
const HEARTH = 1.3;
const RACK = 2.4;
const LANDING = 2.6;

/** Where the lamps of the scullery hang, round its middle. */
export const SCULLERY_LAMPS = [
  { id: 'lamp-tap', x: -9.2, z: -5.4 },
  { id: 'lamp-spoon', x: 4.4, z: -6.2 },
  { id: 'lamp-door', x: 9.4, z: 5 },
] as const;
/** The strainer that the sink runs out by, and where one stands to lift it. */
export const STRAINER = { x: -7.8, z: 4.6 } as const;
/** The bar of soap. */
export const SOAP = { x: -8.7, z: 1.7 } as const;
/** The tap the stream comes in by. */
export const TAP = { x: -1.4, z: -4.9 } as const;

/** Rings of cups on the high shelf, the eighth of them clean. */
export const RINGS = Array.from({ length: 8 }, (_, i) => ({ x: -7.35 + i * 2.1, z: -0.7 }));

const plates: Row[] = [
  ['great-plate', -10.3, FLOOR, -3.3, 90, 0],
  ['great-plate', -10.3, FLOOR, 3.6, 90, 1],
  ['great-plate', -6.4, FLOOR, -7.1, 0, 1],
];

const LAMP_LIT = { id: 'cups-that-went-under', from: 3 } as const;

export const CORAL_INSIDES: readonly Inside[] = [
  {
    id: 'under-the-steps',
    name: 'Under Coral Steps',
    of: 'coral-steps',
    pack: 'coral',
    rooms: [
      {
        id: 'cup-house',
        name: "The cup maker's house",
        shape: shapeOf('cup-house'),
        look: {
          rules: 0xc98a5e,
          breaks: 0x3f7aa6,
          wears: 'the glaze on every cup',
          light: { color: 0xfff0dc, strength: 1.5 },
          soft: { above: 0xeadccc, below: 0x84665a, strength: 1.35 },
          lamps: 0xff9a4a,
          lampsLit: 0.3,
          dark: 0x1b110e,
          underfoot: 'boards',
          rain: 0.25,
          motes: [
            {
              colors: [0xffe0a0, 0xf79a3e, 0xb8502e],
              rise: 0.7,
              every: 2.5,
              shape: 'dot',
              from: { x: -3.2, y: 2.4, z: -1.9, within: 0.35 },
            },
          ],
          sounds: [{ effect: 'kilnTick', every: [5, 11], at: { x: -3.2, z: -2 } }],
        },
        walkways: [['hearth-step', -1.75, FLOOR, -0.85, 45]],
        things: [
          ['cup-kiln', -3.1, HEARTH, -2.1, 40],
          ['throwing-wheel', 0.5, FLOOR, -1.1, 20],
          ['cup-table', 3.1, FLOOR, 0.2, 90],
          ['clay-tub', -3.9, FLOOR, 1, 10],
          ['rag-rug', 0.9, FLOOR, 1, 0],
          ['way-mat', 1.4, FLOOR, 2.95, 0],
          ['cup-crate', -3.7, FLOOR, 2.7, 8, 0],
          ['cup-crate', 4.1, FLOOR, 2.7, -14, 1],
        ],
        hung: [
          ['cup-shelf', 0.3, FLOOR, -3.55, 0, 0],
          ['back-door', 2.9, FLOOR, -3.55, 0],
          ['cup-shelf', -4.75, FLOOR, 1.7, 90, 1],
        ],
        blocking: {
          'cup-kiln': 0.9,
          'throwing-wheel': 0.85,
          'cup-table': 0.95,
          'clay-tub': 0.85,
          'cup-crate': 0.9,
          'cup-shelf': 1,
        },
      },
      {
        id: 'cup-stair',
        name: 'The papered stair',
        shape: shapeOf('cup-stair'),
        // Nothing to see, on purpose: a plain brown stair between a warm room and a cold bright one.
        look: {
          rules: 0x6f6258,
          breaks: 0x4cc8c2,
          wears: 'the light from below',
          light: { color: 0xe8dccb, strength: 0.75 },
          soft: { above: 0x9a9290, below: 0x4e6e74, strength: 1.1 },
          lampsLit: 0.26,
          dark: 0x100f13,
          sounds: [{ effect: 'drip', every: [4, 9], at: { x: 0, z: -6 } }],
        },
        walkways: [['cellar-flight', 0, FLOOR, 1.5, 180]],
        things: [
          ['paper-roll', 1.15, LANDING, 3.6, 25],
          ['way-mat', 0, LANDING, 4.35, 0],
          ['low-light', 0, FLOOR, -4.2, 0],
        ],
        hung: [
          ['bright-arch', 0, FLOOR, -4.55, 0],
          ['torn-paper', -1.55, LANDING, 3.1, 90],
          ['stair-lamp', -1.55, LANDING, 1.9, 90],
        ],
        blocking: { 'paper-roll': 0.8 },
        walls: [
          [
            [-1.1, 1.5],
            [-1.1, -1.6],
          ],
          [
            [1.1, 1.5],
            [1.1, -1.6],
          ],
        ],
      },
      {
        id: 'scullery',
        name: 'The Scullery',
        shape: shapeOf('scullery'),
        look: {
          rules: 0x2f3a70,
          breaks: 0xf0a8bc,
          wears: 'the bar of soap and its bubbles',
          light: { color: 0xc4d6ff, strength: 0.72 },
          soft: { above: 0x7f92d2, below: 0x3c4c90, strength: 1.35 },
          dark: 0x080b1a,
          motes: [
            // Bubbles, off the soap and off the water.
            {
              colors: [0xffffff, 0xffd0dc, 0x8ff0ff, 0xa98bdb],
              rise: 0.42,
              every: 1.6,
              shape: 'ring',
              from: { x: SOAP.x, y: FLOOR + 0.8, z: SOAP.z, within: 1 },
            },
            {
              colors: [0xe8fff8, 0x8fe3cf, 0x4cc8c2],
              rise: 0.5,
              every: 2.2,
              shape: 'dot',
              from: { x: -0.8, y: 0.9, z: -0.9, within: 5 },
            },
          ],
          sounds: [
            { effect: 'drip', every: [3, 8] },
            { effect: 'crockery', every: [14, 30], at: { x: 8.6, z: -5 } },
          ],
        },
        turns: [
          {
            once: { quest: LAMP_LIT },
            look: {
              light: { color: 0xffe6c0, strength: 0.95 },
              soft: { above: 0x98a6dc, below: 0x54609c, strength: 1.5 },
            },
            shines: SCULLERY_LAMPS.map(({ x, z }) => ({
              x: x + 0.46,
              y: FLOOR + 1.6,
              z: z + 0.3,
              color: 0xffa850,
            })),
          },
        ],
        pools: [
          {
            area: 'scullery',
            habitat: 'sink',
            pool: 'sink',
            glow: { rim: 0xc8fff0, deep: 0x1f9fb0, light: 0xf4fff8 },
            shines: [
              { x: -5.6, y: 1.5, z: -3.4 },
              { x: 0.4, y: 1.5, z: -4.2 },
              { x: -5.6, y: 1.5, z: 1.8 },
              { x: 0, y: 1.5, z: 2.4 },
              { x: 4.8, y: 1.5, z: -0.8 },
            ],
            shapes: 5,
          },
        ],
        falls: [{ x: TAP.x, z: TAP.z, out: 0.5, from: 3.1, to: 0.74, width: 0.7 }],
        walkways: [
          ['spoon-bridge', 2.4, FLOOR, -0.9],
          ['saucer-steps', 8.8, FLOOR, -2.6],
        ],
        walls: [
          [
            [1.68, -4.6],
            [1.68, 2.8],
          ],
          [
            [3.12, -4.6],
            [3.12, 2.8],
          ],
        ],
        things: [
          ['great-tap', TAP.x, FLOOR, -5.9, 0],
          ['soap-bar', SOAP.x, FLOOR, SOAP.z, 78],
          ['dish-brush', -3.4, FLOOR, 5.9, 30],
          ['green-light', 10.4, FLOOR, 1.6, 0],
          ['sink-chain', 5.9, FLOOR, 3.3, 0],
          ['great-thimble', 7.6, FLOOR, 6, 20],
          ['spoon-bowl', 2.4, FLOOR, 4.95, 0],
          ['cup-lift', 7.7, RACK, -6.4, 0],
          ['great-plate', 10.6, RACK, -4.2, -90, 2],
          ['strainer-rim', STRAINER.x, FLOOR, STRAINER.z, 0],
          ...plates,
          ...SCULLERY_LAMPS.map(({ x, z }): Row => ['lamp-stand', x, FLOOR, z, 0]),
        ],
        hung: [
          ['scullery-arch', -10.95, FLOOR, -0.9, 90],
          ['crawl-hole', 11.15, FLOOR, 1.6, -90],
          ['great-cloth', 2, FLOOR, -7.55, 0],
          ['great-ladle', 5.4, FLOOR, -7.55, 0],
        ],
        blocking: {
          'great-tap': 0.8,
          'great-plate': 0.9,
          'soap-bar': 0.8,
          'dish-brush': 0.35,
          'great-thimble': 0.85,
          'cup-lift': 0.8,
          'lamp-stand': 0.8,
        },
      },
      {
        id: 'high-shelf',
        name: 'The high shelf',
        shape: shapeOf('high-shelf'),
        // Nearly bare, on purpose: a long pale board, one small lamp, and what stood there.
        look: {
          rules: 0xb9b4cc,
          breaks: 0xffb454,
          wears: 'one lamp that somebody has kept lit',
          lampsLit: 0.45,
          light: { color: 0xdfe4ff, strength: 0.8 },
          soft: { above: 0xb0b0d8, below: 0x4c5488, strength: 1.2 },
          dark: 0x090b18,
          underfoot: 'boards',
          motes: [{ colors: [0xffffff, 0xcfd4f0, 0x8088b8], rise: -0.12, every: 2, shape: 'dot' }],
        },
        things: [
          ['cup-rings', 0, FLOOR, RINGS[0]?.z ?? 0, 0],
          ['cup-lift', -8.7, FLOOR, -1.9, 0],
          ['kept-lamp', 8.5, FLOOR, -1.6, 0],
        ],
        blocking: { 'cup-lift': 0.8, 'kept-lamp': 0.8 },
      },
    ],
    doors: [
      {
        id: 'cup-house-door',
        kind: 'door',
        a: {
          ...outside(-16.15, 3.1),
          reach: 1.6,
          label: 'Go in',
          stand: { ...outside(-16.15, 3.9), facing: 0 },
        },
        b: {
          room: 'cup-house',
          x: 1.4,
          z: 3.1,
          reach: 0.75,
          label: 'Go out',
          stand: { x: 1.4, z: 1.9, facing: 180 },
        },
      },
      {
        id: 'cup-house-back',
        kind: 'door',
        opens: { quest: { id: 'cups-that-went-under', from: 2 } },
        shut: 'There is a door behind the paper. It is stuck fast with paste and good intentions.',
        a: {
          room: 'cup-house',
          x: 2.9,
          z: -3.05,
          reach: 0.8,
          label: 'Try the back door',
          stand: { x: 2.9, z: -1.7, facing: 0 },
        },
        b: {
          room: 'cup-stair',
          x: 0,
          z: 4.4,
          reach: 0.6,
          label: 'Back to the house',
          stand: { x: 0, z: 3.3, facing: 180 },
        },
      },
      {
        id: 'scullery-stairs',
        kind: 'stairs',
        a: {
          room: 'cup-stair',
          x: 0,
          z: -4.2,
          reach: 0.7,
          label: 'Go on down',
          stand: { x: 0, z: -2.9, facing: 0 },
        },
        b: {
          room: 'scullery',
          x: -10.5,
          z: -0.9,
          reach: 0.75,
          label: 'Up the stairs',
          stand: { x: -9.2, z: -0.9, facing: 90 },
        },
      },
      {
        id: 'scullery-lift',
        kind: 'lift',
        a: {
          room: 'scullery',
          x: 7.7,
          z: -5.6,
          reach: 1.3,
          label: 'Ride the cup up',
          stand: { x: 7.7, z: -4.9, facing: 0 },
        },
        b: {
          room: 'high-shelf',
          x: -8.7,
          z: -1.1,
          reach: 1.3,
          label: 'Ride the cup down',
          stand: { x: -7.9, z: 0.4, facing: 90 },
        },
      },
      {
        id: 'wet-way',
        kind: 'crawl',
        a: {
          ...outside(18.2, 13.9),
          reach: 1.7,
          label: 'Squeeze in',
          stand: { ...outside(18.2, 15), facing: 0 },
        },
        b: {
          room: 'scullery',
          x: 10.6,
          z: 1.6,
          reach: 1,
          label: 'Squeeze out',
          stand: { x: 9.4, z: 1.6, facing: -90 },
        },
      },
    ],
  },
  {
    id: 'the-studio',
    name: "Tobias Wren's room",
    of: 'coral-steps',
    pack: 'coral',
    rooms: [
      {
        id: 'studio',
        name: "The painter's room",
        shape: shapeOf('studio'),
        look: {
          rules: 0xf0e6cc,
          breaks: 0xc24a3e,
          wears: 'one red chair, for whoever sits still',
          light: { color: 0xfff4dc, strength: 1.7 },
          soft: { above: 0xf0ead8, below: 0xa89a90, strength: 1.45 },
          dark: 0x1a1716,
          underfoot: 'boards',
          rain: 0.3,
          motes: [{ colors: [0xfffbe8, 0xf0dca8, 0xc0a878], rise: -0.08, every: 2, shape: 'dot' }],
        },
        things: [
          ['window-light', 0.4, FLOOR, -0.6, 0],
          ['easel-tall', 1.1, FLOOR, 0.3, -30],
          ['red-chair', -0.9, FLOOR, -1.1, 60],
          ['paint-table', 3.4, FLOOR, 0.1, 90],
          ['canvas-stack', -3.7, FLOOR, 1.9, 80],
          ['painter-bed', -3.2, 1.4, -1.9, 0],
          ['paint-drips', 0.9, FLOOR, 1.6, 20],
          ['way-mat', 0, FLOOR, 2.95, 0],
        ],
        hung: [
          ['studio-window', -0.2, FLOOR, -3.35, 0],
          ['crooked-picture', 2.6, FLOOR, -3.35, 0],
          ['picture-row', -4.35, FLOOR, 1.9, 90],
        ],
        blocking: {
          'easel-tall': 0.8,
          'red-chair': 0.85,
          'paint-table': 0.95,
          'canvas-stack': 0.9,
          'painter-bed': 0.95,
        },
      },
      {
        id: 'behind-the-picture',
        name: 'Behind the picture',
        shape: shapeOf('behind-the-picture'),
        look: {
          rules: 0x8ea2b2,
          breaks: 0xffa84a,
          wears: 'one lit window in every picture',
          lampsLit: 0.14,
          light: { color: 0xd8e6f0, strength: 1 },
          soft: { above: 0xa8bccb, below: 0x566878, strength: 1.35 },
          dark: 0x0e141b,
          underfoot: 'boards',
          motes: [{ colors: [0xf0f6fa, 0xb8c8d4, 0x7f92a2], rise: 0.05, every: 2, shape: 'dot' }],
        },
        things: [
          ['doubtful-canvas', -1.9, FLOOR, 0.4, 50, 0],
          ['doubtful-canvas', 2.1, FLOOR, 0.3, -48, 1],
          ['painter-stool', 0.1, FLOOR, 0.2, 10],
          ['way-mat', 0, FLOOR, 1.6, 0],
        ],
        hung: [['doubtful-pictures', 0, FLOOR, -2.55, 0]],
        blocking: { 'doubtful-canvas': 0.8, 'painter-stool': 0.8 },
      },
    ],
    doors: [
      {
        id: 'studio-door',
        kind: 'door',
        a: {
          ...outside(-17.05, -8.45),
          reach: 1.6,
          label: 'Go in',
          stand: { ...outside(-17.05, -7.6), facing: 0 },
        },
        b: {
          room: 'studio',
          x: 0,
          z: 3.1,
          reach: 0.75,
          label: 'Go out',
          stand: { x: 0, z: 2, facing: 180 },
        },
      },
      {
        id: 'picture-crawl',
        kind: 'crawl',
        a: {
          room: 'studio',
          x: 2.6,
          z: -2.7,
          reach: 1.5,
          label: 'Straighten the picture',
          stand: { x: 2.6, z: -1.6, facing: 0 },
        },
        b: {
          room: 'behind-the-picture',
          x: 0,
          z: 1.7,
          reach: 0.8,
          label: 'Climb back out',
          stand: { x: 0, z: 1.1, facing: 180 },
        },
      },
    ],
  },
];
