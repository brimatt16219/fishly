import { innThings } from '../../maps/innThings.ts';
import { postThings } from '../../maps/postThings.ts';
import type { Corner } from '../../types.ts';
import type { PlacePart } from '../types.ts';
import { BEACONS } from './beacons.ts';
import {
  clear,
  edgeWalls,
  type Flight,
  flightGap,
  flightRow,
  flightSides,
  frame,
  LEVEL,
  lane,
  line,
  type Row,
  SHAPE,
  strewn,
} from './frame.ts';

/**
 * The Boot: a town of ten in and on a boot that a titan left where it froze to
 * the sea. Its sole and its upper are two shelves, its lace holes are doors,
 * and behind it stands its leg, with a gap where the road goes on. Everything
 * on it is written in its own frame, its toe towards the first camera.
 */
const { at, outline, rows, edge, sides } = frame('boot');
const { shelf: SHELF, welt: WELT, vamp: VAMP, top: TOP } = LEVEL;
const boot = SHAPE.boot;
const weltLine = line(boot.local.welt);
const vampLine = line(boot.local.vamp);
const ankle = line(boot.ankle);
const shelf = line(boot.shelf);

const FLIGHTS: readonly Flight[] = [
  { model: 'snow-stair-low', x: 0, z: 36, y: SHELF },
  { model: 'snow-stair', x: -6.4, z: 18, y: WELT },
  { model: 'snow-stair', x: 6.4, z: 18, y: WELT },
  { model: 'snow-stair-top', x: 0, z: -8, y: VAMP },
];

/** Where the road leaves through the leg of the boot. */
const LAMPS: readonly Row[] = [
  // Two rows of lace holes, and the front of the upper between its stairs.
  ['eyelet-home', -2, WELT, 18.6, 0, 0],
  ['eyelet-home', 2, WELT, 18.6, 0, 1],
  ['eyelet-home', -13.2, WELT, 14.4, 28, 2, 0.92],
  ['eyelet-home', 13.2, WELT, 13.6, -28, 3, 0.92],
  ['eyelet-home', -8.2, VAMP, 9.4, 38, 1, 0.84],
  ['eyelet-home', 8.2, VAMP, 9.4, -38, 0, 0.84],
  ['eyelet-home', -7.6, VAMP, 2.4, 42, 3, 0.84],
  ['eyelet-home', 7.6, VAMP, 2.4, -42, 2, 0.84],
  ['lace-line', 0, VAMP, 11.2, 14, 0, 1.45],
  ['lace-line', 0, VAMP, 7.8, -14, 1, 1.45],
  ['lace-line', 0, VAMP, 3.6, 14, 0, 1.4],
  ['lace-line', 0, VAMP, 0.4, -14, 0, 1.4],
  ['boot-tongue', 0, WELT, 25.2, 0],
  ['coat-stall', -8.4, WELT, 25.4, 24],
  ['rod-rack-ice', 8.6, WELT, 25.6, -24],
  ['shelf-shrine', -10.4, SHELF, 40.6, 14],
  ['snow-lamp', -2.6, SHELF, 41, 180],
  ['snow-lamp', 2.6, SHELF, 41, 180],
  ['snow-lamp', -6, WELT, 31.6, 0],
  ['snow-lamp', 6, WELT, 31.6, 0],
  ['snow-lamp', -4.4, VAMP, -5.4, 0],
  ['snow-lamp', 4.4, VAMP, -5.4, 0],
];

