import { edgeWalls } from '../../maps/edges.ts';
import { POST_BLOCKING, postThings } from '../../maps/postThings.ts';
import type { Corner } from '../../types.ts';
import shape from '../theDangles.json' with { type: 'json' };
import type { PlaceData } from '../types.ts';
import { DANGLES_AT } from './at.ts';

const deck = shape.deck as unknown as readonly Corner[];
/** The bobber stands in the middle of its float, and the page moves it (`apps/client/src/dangles`). */
export const BOBBER = shape.bobber;
export const DECK = shape.level;

const round = (count: number, radius: number, x = 0, z = 0): Corner[] =>
  Array.from({ length: count }, (_, i): Corner => {
    const angle = (1 - i / count) * Math.PI * 2;
    return [
      Math.round((x + Math.sin(angle) * radius) * 100) / 100,
      Math.round((z + Math.cos(angle) * radius) * 100) / 100,
    ];
  });
const hull = round(16, BOBBER.radius + 0.1, BOBBER.x, BOBBER.z);

/**
 * What the sea has of the Dangles (task 5.68.1): the shadows of isles that hang far above,
 * lines as thick as masts that come down out of nothing, water that falls though it does
 * not rain, and in the middle a red and white bobber as big as a house, with a door. The
 * isles themselves are an inside (`insides/danglesInsides.ts`).
 */
export const THE_DANGLES: PlaceData = {
  sea: {
    id: 'the-dangles',
    name: 'The Dangles',
    note: 'Shadows of isles on the water, and none to be seen. Ring in the bobber.',
    ...DANGLES_AT,
    radius: 110,
  },
  area: 'the-dangles',
  shore: [['isle-the-dangles', 0, 0, 0]],
  walkways: [
    ['dock-straight', 0, 0, 11.6],
    ['dock-end', 0, 0, 14.9],
  ],
  lamps: [
    ['dangles-lamp', -4.6, DECK, 8, 0],
    ['dangles-lamp', 4.6, DECK, 8, 0],
  ],
  things: [
    ['dangles-notice', 3.4, DECK, 3.6, -18],
    ['bit-lifebelt', -7.4, DECK, 2.6, 70],
    ['bit-coil', -6.4, DECK, 5.2],
    ['bit-crate', 7.6, DECK, 0.4, 20, 0],
    ['bit-keg', 7.2, DECK, -1.4, 0, 1],
    ['bit-bucket', -3.2, DECK, 4.2, 0, 0],
    ...postThings('the-dangles'),
  ],
  // Lines out of the sky, taut and slanting, far enough apart for any boat.
  afloat: [
    ['dangles-mast', -34, 0, 26, 20],
    ['dangles-mast', 38, 0, -22, 200],
    ['dangles-mast', -22, 0, -52, 130],
    ['dangles-mast', 52, 0, 40, 290],
    // What was let go, and what has grown on it since: on nobody's chart.
    ['dangles-reef', 70, 0, -58, 30],
  ],
  land: { deck },
  walls: [
    ...edgeWalls(deck, [{ x: 0, z: 10, width: 2.7, depth: 2 }]),
    [...hull, hull[0] ?? [0, 0]],
  ],
  waters: [{ habitat: 'dripping-sea', outline: round(24, 104) }],
  blocking: {
    'dangles-notice': 0.7,
    'dangles-lamp': 0.6,
    'dangles-mast': 0.2,
    'dangles-reef': 0.9,
    ...POST_BLOCKING,
  },
  dock: {
    x: 0,
    z: 14.4,
    reach: 2.6,
    name: 'The Great Bobber',
    sells: false,
    ferry: true,
    moorings: [
      { x: -4.8, z: 13.6, turn: 0, length: 6.3, beam: 2.4 },
      { x: 0, z: 19.9, turn: -90, length: 15, beam: 4.7 },
    ],
  },
};
