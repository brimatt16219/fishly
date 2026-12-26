import { innThings } from '../../maps/innThings.ts';
import { postThings } from '../../maps/postThings.ts';
import type { PlacePart } from '../types.ts';
import { SLAB } from './digs.ts';
import { boxOf, clear, groundOf, grown, LEVEL, landOf, type Row, SHAPE } from './shape.ts';

/**
 * The camp of the survey: a landing on the cold sand, six tents and a red kettle,
 * between the grey rim and the first green fern. It has been a camp for forty
 * years, and nobody has put up a wall: they will be done by the spring.
 */
const { ground: Y, sand: SAND } = LEVEL;

const LAMPS: readonly Row[] = [
  ['bit-lamp-post', 2.6, SAND, 82.4, 0, 0],
  ['bit-lamp-post', -3.6, Y, 71.2, 0, 1],
  ['bit-lamp-post', 15.2, Y, 62.8, 0, 0],
  ['bit-lamp-post', -20.4, Y, 60.2, 0, 1],
  ['bit-lamp-post', 3.2, Y, 47.6, 0, 0],
];

/** The six tents: whose each is stands with its people, who come with the tale of the place (task 5.69.4). */
const TENTS: readonly Row[] = [
  // The inn: the long one, with the beds in it.
  ['day-tent', -10.6, Y, 55.4, 18, 2],
  // The surveyor's, with a table before it.
  ['day-tent', 12.8, Y, 52.6, -20, 1],
  // The cook's, by the kettle.
  ['day-tent', 16.4, Y, 58.6, -52, 0],
  // The painter's, the hatter's, and one with a great many jars before it.
  ['day-tent', -12.8, Y, 72.2, 62, 0],
  ['day-tent', -25.6, Y, 56.2, 34, 1],
  ['day-tent', 23.8, Y, 67.6, -64, 0],
];

const THINGS: readonly Row[] = [
  ...postThings('old-daylight'),
  ...innThings('old-daylight'),
  ...TENTS,
  ['day-kettle', 6.8, Y, 59.4, 20],
  // Round the kettle: whoever is not walking is here.
  ['day-log-seat', 4, Y, 61.6, 128],
  ['day-log-seat', 9.6, Y, 62.4, 40],
  ['bit-stool', 9.4, Y, 57.2],
  ['bit-mugs', 9.4, Y + 0.45, 57.2, 40],
  ['bit-crate', 11.2, Y, 60.4, 24, 1],
  ['bit-sack', 12, Y, 61.4, 0, 0],
  // The buyer's boards, on the left of the way in.
  ['stall-shelves', 9.6, Y, 74.2, -30],
  ['bit-tub', 12.2, Y, 73, 30],
  ['bit-crate', 7.6, Y, 75.8, 12, 0],
  ['bit-fish-line', 13.4, Y, 75.4, -20],
  // The survey: forty years of flags, a table under papers, and a level on three legs.
  ['day-level', 8.4, Y, 48.6, 30],
  ['bit-table', 14.8, Y, 55.4, -20, 0],
  ['bit-map', 14.8, Y + 0.72, 55.4, 10],
  ['bit-chair', 13.4, Y, 56.4, 160, 0],
  ['day-flag', 4.4, Y, 43.2, 20],
  ['day-flag', -7.4, Y, 46.8, 200],
  ['day-flag', 20.8, Y, 47.6, 100],
  ['day-flag', -31.2, Y, 51.4, 40],
  ['day-flag', 34.6, Y, 63.2, 300],
  // What a camp has.
  ['bit-washing', -17.6, Y + 2.2, 66.2, 80, 0],
  ['bit-bucket', -7.2, Y, 59.4, 0, 0],
  ['bit-crate', -15.2, Y, 60.8, 40, 2],
  ['bit-keg', 18.8, Y, 56, 20, 0],
  ['bit-coil', -4.4, SAND, 82.2],
  ['bit-oars', 6.2, SAND, 81.6, 30],
  ['rowboat', 11.6, SAND, 81.4, 74, 0],
  ['bit-signpost', 2.6, Y, 66, 20, 0],
  ['bench', -4.2, Y, 50.2, 160],
  ['bench', -24.8, Y, 74, 20],
  // The painter has got as far as the sky.
  ['day-easel', -8.6, Y, 73.8, 200],
];

const standing: readonly Row[] = [...LAMPS, ...THINGS];
const GROWN = grown(
  'camp',
  {
    count: 116,
    seed: 6910,
    avoid: [clear(5, 60, 11, 9), clear(0, 76, 7, 7), clear(-42, 60.4, 3)],
    seeds: [
      // Close to the light the first of them are green; the rest have been waiting.
      { model: 'dawn-treefern', variant: 0, room: 1.7, often: 2 },
      { model: 'dawn-treefern', variant: 1, room: 2.4, often: 1 },
      { model: 'dawn-fern', variant: 1, room: 1.2, often: 5 },
      { model: 'dawn-fern', variant: 0, room: 0.7, often: 6 },
      { model: 'dawn-cycad', variant: 0, room: 0.9, often: 2 },
      { model: 'dawn-rush', variant: 0, room: 0.7, often: 3 },
      { model: 'dawn-curl', variant: 0, room: 0.5, often: 2 },
      { model: 'dawn-cushion', variant: 1, room: 0.8, often: 2 },
    ],
  },
  standing,
);

export const CAMP: PlacePart = {
  id: 'camp',
  box: boxOf('camp'),
  givesWay: true,
  shore: [['isle-old-daylight-camp', 0, 0, 0]],
  walkways: [
    ['dock-straight', 0, 0, 85.4],
    ['dock-straight', 0, 0, 88.4],
    ['dock-end', 0, 0, 91.7],
  ],
  lamps: LAMPS,
  // The slab that the bones are laid on (`bones.ts`).
  things: [...THINGS, ['bone-slab', SLAB.x, Y, SLAB.z, SLAB.turn], ...GROWN],
  land: landOf('camp'),
  waters: [
    {
      habitat: 'rim-bay',
      outline: [
        [-138, 20],
        [-138, 60],
        [-110, 92],
        [-60, 108],
        [0, 112],
        [50, 106],
        [84, 92],
        [120, 66],
        [138, 30],
        [138, 0],
        [118, 0],
        [108, 38],
        [94, 41],
        [57, 38],
        [56, 72],
        [44, 77],
        [0, 81],
        [-60, 78],
        [-104, 52],
        [-114, 20],
      ],
    },
  ],
  terraces: [groundOf('camp')],
  blocking: {
    'day-tent': 1,
    'bone-slab': 1,
    'day-kettle': 1,
    'day-log-seat': 1,
    'day-level': 0.6,
    'day-easel': 0.6,
    'day-stone-beast': 0.8,
    'day-ribs': 1,
    'day-skull': 1,
    'day-nest': 1,
  },
  sounds: [
    { effect: 'kettleSings', x: 6.8, z: 59.4, every: { least: 8, most: 20 }, size: 1 },
    { effect: 'canvasFlaps', x: -10.6, z: 57, every: { least: 9, most: 24 }, size: 1 },
  ],
};

/** Where the evening is seen from the camp, for whoever does not walk down to it. */
export const CAMP_EDGE = SHAPE.ways.lake[0]?.[0] ?? [0, 44];