const THINGS: readonly Row[] = [
  ['cold-counter', 0, WELT, 23.6, 0],
  ...innThings('frostspire-reach'),
  ['boot-shaft-left', 0, TOP, -20.6, 0],
  ['boot-shaft-back', 0, TOP, -20.6, 0],
  ['boot-shaft-right', 0, TOP, -20.6, 0],
  ['heel-door', 5.6, VAMP, -8, 0],
  ['great-needle', 12.2, WELT, 24, -20],
  ['lace-bench', -3.4, VAMP, 14.4, 8],
  ['shoe-tree', 3.4, WELT, 33, 0],
  ['bench', -7.6, WELT, 29.6, 30],
  ['bench', 4.2, VAMP, 13.6, 180],
  ['snow-person', 9.6, WELT, 30, -30, 0],
  ['snow-person', 10.8, WELT, 28.6, -40, 1],
  ['snow-person', 8.7, WELT, 31, -14, 2, 0.8],
  ['crate', -11, WELT, 23, 12, 0],
  ['barrel', -11.2, WELT, 24.2],
  ['crate', 2.6, WELT, 22.4, 24, 1],
  ['log-pile', 11.4, WELT, 9.2, 90],
  ['log-pile', -11.4, WELT, 8.4, 90],
  ['bucket', -4, WELT, 20.8, 0],
  ['skate-rack', -13.2, WELT, 19.6, 58],
  ['mouse-boot', -13.4, WELT, 24.8, 60],
  ['snow-drift', -10.8, VAMP, 5.8, 80, 1, 0.7],
  ['barrel', -9, VAMP, -3],
  ['crate', 8.8, VAMP, -3.2, 14],
  ['frost-fern', -5.6, VAMP, -7, 0, 0],
  ['frost-fern', 8.6, VAMP, -7, 40, 1],
  ['sledge-dog', -1.8, WELT, 27.4, 20, 0],
  ['sledge-dog', 6, WELT, 21.4, -60, 1],
  // At his ankle.
  ['crystal-wall', 6, TOP, -31.6, 0, 0],
  ['crystal-wall', -20, TOP, -21, 30, 0, 0.9],
  ['wind-ridge', 15, TOP, -20, 20, 0],
  ['wind-ridge', -8, TOP, -16.6, 40, 1],
  ['ice-candle', -1.9, TOP, -10.4, 0, 0],
  ['ice-candle', 1.9, TOP, -10.4, 0, 1],
  ['reach-pine', -11.6, TOP, -13.4, 0, 0],
  ['reach-pine', 11, TOP, -13.8, 40, 2, 0.9],
  ['reach-sledge', -4.6, TOP, -13, 60, 0],
  ['bench', 4.4, TOP, -12.4, 0],
  ['ice-spire', 13.4, TOP, -11.4, 0, 1],
];

/** Out on the sea ice, in the place's own metres. */
const SHELF_LAMPS: readonly Row[] = [
  ['snow-lamp', 135.6, SHELF, 88, 20],
  ['snow-lamp', 141.2, SHELF, 87, 20],
  ['snow-lamp', 147, SHELF, 69, 45],
  ['snow-lamp', 149.6, SHELF, 50, 45],
  ['snow-lamp', 121, SHELF, 81.4, 45],
  ['snow-lamp', 102, SHELF, 73.6, 45],
  ['snow-lamp', 84, SHELF, 59.6, 45],
];
const SHELF_THINGS: readonly Row[] = [
  ['landing-bell', 141.4, SHELF, 84.6, 20],
  ...postThings('frostspire-reach'),
  ['reach-sledge', 128.4, SHELF, 85.4, 70, 1],
  ['crate', 143.4, SHELF, 84.4, 12, 1],
  ['barrel', 144.6, SHELF, 83.4],
  ['fish-crate', 143.8, SHELF, 82.8, 60],
  ['fish-rack-high', 150, SHELF, 76, 60],
  ['fish-rack-high', 152.4, SHELF, 69.4, 90],
  ['oil-vat', 118, SHELF, 84.6, 30],
  ['ice-seat', 111, SHELF, 83, 120, 0],
  ['ice-seat', 105.4, SHELF, 79.6, 160, 1],
  ['ice-seat', 153, SHELF, 59, 60, 2],
  ['ice-seat', 88.6, SHELF, 72.6, 150, 2],
  ['ice-block', 96.6, SHELF, 76.6, 30, 2],
  ['ice-block', 98.6, SHELF, 77.4, 70, 1],
  ['reach-sledge', 91.8, SHELF, 64.6, 110, 2],
  ['snow-person', 86.6, SHELF, 63.6, 40, 3],
  ['bench', 124.6, SHELF, 78.6, 45],
  ['reach-pine', 145, SHELF, 33, 0, 0],
  ['reach-pine', 141, SHELF, 27, 0, 2],
  ['reach-pine', 147.6, SHELF, 37.4, 0, 1],
  ['ice-spire', 133, SHELF, 18, 0, 2],
  ['ice-spire', 126.6, SHELF, 14.4, 60, 0],
  ['snow-fort', 146, SHELF, 53, 40],
  ['dog-house', 97.4, SHELF, 69.6, 45, 0],
  ['dog-house', 99.8, SHELF, 71.4, 45, 1],
  // The post: the sledge, and the two who read it first.
  ['post-sledge', 123.4, SHELF, 81.6, 130],
  ['post-dog', 124.2, SHELF, 84, 20, 0],
  ['post-dog', 125.6, SHELF, 85.2, 70, 1],
  ['sledge-dog', 98.6, SHELF, 73, 60, 2],
  ['sledge-dog', 101.6, SHELF, 76, 30, 1],
  ['mitten-line', 112.6, SHELF, 76.4, 34],
  ['crystal-wall', 150.4, SHELF, 40.6, 60, 0, 0.8],
  ['crystal-wall', 131.6, SHELF, 24, 45, 0, 0.9],
  ['wind-ridge', 141, SHELF, 46, 30, 2],
  ['wind-ridge', 137.6, SHELF, 40, 40, 0],
  ['wind-ridge', 144.4, SHELF, 42.6, 24, 1],
  ['wind-ridge', 88, SHELF, 53.4, 30, 0],
  ['wind-ridge', 128, SHELF, 26, 40, 1],
  ['wind-ridge', 107, SHELF, 84, 20, 1],
  ['ice-candle', 137.6, SHELF, 84, 0, 0],
  ['ice-candle', 134.2, SHELF, 79.4, 0, 1],
  ['ice-candle', 128.4, SHELF, 76.6, 0, 0],
  ['ice-candle', 150.4, SHELF, 64.4, 0, 0],
  ['ice-candle', 115.4, SHELF, 81.6, 0, 1],
  ['ice-candle', 95, SHELF, 71.6, 0, 0],
  ['rowboat', 76.4, SHELF, 61.4, 200],
  ['way-flag', 151.4, SHELF, 44, 0, 0],
  ['way-flag', 79, SHELF, 55, 0, 1],
];

