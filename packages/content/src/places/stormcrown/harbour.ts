import { INN_BLOCKING, innThings } from '../../maps/innThings.ts';
import { POST_BLOCKING, postThings } from '../../maps/postThings.ts';
import type { PlacePart } from '../types.ts';
import { GREAT_JAR, postsOn } from './jarSpots.ts';
import {
  barrier,
  bridge,
  LEVEL,
  line,
  pointsIn,
  type Row,
  SHAPE,
  STORM_BLOCKING,
  steps,
  stepsGap,
  stepsSides,
} from './shape.ts';

/**
 * Lee Harbour: a town behind a piece of the crown's own rim. Everything in it
 * hangs on a hook or is held down by a chain. Anybody may land here, and the
 * wind goes over it.
 */
const { quay: LOW, town: Y } = LEVEL;
const [WEST = 0, EAST = 0] = SHAPE.stairs.town.map(([x = 0]) => x);
const BRINK = 148;

/** The bell on the wall, where the rim is highest over the outer sea. */
export const WAVE_BELL = { x: -6, y: Y, z: 185.4 } as const;

/** Tall forks of copper along the wall. They catch lightning if somebody holds one up. */
export const STORM_FORKS = [
  [-32, 179.4],
  [-15, 184.6],
  [2, 185.6],
  [15.4, 184],
] as const;

const LAMPS: readonly Row[] = [
  ['storm-house', -31, Y, 125, 30, 0],
  ['storm-house', -30.4, Y, 137, 60, 1],
  ['storm-house', -15, Y, 105, 12, 2],
  ['storm-house', 1.6, Y, 103.4, 0, 0],
  ['storm-house', 17, Y, 105.4, -12, 1],
  ['storm-house', 31, Y, 111.4, -34, 2],
  ['storm-house', 37, Y, 126, -72, 0],
  ['storm-house', -39, Y, 113.6, 40, 1],
  ['storm-lamp', -23.2, Y, 146, 0],
  ['storm-lamp', 11, Y, 146, 0],
  ['storm-lamp', -3.4, Y, 124.4, 0],
  ['storm-lamp', 21.6, Y, 121.4, 0],
  ['storm-lamp', -30, Y, 107.6, 0],
  ['storm-lamp', 17.4, LOW, 158, 0],
  ['storm-lamp', -45.4, Y, 164, 0],
  ['storm-lamp', -22, Y, 183.6, 0],
  ['storm-lamp', 18.6, Y, 183.2, 0],
  ['storm-shrine', -13.6, Y, 133.4, 20],
];

const THINGS: readonly Row[] = [
  ['wave-bell', WAVE_BELL.x, Y, WAVE_BELL.z, 0],
  ...STORM_FORKS.map(([x, z]): Row => ['storm-fork', x, Y, z, 0]),
  ...postThings('stormcrown-isles'),
  ...innThings('stormcrown-isles'),
  // The door that has no house any more, and the one under the breakwater.
  ['storm-door', -35.2, Y, 104.4, 30],
  ['wave-door', -42.6, LOW, 158.4, 143],
  ['great-jar', GREAT_JAR.x, GREAT_JAR.y, GREAT_JAR.z, 0],
  ...postsOn('wall'),
  // The buyer's scales, and what the tailor has hung out.
  ['stall-awning', 6.8, Y, 138.2, 0, 0, 1, 0, 'mustard'],
  ['stall-shelves', 27.4, Y, 130.4, -30, 0, 1, 0, 'mustard'],
  ['alaric-rack', 24.6, Y, 114.6, -14],
  ['storm-hook', -20, Y, 128, 0, 0],
  ['storm-hook', 10.6, Y, 117.4, 40, 1],
  ['storm-hook', 31, Y, 139.6, 0, 0],
  ['bit-washing', -20, Y + 2.3, 128.4, 40, 0],
  ['bit-washing', 24, Y + 2.3, 118.4, -20, 1],
  ['bit-scales', 6.2, Y + 0.92, 138.2, 0],
  ['bit-fish-plate', 7.6, Y + 0.92, 138.2, 20],
  ['bit-tub', 9.2, Y, 139.2, 0],
  ['bit-crate', 4.4, Y, 139.4, 14, 0],
  ['bit-crate', 28.8, Y, 133, 30, 1],
  ['bit-basket', 25.6, Y, 131.4, 0, 0],
  ['bit-board', -20.2, Y, 143.6, 20, 0],
  ['bit-signpost', -5.8, Y, 119, 30, 0],
  ['bit-coil', 20.4, LOW, 155.6],
  ['bit-coil', -34, Y, 142],
  ['bit-lobster-pot', 24, LOW, 153.4, 20, 0],
  ['bit-lobster-pot', 25.4, LOW, 154.4, 70, 0],
  ['bit-float', 28, LOW, 157.4, 0, 0],
  ['bit-net-heap', 32, LOW, 154.6, 20],
  ['bit-oars', -20, LOW, 151.2, 80],
  ['bit-keg', 1.8, Y, 109.6, 0, 0],
  ['bit-keg', -11.4, Y, 110, 20, 1],
  ['bit-tub', 33.4, Y, 118.8, 0],
  ['bit-pot-plant', -27.2, Y, 128.2, 0, 1],
  ['bit-lifebelt', -34, LOW, 154.4, 30],
  ['bench', -1, Y, 143.8, 0],
  ['bench', -20, LOW, 157, 0],
  ['bench', 15.6, Y, 126.4, 200],
  ['anchor', 33.6, Y, 143.6, 30],
  ['anchor', -39.6, Y, 143, 60],
  ['rowboat', 36.6, LOW, 151.6, 70, 0],
  ['ruin-post', 40.6, Y, 119, 20, 1],
  ['ruin-post', -40.2, Y, 101.4, 0, 0],
  ['ruin-post', -40.2, Y, 107.4, 0, 1],
  // What the wall keeps out has been thrown up against it for years.
  ['bit-lifebelt', 10.6, Y, 184.2, 0],
  ['bit-spyglass', 2.4, Y, 184.4, 180],
  ['hull-scrap', -42.4, -0.4, 189.4, 60, 1],
  ['hull-scrap', 12, -0.6, 193, 150, 2],
];

