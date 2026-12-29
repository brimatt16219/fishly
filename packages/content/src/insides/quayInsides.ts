/**
 * What lies inside Lanternquay (task 5.8): the lighthouse from its keeper's
 * room to the lamp and the view over the harbour; the warehouse, where all that
 * was ever lost at sea waits for somebody to ask for it; and, behind a door
 * that stays shut for a long time, the harbour that the town was built on top
 * of. The outlines are in `quayInsides.json`, which Blender builds the shells
 * from (`tools/models/inside_quay.py`).
 */

import type { Inside, RoomShape } from '../insideTypes.ts';
import { at } from '../maps/quayPlaces.ts';
import type { Row } from '../maps/rows.ts';
import shapes from './quayInsides.json' with { type: 'json' };

const rooms = shapes.rooms as unknown as Record<string, RoomShape>;
const shapeOf = (id: string): RoomShape => {
  const shape = rooms[id];
  if (!shape) throw new Error(`There is no outline of ${id}`);
  return shape;
};

/** The floor of every one of these rooms. */
export const QUAY_FLOOR = 1;
const FLOOR = QUAY_FLOOR;
const LOFT = 2.4;
const LANDING = 2.6;
const OLD_QUAY = 2.3;
/** The water of the old harbour. */
const GOLD_WATER = 0.74;

/** How far below the gallery the town lies, drawn small. */
const FAR_DOWN = -9.4;
/** The foot of the tower in it, under the middle of the gallery. */
const FOOT = { x: 0, z: 0 } as const;

/** The window of the root on top of the light, from the middle of the room (`rootWindow.ts`). */
export const WINDOW_AT = { x: -2.9, z: 2.9, turn: 45 } as const;

/** What keeps the door of the old harbour shut: three lamps over it, from left to right. */
export const LOW_DOOR = { ...at.lowDoor(), turn: 0 } as const;
export const LOW_LIGHTS = 'three-lights-down';
/** The step of the tale from which it is open. */
export const LOW_OPENS_FROM = 4;

/** Where one's own lamp goes, among those of everybody who ever lit this town. */
export const OWN_HOOK = { x: 0, z: -1.75 } as const;
/** Under the first grating of the market street. */
export const GRATING = { x: 0, z: -2.6 } as const;

const OWN_LAMP_HUNG = { id: LOW_LIGHTS, from: 6 } as const;

const RACKS = [-5.1, -1.7, 1.7, 5.1] as const;