const standing = [...rows([...LAMPS, ...THINGS]), ...SHELF_LAMPS, ...SHELF_THINGS];
const WAYS: readonly Corner[][] = [
  [
    [138, 90],
    [136, 78],
    [130, 69],
  ],
  [
    [136, 78],
    [146, 71],
    [151, 58],
    [147, 42],
  ],
  [
    [136, 78],
    [124, 80],
    [108, 77],
    [92, 68],
    [80, 58],
  ],
];
/** The leg of the boot, as far as its leather goes round. */
const shaft = (from: number, to: number): Corner[] =>
  Array.from({ length: 9 }, (_, i) => {
    const a = Math.PI * (0.03 + (0.94 * (from + ((to - from) * i) / 8)) / 11);
    return at(-9.6 * Math.cos(a), -20.6 - 7.2 * Math.sin(a));
  });
const STREWN: readonly Row[] = [
  ...strewn(
    {
      area: shelf,
      avoid: [
        outline([
          [-18, -14],
          [18, -14],
          [18, 41],
          [-18, 41],
        ]),
        ankle,
        ...WAYS.flatMap((way) => lane(way, 1.8)),
      ],
      y: SHELF,
      count: 64,
      seed: 191,
      models: [
        ['snow-drift', 3],
        ['snow-stone', 4],
        ['ice-spire', 4],
        ['frost-fern', 3],
        ['frost-fern', 3],
        ['ice-block', 1],
      ],
    },
    standing,
  ),
  ...strewn(
    {
      area: ankle,
      avoid: [
        ...lane(
          [
            [99, 36],
            [94, 27],
            [70, 26],
          ],
          2,
        ),
        outline([
          [-12, -14],
          [12, -14],
          [12, -5],
          [-12, -5],
        ]),
      ],
      y: TOP,
      count: 26,
      seed: 192,
      models: [
        ['snow-drift', 3],
        ['reach-pine', 3],
        ['snow-stone', 4],
        ['ice-spire', 4],
        ['frost-fern', 3],
      ],
    },
    standing,
  ),
];

/** The edge of the ankle, and where the last stairs come up over it. */
const [upX, upZ] = at(0, -8);

