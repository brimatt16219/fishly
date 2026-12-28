import type { PintLayer } from './halfPintTypes.ts';
import { GREEN_LAKE, LAKE_SHORE, LAST_STOP, STOP_PORCH } from './insides/halfPintLowerInsides.ts';
import type { Corner } from './types.ts';

/**
 * The third and fourth layers under the Half-Pint (tasks 5.71.3 and 5.71.4).
 *
 * **The Lamps** is dark. Five light-buoys have sunk there and gone out. One flame still
 * burns where one comes down: her lamp takes it, keeps it for so many seconds, and gives
 * it to whichever buoy she reaches in time. A buoy that burns gives it back to anybody.
 *
 * **The Road** is paved, and its milestones count down. Only whoever passes them in their
 * order finds the stop at nought: past a short cut there is nothing but sea bed.
 */
const BUOYS: readonly (readonly [id: string, name: string, x: number, z: number, says: string])[] =
  [
    [
      'early-light',
      'The Early Light',
      34,
      -23,
      'It coughs, and it burns. Something large moves off.',
    ],
    [
      'long-light',
      'The Long Light',
      61,
      31,
      'It takes its time. Then you can see all the way across.',
    ],
    ['low-light', 'The Low Light', 7, 65, 'It never was very bright. It is glad to be asked.'],
    [
      'wrong-light',
      'The Wrong Light',
      -59,
      43,
      'It burns violet. It always has, and nobody knows why.',
    ],
    ['last-light', 'The Last Light', -73, -27, 'It burns. Far off, somebody has begun to clap.'],
  ];

/**
 * Small ones that have never gone out: somebody comes from the city to trim them. They go
 * from the Early Light past the rose to an arch, and that is the back way into the Streets.
 */
const SMALL_LIGHTS: readonly Corner[] = [
  [43, -31],
  [50, -41],
  [58, -50],
  [67, -57],
  [76, -61],
];
/** How far one of them lights up the sea, in metres. */
const SMALL_LIGHT = 4;

/** Whoever has these has lit all five. */
export const FIVE_LIGHTS: readonly string[] = BUOYS.map(([id]) => id);