export const QUAY_INSIDES: readonly Inside[] = [
  {
    id: 'the-lighthouse',
    name: 'The lighthouse',
    of: 'lanternquay',
    pack: 'quay',
    rooms: [
      {
        id: 'keepers-room',
        name: "The keeper's room",
        shape: shapeOf('keepers-room'),
        look: {
          rules: 0xa7c3cc,
          breaks: 0xc24a3e,
          wears: 'the stair, the kettle and her blanket',
          light: { color: 0xfff6e6, strength: 1.6 },
          soft: { above: 0xe2ecee, below: 0x7f8a94, strength: 1.35 },
          lampsLit: 0.25,
          dark: 0x11181d,
          underfoot: 'boards',
          rain: 0.3,
          motes: [
            {
              colors: [0xffffff, 0xdce6ea, 0xa8b8c0],
              rise: 0.7,
              every: 2,
              shape: 'dot',
              from: { x: -3.1, y: 2.3, z: -2.5, within: 0.12 },
            },
          ],
          sounds: [{ effect: 'clockTick', every: [6, 12] }],
        },
        things: [
          ['tower-stair', 2.2, FLOOR, -2.4, 0],
          ['keeper-stove', -3, FLOOR, -2.6, 45],
          ['keeper-bed', -3.4, FLOOR, 0.9, 90],
          ['log-table', 0.1, FLOOR, 0.2, 8],
          ['braided-rug', 0.1, FLOOR, 1.1, 0],
          ['oil-cans', 3.7, FLOOR, 1, -90],
          ['quay-mat', 0, FLOOR, 4.2, 0],
        ],
        hung: [
          ['weather-glass', -0.9, FLOOR, -4.65, 0],
          ['coat-hooks', 3.35, FLOOR, 3.35, -135],
          ['round-window', 0.6, FLOOR, -4.65, 0],
          ['round-window', -4.65, FLOOR, -0.9, 90],
        ],
        blocking: {
          'tower-stair': 0.86,
          'keeper-stove': 0.8,
          'keeper-bed': 0.95,
          'log-table': 0.95,
          'oil-cans': 0.9,
        },
      },
      {
        id: 'clock-room',
        name: 'The long weight',
        shape: shapeOf('clock-room'),
        // A narrow dark room between a pale one and the open sky.
        look: {
          rules: 0x3a3352,
          breaks: 0xc8a040,
          wears: 'the wheels that turn the great lamp',
          light: { color: 0xd8dcff, strength: 1.05 },
          soft: { above: 0x8f8ab4, below: 0x4a4468, strength: 1.45 },
          lampsLit: 0.42,
          dark: 0x0d0b16,
          underfoot: 'boards',
          rain: 0.4,
          sounds: [{ effect: 'clockTick', every: [2, 4], at: { x: 0, z: -2 } }],
        },
        things: [
          ['tower-stair', -1.9, FLOOR, 1.7, 180],
          ['stair-head', 1.9, FLOOR, 1.9, 0],
          ['great-clockwork', 0, FLOOR, -2.3, 0],
          ['clock-weight', 1.5, FLOOR, -0.8, 0],
        ],
        hung: [
          ['clock-lamp', -2.55, FLOOR, -2.55, 45],
          ['tally-marks', 2.55, FLOOR, -2.55, -45],
        ],
        blocking: { 'tower-stair': 0.86, 'great-clockwork': 0.95, 'clock-weight': 0.8 },
      },
      {
        id: 'lamp-room',
        name: 'The top of the light',
        shape: shapeOf('lamp-room'),
        // It has the light of the sky, whatever hour that is. What is written here only stands in for it.
        openAir: true,
        view: { zoom: 1, down: 4.4 },
        look: {
          rules: 0x5b8fb0,
          breaks: 0xffd27a,
          wears: 'the great lamp, and every small one below',
          light: { color: 0xfff8ec, strength: 1.6 },
          soft: { above: 0xd8ecf8, below: 0x8a9aa8, strength: 1.3 },
          dark: 0x1f5f7c,
          sounds: [{ effect: 'gull', every: [18, 40] }],
        },
        things: [
          ['gallery-rail', 0, FLOOR, 0, 0],
          ['great-lens', 0, FLOOR, 0, 0],
          ['old-frame', 0, FLOOR, 0, 45],
          ['stair-head', 3.7, FLOOR, -1.2, 0],
          ['spyglass', 3.1, FLOOR, 2.7, 45],
          ['root-window', WINDOW_AT.x, FLOOR, WINDOW_AT.z, WINDOW_AT.turn],
          ['tower-shaft', FOOT.x, FAR_DOWN, FOOT.z, 0],
          ['little-sea', FOOT.x, FAR_DOWN, FOOT.z, 0],
          ['little-isles', FOOT.x, FAR_DOWN, FOOT.z, 0],
          ['little-land', FOOT.x, FAR_DOWN, FOOT.z, 0],
          ['little-town', FOOT.x, FAR_DOWN, FOOT.z, 0, 0],
          ['little-town', FOOT.x, FAR_DOWN, FOOT.z, 0, 1],
          ['little-wood', FOOT.x, FAR_DOWN, FOOT.z, 0],
          ['little-lamps', FOOT.x, FAR_DOWN, FOOT.z, 0],
        ],
        // The feet of the old frame.
        walls: [
          [
            [-3.96, 0.71],
            [-3.39, 0.14],
            [-2.83, 0.71],
            [-3.39, 1.27],
            [-3.96, 0.71],
          ],
          [
            [0.14, -3.39],
            [0.71, -3.96],
            [1.27, -3.39],
            [0.71, -2.83],
            [0.14, -3.39],
          ],
        ],
        blocking: { 'great-lens': 0.9, spyglass: 0.7, 'root-window': 0.6 },
      },
    ],
    doors: [
      {
        id: 'lighthouse-door',
        kind: 'door',
        a: {
          ...at.lighthouse(0.5, 1.55),
          reach: 1.7,
          label: 'Go in',
          stand: { ...at.lighthouse(1, 2.9), facing: 0 },
        },
        b: {
          room: 'keepers-room',
          x: 0,
          z: 4.35,
          reach: 0.75,
          label: 'Go out',
          stand: { x: 0, z: 3.1, facing: 180 },
        },
      },
      {
        id: 'tower-stair-low',
        kind: 'stairs',
        a: {
          room: 'keepers-room',
          x: 1.9,
          z: -0.6,
          reach: 0.6,
          label: 'Climb',
          stand: { x: 1.9, z: 0.8, facing: 0 },
        },
        b: {
          room: 'clock-room',
          x: 1.9,
          z: 1.9,
          reach: 0.55,
          label: 'Down',
          stand: { x: 1.5, z: 0.5, facing: 180 },
        },
      },
      {
        id: 'tower-stair-high',
        kind: 'stairs',
        a: {
          room: 'clock-room',
          x: -1.1,
          z: -0.05,
          reach: 0.7,
          label: 'Climb on',
          stand: { x: 0.4, z: 1.6, facing: 0 },
        },
        b: {
          room: 'lamp-room',
          x: 3.7,
          z: -1.2,
          reach: 0.6,
          label: 'Down',
          stand: { x: 3.7, z: 0.5, facing: -45 },
        },
      },
    ],
  },
  {
    id: 'the-warehouse',
    name: 'The warehouse',
    of: 'lanternquay',
    pack: 'quay',
    rooms: [
      {
        id: 'lost-property',
        name: 'Lost Property',
        shape: shapeOf('lost-property'),
        look: {
          rules: 0x8a5f3a,
          breaks: 0x6fc0dc,
          wears: 'a blue label on everything',
          light: { color: 0xffe8c8, strength: 1.35 },
          soft: { above: 0xe0ccb0, below: 0x74583f, strength: 1.4 },
          lamps: 0xffb060,
          lampsLit: 0.4,
          dark: 0x17100a,
          underfoot: 'boards',
          rain: 0.5,
          motes: [{ colors: [0xfff0d0, 0xe0c090, 0xa88858], rise: -0.07, every: 2, shape: 'dot' }],
          sounds: [{ effect: 'clockTick', every: [7, 13], at: { x: 0.9, z: -3.9 } }],
        },
        walkways: [['crate-steps', 3.8, FLOOR, -1.5, 0]],
        things: [
          ['claims-counter', -2.6, FLOOR, -0.9, 0],
          ['lost-clock', 1.5, FLOOR, -4, 0],
          ['hat-mountain', 5.2, FLOOR, 2.9, 0],
          ['lost-lady', 6.1, FLOOR, 0.2, -90],
          ['boot-row', 1.2, FLOOR, 1.5, 0],
          ['umbrella-tub', -6, FLOOR, 3.7, 0],
          ['lost-tub', 1.6, FLOOR, 3.6, 12],
          ['large-egg', -5.6, FLOOR, 0.6, 30],
          ['not-lost-yet', 5, LOFT, -4.1, 0],
          ['quay-mat', -2.6, FLOOR, 4.1, 0],
        ],
        hung: [
          ['lost-shelf', -5.2, FLOOR, -4.55, 0, 0],
          ['lost-shelf', -1.7, FLOOR, -4.55, 0, 1],
          ['lost-shelf', -6.95, FLOOR, -1.9, 90, 2],
        ],
        blocking: {
          'claims-counter': 1,
          'lost-clock': 1,
          'hat-mountain': 0.8,
          'lost-lady': 0.8,
          'boot-row': 0.9,
          'umbrella-tub': 0.8,
          'lost-tub': 0.9,
          'large-egg': 0.8,
          'not-lost-yet': 1,
          'lost-shelf': 1,
        },
      },
    ],
    doors: [
      {
        id: 'warehouse-door',
        kind: 'door',
        a: {
          ...at.warehouse(0, 5.1),
          reach: 1.6,
          label: 'Go in',
          stand: { ...at.warehouse(0, 5.7), facing: 0 },
        },
        b: {
          room: 'lost-property',
          x: -2.6,
          z: 4.25,
          reach: 0.75,
          label: 'Go out',
          stand: { x: -2.6, z: 3, facing: 180 },
        },
      },
    ],
  },
  {
    id: 'under-the-town',
    name: 'Under the town',
    of: 'lanternquay',
    pack: 'low-harbour',
    rooms: [
      {
        id: 'under-lane',
        name: 'Under the lane',
        shape: shapeOf('under-lane'),
        // Bare, on purpose: a stair, a grating, and a glow from round the corner.
        look: {
          rules: 0x5c5a54,
          breaks: 0xffc45a,
          wears: 'the light that has run down the steps',
          light: { color: 0xe8e2d4, strength: 0.8 },
          soft: { above: 0x989488, below: 0x80663c, strength: 1.1 },
          lampsLit: 0.3,
          dark: 0x0e0d0b,
          sounds: [{ effect: 'drip', every: [4, 9], at: { x: 0, z: -5 } }],
        },
        walkways: [['quay-flight', 0, FLOOR, 3, 180]],
        things: [
          ['quay-mat-low', 0, LANDING, 5.65, 0],
          ['grate-light', GRATING.x, FLOOR, GRATING.z, 0],
          ['gold-spill', 0, FLOOR, -5.6, 0],
        ],
        hung: [['gold-arch', 0, FLOOR, -6.15, 0]],
        walls: [
          [
            [-1.1, 3],
            [-1.1, -0.1],
          ],
          [
            [1.1, 3],
            [1.1, -0.1],
          ],
        ],
      },
      {
        id: 'low-harbour',
        name: 'The low harbour',
        shape: shapeOf('low-harbour'),
        look: {
          rules: 0x1f4a44,
          breaks: 0xffc45a,
          wears: 'the water, and whatever has been in it',
          light: { color: 0xc8f0dc, strength: 0.75 },
          soft: { above: 0x6fa898, below: 0x8a6a30, strength: 1.3 },
          lamps: 0xffc060,
          lampsLit: 0.4,
          dark: 0x050f0d,
          motes: [
            {
              colors: [0xfffbe0, 0xffd27a, 0xe09a4e],
              rise: 0.45,
              every: 3.4,
              shape: 'dot',
              from: { x: -0.5, y: 0.9, z: 1, within: 6 },
            },
            {
              colors: [0xf0f8e8, 0xa8c8b0],
              rise: -0.3,
              every: 1.4,
              shape: 'dot',
              from: { x: -3, y: 6, z: -7, within: 0.7 },
            },
          ],
          sounds: [
            { effect: 'drip', every: [4, 10] },
            { effect: 'ropeCreak', every: [16, 34], at: { x: -10.6, z: 0 } },
          ],
        },
        turns: [
          {
            once: { quest: OWN_LAMP_HUNG },
            look: {
              light: { color: 0xe4f4d0, strength: 0.95 },
              soft: { above: 0x86b8a0, below: 0xa07c38, strength: 1.45 },
            },
          },
        ],
        pools: [
          {
            area: 'low-harbour',
            habitat: 'sunk-light',
            pool: 'gold',
            glow: { rim: 0xfff2b8, deep: 0xb08c2c, light: 0xffffe8 },
            shines: [
              { x: -7.6, y: 1.6, z: -2.4 },
              { x: 0, y: 1.6, z: -3.2 },
              { x: 6.6, y: 1.6, z: -2 },
              { x: -7, y: 1.6, z: 4 },
              { x: 5.6, y: 1.6, z: 4.4 },
            ],
          },
        ],
        walkways: [
          ['old-pier', 1.2, FLOOR, 5.3, 180],
          ['quay-steps', -10.4, FLOOR, -5.2, 0],
          ['quay-steps', 9.8, FLOOR, -5.2, 0],
        ],
        walls: [
          [
            [0.35, 5.2],
            [0.35, 0.9],
            [2.05, 0.9],
            [2.05, 5.2],
          ],
        ],
        things: [
          ['drowned-post', -5.4, GOLD_WATER, -1.4, 0],
          ['drowned-post', 5.2, GOLD_WATER, 2.6, 40],
          ['drowned-post', 4.2, GOLD_WATER, -1.9, 70],
          ['drowned-boat', -4.6, GOLD_WATER, 2.4, 62],
          ['lamp-skiff', -10.8, FLOOR, -0.4, 14],
          ['old-crane', 10.4, FLOOR, 1.4, -90],
          ['old-bollard', -8, FLOOR, 5.9, 0],
          ['old-bollard', 8.4, FLOOR, -2.6, 0],
          ['old-bollard', -3.4, FLOOR, 6.4, 0],
          ['old-bollard', 6.6, FLOOR, 6.4, 0],
          ['lamp-crates', 11.2, FLOOR, 5.4, -30],
          ['lamp-crates', -9.4, FLOOR, 7, 20],
          ['grate-light', -3, OLD_QUAY, -7, 0],
          ['grate-light', 2, OLD_QUAY, -7, 0],
          ['old-bench', -0.5, OLD_QUAY, -8.3, 0],
          ['quay-face', -5.7, FLOOR, -5.2, 0],
          ['quay-face', 0.7, FLOOR, -5.2, 0],
          ['quay-face', 5.4, FLOOR, -5.2, 0],
          ['old-lamp-line', -1.6, FLOOR, 0.4, 0],
          ['old-lamp-line', 6.7, FLOOR, 0.4, 0],
          ['lamp-crates', -7.2, OLD_QUAY, -8, 10],
        ],
        hung: [
          ['town-arch', -8.4, OLD_QUAY, -8.95, 0, 0],
          ['town-arch', -3, OLD_QUAY, -8.95, 0, 1],
          ['town-arch', 2, OLD_QUAY, -8.95, 0, 0],
          ['lamp-arch', 6.6, OLD_QUAY, -8.95, 0],
          ['stair-arch', -12.95, FLOOR, 3.4, 90],
          ['water-mark', 12.95, FLOOR, 1.6, -90],
        ],
        blocking: {
          'lamp-skiff': 0.85,
          'old-crane': 0.8,
          'old-bollard': 0.8,
          'lamp-crates': 0.9,
          'old-bench': 0.9,
        },
      },
      {
        id: 'wall-of-lamps',
        name: 'Everybody who lit it',
        shape: shapeOf('wall-of-lamps'),
        look: {
          rules: 0x5a5068,
          breaks: 0xffd27a,
          wears: 'one lamp, and in the end every one',
          lampsLit: 0.35,
          light: { color: 0xdcd6ee, strength: 0.85 },
          soft: { above: 0xa098b8, below: 0x5c5070, strength: 1.2 },
          dark: 0x0c0a12,
          underfoot: 'boards',
          motes: [
            { colors: [0xf0e8ff, 0xb0a4c8, 0x78708c], rise: -0.06, every: 1.6, shape: 'dot' },
          ],
        },
        turns: [
          {
            once: { quest: OWN_LAMP_HUNG },
            look: {
              light: { color: 0xffe4b8, strength: 1.2 },
              soft: { above: 0xd8b890, below: 0x80604c, strength: 1.5 },
            },
            shines: RACKS.map((x) => ({ x, y: FLOOR + 1.7, z: -1.2, color: 0xffb860 })),
          },
        ],
        things: [
          ...RACKS.map((x, i): Row => ['lamp-rack', x, FLOOR, -2.1, 0, i % 2]),
          ['own-hook', OWN_HOOK.x, FLOOR, OWN_HOOK.z, 0],
        ],
        hung: [['stair-arch', -6.95, FLOOR, 0.7, 90]],
        blocking: { 'lamp-rack': 1, 'own-hook': 0.8 },
      },
    ],
    doors: [
      {
        id: 'low-door',
        kind: 'door',
        opens: { quest: { id: LOW_LIGHTS, from: LOW_OPENS_FROM } },
        shut: 'Cold iron. Three dark lamps hang over it, and warm light comes in under it.',
        a: {
          x: LOW_DOOR.x,
          z: LOW_DOOR.z + 1.5,
          reach: 1.7,
          label: 'Try the low door',
          stand: { x: LOW_DOOR.x, z: LOW_DOOR.z + 2.5, facing: 0 },
        },
        b: {
          room: 'under-lane',
          x: 0,
          z: 5.75,
          reach: 0.6,
          label: 'Up to the town',
          stand: { x: 0, z: 4.5, facing: 180 },
        },
      },
      {
        id: 'under-lane-stairs',
        kind: 'stairs',
        a: {
          room: 'under-lane',
          x: 0,
          z: -5.7,
          reach: 0.7,
          label: 'Go on down',
          stand: { x: 0, z: -4.4, facing: 0 },
        },
        b: {
          room: 'low-harbour',
          x: -12.5,
          z: 3.4,
          reach: 0.75,
          label: 'Up to the lane',
          stand: { x: -11.2, z: 3.4, facing: 90 },
        },
      },
      {
        id: 'lamp-arch-door',
        kind: 'door',
        a: {
          room: 'low-harbour',
          x: 6.6,
          z: -8.5,
          reach: 0.7,
          label: 'Go in',
          stand: { x: 6.6, z: -7.1, facing: 0 },
        },
        b: {
          room: 'wall-of-lamps',
          x: -6.5,
          z: 0.7,
          reach: 0.7,
          label: 'Go out',
          stand: { x: -5.3, z: 0.7, facing: 90 },
        },
      },
    ],
  },
];