export const BOOT_AT = at;
export const BOOT: PlacePart = {
  id: 'boot',
  box: [70, 0, 160, 100],
  shore: [['isle-frostspire-reach-boot', 0, 0, 0]],
  cliffs: [['isle-frostspire-reach-boot-high', 0, 0, 0]],
  walkways: [
    ['dock-straight', 138.4, 0, 91.5],
    ['dock-straight', 138.4, 0, 94.5],
    ['dock-end', 138.4, 0, 97.8],
    ...rows(FLIGHTS.map(flightRow)),
  ],
  lamps: [...rows(LAMPS), ...SHELF_LAMPS, ...BEACONS.boot],
  things: [...rows(THINGS), ...SHELF_THINGS, ...STREWN],
  land: {
    shelf,
    welt: outline(weltLine),
    ankle,
  },
  walls: [
    ...edge(weltLine, [...FLIGHTS.map(flightGap), { x: 0, z: -12, width: 22, depth: 8 }]),
    ...edge(vampLine, [...FLIGHTS.map(flightGap), { x: 0, z: -12, width: 22, depth: 7 }]),
    ...FLIGHTS.flatMap((flight) => sides(flightSides(flight))),
    // The ankle rises straight out of the upper, but for the last stairs.
    ...edgeWalls(ankle, [
      { x: upX, z: upZ, width: 2.3, depth: 2.3 },
      { x: 70, z: 27, width: 1, depth: 45.6 },
    ]),
    shaft(0, 1.96),
    shaft(4.04, 11),
  ],
  // What has broken off, and drifts no farther; and the end of a lace.
  afloat: [
    ['drift-floe', 112, 0, 97, 10, 0],
    ['drift-floe', 92, 0, 91, 70, 1],
    ['drift-floe', 80, 0, 83, 30, 2],
    ['drift-floe', 157, 0, 87, 50, 3],
    ['ice-horn', 77, 0, 95, 20, 0],
    ['lace-end', 101, 0, 95, 24],
  ],
  waters: [
    {
      habitat: 'floe-water',
      outline: [
        [62, 46],
        [70, 72],
        [92, 96],
        [122, 108],
        [150, 106],
        [172, 86],
        [176, 50],
        [162, 14],
        [128, -8],
        [96, 0],
        [112, 30],
        [90, 50],
      ],
    },
  ],
  terraces: [
    { y: TOP, outline: ankle },
    { y: VAMP, outline: outline(vampLine) },
    { y: WELT, outline: outline(weltLine) },
  ],
  sounds: [
    { effect: 'creak', x: 104, z: 42, every: { least: 12, most: 30 }, size: 1 },
    { effect: 'iceSings', x: 146, z: 60, every: { least: 18, most: 40 }, size: 1 },
  ],
  blocking: {
    'eyelet-home': 0.86,
    'boot-tongue': 0.05,
    'coat-stall': 0.95,
    'rod-rack-ice': 0.95,
    'cold-counter': 0.95,
    'shelf-shrine': 0.9,
    'boot-shaft-left': 0.02,
    'boot-shaft-back': 0.02,
    'boot-shaft-right': 0.02,
    'heel-door': 0.9,
    'great-needle': 0.2,
    'lace-bench': 0.92,
    'skate-rack': 0.9,
    'mouse-boot': 1,
    'fish-rack-high': 0.9,
    'ice-seat': 0.8,
    'oil-vat': 0.85,
    'shoe-tree': 0.3,
    'snow-lamp': 0.8,
    'reach-beacon': 0.8,
    'sledge-dog': 0.8,
    'post-dog': 0.8,
    'post-sledge': 0.9,
    'mitten-line': 0.9,
    'snow-fort': 0.85,
    'dog-house': 0.9,
    'ice-candle': 0.9,
    'wind-ridge': 0.6,
    'ice-arch': 0.02,
    'crystal-wall': 0.75,
    'knee-cap': 0.6,
    'shin-rope': 0.02,
    'toe-bone': 0.85,
    'wrist-bone': 0.8,
    'bone-lift-top': 0.8,
    'coat-sleeve': 0.8,
    'coat-button': 0.7,
    'watch-dig': 0.8,
    'frozen-scarf': 0.3,
    'snow-party': 0.8,
    'carver-crane': 0.3,
    'snow-cornice': 0.02,
    'drift-spill': 0.7,
    'great-oar': 0.2,
    'shin-gate': 0.02,
    'flag-string': 0.02,
    'flag-mast': 0.7,
    'bow-in-ice': 0.6,
    'snow-goat': 0.8,
    'frozen-washing': 0.6,
    'rod-in-ice': 0.02,
    'way-flag': 0.3,
    'ice-spire': 0.7,
    'ice-block': 0.92,
    'reach-pine': 0.4,
    'snow-stone': 0.8,
    'snow-person': 0.6,
    'reach-sledge': 0.9,
    'reach-cairn': 0.8,
    'reach-brazier': 0.8,
    'rope-rail': 1,
    'climber-hut': 0.85,
    'bone-chimes': 0.8,
    'hanging-line': 0.7,
    'great-rib': 0.12,
    'rib-stump': 0.8,
    'breast-gate': 0.85,
    'back-bone': 0.75,
    'lake-tent': 0.8,
    'saw-rack': 0.92,
    'boat-in-ice': 0.75,
    'lake-goal': 0.8,
    'arm-bone': 0.9,
    'marrow-door': 0.75,
    'green-door': 0.85,
    'snow-chute': 0.9,
    'snow-fence': 0.9,
    'slide-bell': 0.85,
    'comb-bench': 0.92,
    'titan-finger': 0.85,
    'titan-thumb': 0.75,
    'last-camp': 0.9,
    'lamp-step': 0.8,
  },
};

/** Kept clear round the quay, for whoever lands. */
export const QUAY = clear(138.4, 86, 4, 6);