export const LAMPS: PintLayer = {
  id: 'lamps',
  name: 'The Lamps',
  says: 'It is dark, but for one small flame. Hold still beside it.',
  level: 140,
  needs: 'third-pane',
  without: 'It is dark in the Lamps. She would want a bigger pane.',
  area: 'half-pint',
  habitat: 'the-lamps',
  x: 1340,
  z: 2020,
  radius: 105,
  look: {
    rules: 0x2c3464,
    breaks: 0xb07cff,
    dark: 0x080c20,
    bed: 0x38406c,
    patches: 0x4a4c84,
    light: { color: 0xc4ccff, strength: 1.35 },
    soft: { above: 0x8890d8, below: 0x3c3470, strength: 1.35 },
    flakes: { colors: [0xc8a8ff, 0x7cf0d0], rise: 0.35, count: 22 },
    night: 1.6,
    glows: [
      [-18, 10, 10],
      [77, -38, 8],
      [-30, -76, 4],
      [84, -62, 5],
      ...SMALL_LIGHTS.map(([x, z]) => [x, z, SMALL_LIGHT] as const),
    ],
  },
  chain: [
    [0, 0],
    [34, -20],
    [58, 30],
    [6, 62],
    [-56, 42],
    [-70, -26],
    [-30, -72],
  ],
  things: [
    ['deep-pilot', 0, -4, 0],
    ['deep-lake', -18, 10, 0],
    ['deep-rose', 76.6, -38, 44],
    ['deep-barrier', -30, -76, 0],
    ['deep-arch', 85, -62, 90],
    ...SMALL_LIGHTS.map(([x, z], i) => ['deep-lightbuoy', x, z, i * 40, 1, 0.55] as const),
    ['deep-vent', 22, 8, 0, 0],
    ['deep-vent', 46, -2, 80, 1],
    ['deep-vent', 38, 50, 30, 0],
    ['deep-vent', -26, 62, 200, 1],
    ['deep-vent', -74, 10, 120, 0],
    ['deep-vent', -50, -56, 10, 1],
    ['deep-vent', 56, -34, 45, 0],
    ['deep-vent', 72, -26, 150, 1],
  ],
  bare: [[-18, 10, 11], [84, -62, 5], ...SMALL_LIGHTS.map(([x, z]) => [x, z, 3] as const)],
  grows: {
    seed: 73,
    models: [
      ['deep-glowstalk', 2, 900],
      ['deep-stone', 2, 420],
      ['deep-tube', 2, 420],
    ],
  },
  lights: {
    pilot: { x: 0, z: -4, reach: 5 },
    burns: 22,
    reach: 5,
    round: 11,
    wait: 0.62,
    xp: 3500,
    buoys: BUOYS.map(([id, name, x, z, says]) => ({
      ...{ id, name, x, z, says },
      burns: id === 'wrong-light' ? 2 : 1,
    })),
  },
  finds: [
    {
      id: 'spare-bulbs',
      name: 'A crate of spare bulbs',
      x: -25,
      z: 49.6,
      model: 'deep-find-crate',
      says: 'A hundred spare bulbs, packed in straw, and a slip: "One of these is bound to fit."',
      xp: 5500,
      needs: 'hand',
      without: 'A crate, nailed shut. One would want a hand out there.',
    },
    {
      id: 'through-the-jelly',
      name: 'Through the great jelly',
      says: 'It is as large as a church, and quite as quiet. It goes over you, and you come out behind.',
      xp: 9000,
    },
  ],
  swims: [
    { kind: 'fry', count: 9, x: 14, z: -14, wide: 7, deep: 5, seconds: 29 },
    { kind: 'round', count: 3, x: 40, z: -10, wide: 7, deep: 6, seconds: 34 },
    { kind: 'fry', count: 11, x: 56, z: 12, wide: 7, deep: 7, seconds: 33 },
    { kind: 'great', count: 1, x: 62, z: 42, wide: 9, deep: 8, seconds: 51 },
    { kind: 'round', count: 3, x: 34, z: 54, wide: 8, deep: 6, seconds: 36 },
    { kind: 'fry', count: 10, x: -8, z: 66, wide: 8, deep: 6, seconds: 31 },
    { kind: 'great', count: 1, x: -38, z: 56, wide: 9, deep: 8, seconds: 53 },
    { kind: 'round', count: 3, x: -66, z: 34, wide: 7, deep: 7, seconds: 35 },
    { kind: 'fry', count: 9, x: -70, z: 2, wide: 6, deep: 8, seconds: 30 },
    { kind: 'great', count: 1, x: -64, z: -44, wide: 9, deep: 8, seconds: 49 },
    { kind: 'round', count: 3, x: -38, z: -58, wide: 7, deep: 6, seconds: 33 },
    { kind: 'fry', count: 9, x: 72, z: -32, wide: 7, deep: 6, seconds: 32 },
    { kind: 'round', count: 2, x: -6, z: 20, wide: 6, deep: 5, seconds: 30 },
  ],
  ways: [
    {
      id: 'the-shore',
      x: -11,
      z: 6,
      reach: 5,
      label: 'Up on the green shore',
      to: { room: GREEN_LAKE, ...LAKE_SHORE },
    },
    {
      id: 'the-barrier',
      x: -30,
      z: -72,
      reach: 5,
      label: 'Ring at the barrier',
      to: { layer: 'road' },
      needs: 'bell',
      without: 'A barrier across a road, and nobody by it. One would have to ring.',
    },
    {
      id: 'the-back-streets',
      x: 79.5,
      z: -62,
      reach: 5,
      label: 'Get out, into the Streets',
      to: { room: 'choir-streets', x: 0, z: 25, facing: 180, leaves: true },
      suit: {
        grade: 2,
        without:
          'Streets, with the lamps lit, and all of it under water. Everybody aboard would want a brass suit.',
      },
      says: 'Out by the arch, over a wall, and into the high street of the Choir. The bell in the Dry Dock goes up.',
    },
  ],
  whales: {
    every: 170,
    takes: 90,
    form: 'jelly',
    road: [
      [-150, -60],
      [-100, -36],
      [-50, -6],
      [0, 26],
      [44, 14],
      [92, 30],
      [150, 10],
    ],
    pod: [{ long: 24, back: 0, aside: 0 }],
    wake: 4,
    wait: 0.6,
    find: 'through-the-jelly',
  },
  peeks: [
    {
      id: 'the-rose',
      x: 79,
      z: -35.5,
      reach: 5,
      room: 'choir-rose',
      within: 'A light goes by outside the rose. Somebody out there has looked in.',
    },
  ],
};

/** The milestones, from nine down to one: each lies beside the road, and the road passes it. */
const STONES: readonly Corner[] = [
  [66, -7],
  [92, -36],
  [62, -70],
  [18, -58],
  [-22, -84],
  [-66, -62],
  [-58, -18],
  [-88, 18],
  [-52, 56],
];

