/**
 * What lies inside Mistmere Fen (task 5.9), and is one thing now and another
 * while the bell rings:
 *
 * - the kitchen of a house under the chimney on which Aunt Posset keeps her
 *   kettle. One stands on its landing and fishes in the room below, whose fire
 *   burns under the water. The bell empties it: one walks down the stair, and
 *   out by the front door into the old street.
 * - the room under the tower, for whoever has found the bell's tongue: the
 *   tower as the water shows it, upside down, with the second bell in its
 *   floor like a pond.
 * - a larder cut in the High Moss, where nothing ever goes off.
 *
 * The outlines are in `fenInsides.json`, which Blender builds the shells from
 * (`tools/models/inside_fen.py`).
 */

import type { Inside, RoomShape } from '../insideTypes.ts';
import { onMoss } from '../maps/highMoss.ts';
import type { Row } from '../maps/rows.ts';
import shapes from './fenInsides.json' with { type: 'json' };

const rooms = shapes.rooms as unknown as Record<string, RoomShape>;
const shapeOf = (id: string): RoomShape => {
  const shape = rooms[id];
  if (!shape) throw new Error(`There is no outline of ${id}`);
  return shape;
};
/** The middle of Mistmere Fen in the sea, as `sea.ts` has it: it cannot be read from there without a circle. */
export const FEN_AT = { x: -316, z: -236 } as const;
/** A spot in the Fen, round its own middle, in the sea's metres. */
const outside = (x: number, z: number) => ({ x: FEN_AT.x + x, z: FEN_AT.z + z });

/** The floor of these rooms, and the landing of the kitchen. */
export const FLOOR = 1;
export const LANDING = 2.9;
/** The shelf over the landing: what is put on it stays dry. */
export const TOP_SHELF = { x: -2.6, y: 4.5, z: -5.3 } as const;
/** Where the little boat lies on the kitchen floor on the last evening. */
export const LITTLE_BOAT = { x: -0.4, z: 3.4 } as const;

const larder = onMoss(-38.4, 4.6);
const larderFront = onMoss(-38.4, 5.4);