/** The bridge to the Terraces lies in two parts. */
export const FIRST_BRIDGE = bridge(0);

const BOX = [-50, 88, 60, 196] as const;
export const HARBOUR: PlacePart = {
  id: 'harbour',
  box: BOX,
  givesWay: true,
  shore: [['isle-stormcrown-harbour', 0, 0, 0]],
  cliffs: [['isle-stormcrown-harbour-wall', 0, 0, 0]],
  walkways: [
    ['dock-straight', 14, 0, 161.3],
    ['dock-straight', 14, 0, 164.3],
    ['dock-end', 14, 0, 167.6],
    steps(WEST, BRINK, LOW),
    steps(EAST, BRINK, LOW),
    ...FIRST_BRIDGE.filter(([, x]) => x >= BOX[0]),
  ],
  lamps: LAMPS,
  things: [...THINGS, ...pointsIn(BOX)],
  land: { quay: line(SHAPE.quay), town: line(SHAPE.town), wall: line(SHAPE.wall) },
  walls: [
    ...barrier(
      [
        [-44, BRINK],
        [40, BRINK],
      ],
      [stepsGap(WEST, BRINK), stepsGap(EAST, BRINK)],
    ),
    ...stepsSides(WEST, BRINK),
    ...stepsSides(EAST, BRINK),
    ...barrier([
      [-44, BRINK],
      [-44, 157.4],
    ]),
  ],
  afloat: [
    ['buoy', 31, 0, 176],
    ['buoy', 49, 0, 192],
    ['rowboat', -20, 0, 165, 100, 0],
    ['rowboat', 27.6, 0, 164.6, 20, 0],
  ],
  waters: [
    {
      habitat: 'lee-water',
      outline: [
        [-44, 156],
        [-30, 158],
        [36, 158],
        [44, 152],
        [52, 160],
        [50, 174],
        [22, 184],
        [8, 185],
        [-6, 185],
        [-19, 184],
        [-31, 180],
        [-40, 174],
        [-45, 166],
      ],
    },
  ],
  terraces: [
    { y: LOW, outline: line(SHAPE.quay) },
    { y: Y, outline: line(SHAPE.town) },
    { y: Y, outline: line(SHAPE.wall) },
  ],
  sounds: [
    { effect: 'chainsPull', x: -8, z: 128, every: { least: 9, most: 22 }, size: 1 },
    { effect: 'chainsPull', x: 26, z: 136, every: { least: 12, most: 26 }, size: 1 },
  ],
  blocking: { ...STORM_BLOCKING, ...POST_BLOCKING, ...INN_BLOCKING },
};