/** Lamp posts along it, a few of which still burn. */
const POSTS: readonly Corner[] = [
  [30, -7],
  [84, -16],
  [80, -56],
  [38, -66],
  [-6, -66],
  [-46, -76],
  [-67, -38],
  [-70, 4],
  [-74, 40],
  [-26, 54],
  [10, 58],
];

export const ROAD: PintLayer = {
  id: 'road',
  name: 'The Road',
  says: 'It is a road. Somebody has paved it. The milestones count down.',
  level: 210,
  needs: 'bell',
  without: 'The Road has a barrier. She would want a bell to ring.',
  area: 'half-pint',
  habitat: 'the-road',
  x: 300,
  z: 2400,
  radius: 105,
  look: {
    rules: 0x3c485c,
    breaks: 0xffb040,
    dark: 0x0a1018,
    bed: 0x465468,
    patches: 0x546478,
    light: { color: 0xd8e4f4, strength: 1.35 },
    soft: { above: 0x94a8c4, below: 0x40464c, strength: 1.35 },
    flakes: { colors: [0xc8d4e4, 0x8494ac], rise: -0.25, count: 18 },
    night: 1.3,
    glows: [...POSTS.map(([x, z]) => [x, z, 6] as const), [22, 85, 7]],
  },
  chain: [
    [0, 0],
    [34, -12],
    [66, -3],
    [88, -36],
    [62, -66],
    [18, -54],
    [-22, -80],
    [-62, -61],
    [-54, -18],
    [-84, 18],
    [-52, 52],
    [-6, 46],
    [22, 80],
  ],
  link: { model: 'deep-paving', every: 2.4, clear: 4 },
  things: [
    ...POSTS.map(([x, z]) => ['deep-roadlamp', x, z, 0] as const),
    ['deep-sign', -4.5, -3, 20],
    ['deep-bollard', 26, 82, 0],
    ['deep-bollard', 18, 83, 0],
  ],
  grows: {
    seed: 74,
    models: [
      ['deep-verge', 2, 800],
      ['deep-stone', 2, 420],
      ['deep-tube', 2, 160],
    ],
  },
  miles: {
    stones: STONES.map(([x, z]) => ({ x, z })),
    reach: 7,
    model: 'deep-milestone',
    ends: { x: 22, z: 85, model: 'deep-stop' },
    find: 'the-stop',
    way: 'into-the-stop',
    nothing: 'There is only sea bed here. The road wants to be gone along, stone by stone.',
  },
  finds: [
    {
      id: 'left-behind',
      name: 'A trunk, left behind',
      x: -73,
      z: -1,
      model: 'deep-find-trunk',
      says: 'One lift with the hand. A label: "To follow." It has been following for some time.',
      xp: 8000,
      needs: 'hand',
      without: 'A trunk with a label, too heavy to look at. One would want a hand out there.',
    },
    {
      id: 'the-stop',
      name: 'The stop at nought',
      says: 'Nine, eight, seven, and at nought a stop, with its light on. Somebody is sitting there.',
      xp: 14_000,
    },
  ],
  swims: [
    { kind: 'fry', count: 9, x: 24, z: -18, wide: 7, deep: 5, seconds: 28 },
    { kind: 'round', count: 3, x: 54, z: 4, wide: 7, deep: 6, seconds: 33 },
    { kind: 'fry', count: 10, x: 90, z: -26, wide: 6, deep: 8, seconds: 31 },
    { kind: 'great', count: 1, x: 74, z: -64, wide: 9, deep: 8, seconds: 50 },
    { kind: 'round', count: 3, x: 38, z: -58, wide: 8, deep: 6, seconds: 34 },
    { kind: 'fry', count: 9, x: 0, z: -72, wide: 8, deep: 6, seconds: 30 },
    { kind: 'great', count: 1, x: -44, z: -72, wide: 9, deep: 8, seconds: 52 },
    { kind: 'round', count: 3, x: -60, z: -40, wide: 7, deep: 7, seconds: 35 },
    { kind: 'fry', count: 10, x: -68, z: 0, wide: 7, deep: 6, seconds: 29 },
    { kind: 'great', count: 1, x: -76, z: 34, wide: 9, deep: 8, seconds: 48 },
    { kind: 'round', count: 3, x: -34, z: 50, wide: 8, deep: 6, seconds: 34 },
    { kind: 'fry', count: 9, x: 4, z: 56, wide: 7, deep: 7, seconds: 30 },
  ],
  ways: [
    {
      id: 'into-the-stop',
      x: 22,
      z: 80,
      reach: 5,
      label: 'Get out at the stop',
      to: { room: LAST_STOP, ...STOP_PORCH },
    },
  ],
};