export const FEN_INSIDES: readonly Inside[] = [
  {
    id: 'under-the-kettle',
    name: 'Under the kettle',
    of: 'mistmere-fen',
    pack: 'fen',
    rooms: [
      {
        id: 'drowned-kitchen',
        name: 'The house under the kettle',
        shape: shapeOf('drowned-kitchen'),
        look: {
          rules: 0x2f6e74,
          breaks: 0xffa24a,
          wears: 'a fire that burns under the water',
          light: { color: 0xc8f0ea, strength: 0.9 },
          soft: { above: 0x8cc4c8, below: 0x447880, strength: 1.35 },
          lamps: 0xffa850,
          lampsLit: 0.45,
          dark: 0x07131a,
          underfoot: 'boards',
          rain: 0.35,
          motes: [
            // Bubbles off the hearth, all the way up.
            {
              colors: [0xffffff, 0xd8fff0, 0x8ff0e0, 0x4cc8c2],
              rise: 0.55,
              every: 2.4,
              shape: 'ring',
              from: { x: 2.4, y: 2.6, z: -2.1, within: 0.8 },
            },
          ],
          sounds: [
            { effect: 'drip', every: [5, 11] },
            { effect: 'crockery', every: [16, 34], at: { x: 5, z: -1 } },
          ],
        },
        past: {
          look: {
            light: { color: 0xffe2b4, strength: 1.35 },
            soft: { above: 0xe8c89c, below: 0x8a5c44, strength: 1.3 },
            lampsLit: 0.5,
            motes: [
              {
                colors: [0xffe0a0, 0xf79a3e, 0xb8502e],
                rise: 0.7,
                every: 2.6,
                shape: 'dot',
                from: { x: 2.4, y: 1.8, z: -2.2, within: 0.4 },
              },
            ],
            sounds: [{ effect: 'crockery', every: [6, 13], at: { x: 2.4, z: 1.4 } }],
          },
          thenOnly: [
            ['laid-supper', 2.3, 1.86, 1.4, 0],
            ['hearth-blaze', 2.4, FLOOR, -2.66, 0],
            ['kiln-cat', 0.6, FLOOR, -1.4, 40],
          ],
          nowOnly: [
            ['afloat-things', 1.6, 2.6, 1.9, 0],
            ['hearth-under', 2.4, 2.6, -2.5, 0],
          ],
          folk: [
            { as: 'woman', x: 4.1, y: FLOOR, z: -1.6, turn: -70 },
            { as: 'man', x: 4.4, y: FLOOR, z: 3.2, turn: -110 },
            // Nan, who can be talked to (`fenTale.ts`).
            { as: 'child', x: -1.2, y: FLOOR, z: 2.2, turn: 45 },
          ],
        },
        pools: [
          {
            area: 'mistmere-within',
            habitat: 'flooded-kitchen',
            pool: 'kitchen',
            glow: { rim: 0xa8f0d8, deep: 0x1f7f86, light: 0xf0fff4 },
            shines: [
              { x: -2, y: 3.4, z: -2.6 },
              { x: 2.4, y: 3.2, z: -2.6 },
              { x: 5, y: 3.4, z: -2.6 },
              { x: -3.5, y: 3.4, z: 2.6 },
            ],
            shapes: 6,
          },
        ],
        walkways: [['kitchen-flight', -2.6, FLOOR, -3, 0]],
        walls: [
          [
            [-3.45, -3],
            [-3.45, -0.5],
          ],
          [
            [-1.75, -3],
            [-1.75, -0.5],
          ],
        ],
        things: [
          // Down on the floor. What is tall enough looks out of the water.
          ['kitchen-hearth', 2.4, FLOOR, -3, 0],
          ['kitchen-table', 2.3, FLOOR, 1.4, 0],
          ['stopped-clock', 5.8, FLOOR, -2.5, -20],
          ['kitchen-dresser', -3.4, FLOOR, 3, 90],
          ['fen-mat', 4.6, FLOOR, 4.6, 0],
          // Up on the landing, where somebody sleeps, or did.
          ['little-bed', -5.3, LANDING, -4.4, 0],
          ['sea-chest', -5.6, LANDING, 0.4, 90],
          ['string-of-onions', -5.9, LANDING, 4.6, 0],
          ['kettle-chain', 0.4, LANDING, -4.9, 0],
        ],
        hung: [
          ['sooty-ladder', 4.8, LANDING, -5.55, 0],
          ['top-shelf', TOP_SHELF.x, LANDING, -5.55, 0],
          ['landing-window', -6.35, LANDING, -1.4, 90],
          ['herb-line', -6.35, LANDING, 2.6, 90],
        ],
        blocking: {
          'kitchen-hearth': 0.9,
          'kitchen-table': 0.95,
          'stopped-clock': 0.9,
          'kitchen-dresser': 0.95,
          'little-bed': 0.95,
          'sea-chest': 0.9,
          'string-of-onions': 0.8,
          'kettle-chain': 0.5,
        },
      },
    ],
    doors: [
      {
        id: 'kettle-flue',
        kind: 'ladder',
        a: {
          // The stump of a chimney with Aunt Posset's kettle on it.
          ...outside(49.21, 3.11),
          reach: 1.7,
          label: 'Climb down the chimney',
          stand: { ...outside(48.1, 2.4), facing: 45 },
        },
        b: {
          room: 'drowned-kitchen',
          x: 4.8,
          z: -4.9,
          reach: 1.4,
          label: 'Climb up',
          stand: { x: 4.6, z: -3.9, facing: 0 },
        },
      },
      {
        // There only while the bell rings, from either side: the floor behind it is under water.
        id: 'kettle-door',
        kind: 'door',
        a: {
          ...outside(49.4, 7.6),
          reach: 1.3,
          label: 'Knock and go in',
          stand: { ...outside(49.2, 6.5), facing: 180 },
        },
        b: {
          room: 'drowned-kitchen',
          x: 4.6,
          z: 4.8,
          reach: 0.7,
          label: 'Go out',
          stand: { x: 3.6, z: 3.6, facing: 180 },
        },
      },
    ],
  },
  {
    id: 'under-the-bell',
    name: 'Under the bell',
    of: 'mistmere-fen',
    pack: 'fen',
    rooms: [
      {
        id: 'second-bell',
        name: 'The tower in the water',
        shape: shapeOf('second-bell'),
        look: {
          rules: 0x44508e,
          breaks: 0xe0b04a,
          wears: 'the gold lip of the bell',
          light: { color: 0xc8d4ff, strength: 0.85 },
          soft: { above: 0x8c9cdc, below: 0x46549a, strength: 1.3 },
          lamps: 0xcfdcf6,
          lampsLit: 0.4,
          dark: 0x080a18,
          underfoot: 'boards',
          // Everything here falls up.
          motes: [
            { colors: [0xffffff, 0xcfdcf6, 0x8fa0e0], rise: 0.35, every: 2.6, shape: 'dot' },
            {
              colors: [0xffffff, 0xffe9a8, 0xe0b04a],
              rise: 0.7,
              every: 1.4,
              shape: 'plus',
              from: { x: 0, y: 1, z: 0.3, within: 3.4 },
            },
          ],
          sounds: [{ effect: 'bellHum', every: [9, 18], at: { x: 0, z: 0 } }],
        },
        past: {
          look: {
            light: { color: 0xffe6b0, strength: 1.2 },
            soft: { above: 0xe0c48c, below: 0x6c5c8c, strength: 1.35 },
            lamps: 0xffc860,
            lampsLit: 0.6,
          },
        },
        pools: [
          {
            area: 'mistmere-within',
            habitat: 'second-bell',
            pool: 'bell',
            glow: { rim: 0xf0f6ff, deep: 0x3f56b8, light: 0xffffff },
            shines: [
              { x: -4.4, y: 1.6, z: -1.4 },
              { x: 4.4, y: 1.6, z: -1.4 },
              { x: 0, y: 1.6, z: -4.2 },
              { x: 0, y: 1.6, z: 4.8 },
            ],
            shapes: 4,
          },
        ],
        things: [
          ['bell-lip', 0, FLOOR, 0.3, 0],
          ['up-lamp', -6.2, FLOOR, -4, 0],
          ['up-lamp', 6.2, FLOOR, -4, 0],
          ['up-lamp', -6.4, FLOOR, 4.2, 0],
          ['up-lamp', 6.2, FLOOR, 4.6, 0],
          ['up-rope', 4.9, FLOOR, -5.4, 0],
          ['up-rope', -5.2, FLOOR, 5.6, 0],
          ['up-stool', 5.6, FLOOR, 1.2, 30],
          ['eight-pegs', -5.6, FLOOR, 0.2, 90],
          ['fen-mat', 1.4, FLOOR, 7.3, 0],
        ],
        hung: [
          ['up-window', -2.6, FLOOR, -7.55, 0],
          ['up-window', 2.6, FLOOR, -7.55, 0],
          ['up-stair', -8.35, FLOOR, -0.4, 90],
        ],
        blocking: { 'up-lamp': 0.7, 'up-rope': 0.6, 'up-stool': 0.8, 'eight-pegs': 0.8 },
      },
    ],
    doors: [
      {
        id: 'bell-stair',
        kind: 'stairs',
        opens: { quest: { id: 'the-second-bell' } },
        shut: 'A lid with no handle. It hums a little, like somebody who is waiting to be given something back.',
        a: {
          ...outside(17.35, 17.35),
          reach: 1.7,
          label: 'Go down under the bell',
          stand: { ...outside(16.2, 16.2), facing: 45 },
        },
        b: {
          room: 'second-bell',
          x: 1.4,
          z: 7.4,
          reach: 0.7,
          label: 'Up the stair, or down it',
          stand: { x: 1.4, z: 5.8, facing: 180 },
        },
      },
    ],
  },
  {
    id: 'in-the-moss',
    name: 'In the High Moss',
    of: 'mistmere-fen',
    pack: 'fen',
    rooms: [
      {
        id: 'cold-larder',
        name: 'The cold larder',
        shape: shapeOf('cold-larder'),
        look: {
          rules: 0x5a3f34,
          breaks: 0xb8e24a,
          wears: 'moss that gives back what light there is',
          light: { color: 0xf0e8c0, strength: 0.95 },
          soft: { above: 0xb0a878, below: 0x5c4a3c, strength: 1.25 },
          lamps: 0xc8f060,
          lampsLit: 0.5,
          dark: 0x120d0b,
          underfoot: 'grass',
          motes: [{ colors: [0xf0ffb0, 0xb8e24a, 0x6f8a45], rise: 0.06, every: 1.8, shape: 'dot' }],
          sounds: [{ effect: 'drip', every: [7, 15] }],
        },
        things: [
          ['butter-barrel', -1.9, FLOOR, -1, 20],
          ['kept-cake', 0.4, FLOOR, -1.3, 0],
          ['kept-boots', 2.1, FLOOR, 0.2, -30],
          ['gold-moss', -2.2, FLOOR, 1, 0],
          ['gold-moss', 2.4, FLOOR, -1.4, 90, 1],
          ['fen-mat', 0, FLOOR, 1.75, 0],
        ],
        blocking: { 'butter-barrel': 0.9, 'kept-cake': 0.9, 'kept-boots': 0.8 },
      },
    ],
    doors: [
      {
        id: 'larder-crawl',
        kind: 'crawl',
        a: {
          ...outside(larder.x, larder.z),
          reach: 1.7,
          label: 'Crawl into the peat',
          stand: { ...outside(larderFront.x, larderFront.z), facing: 45 },
        },
        b: {
          room: 'cold-larder',
          x: 0,
          z: 1.9,
          reach: 0.8,
          label: 'Crawl out',
          stand: { x: 0, z: 0.8, facing: 180 },
        },
      },
    ],
  },
];

/** What of the Fen's rooms stands only in the past, for tests and for Blender. */
export const FEN_PAST_ROWS: readonly Row[] = FEN_INSIDES.flatMap(({ rooms: all }) =>
  all.flatMap(({ past }) => [...(past?.thenOnly ?? []), ...(past?.nowOnly ?? [])]),
);
