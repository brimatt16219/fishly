import type { Row } from '../../maps/rows.ts';
import { LEVEL } from './at.ts';

/**
 * What the sea has brought to Hollowkeel and nobody has cleared away: the ground between its
 * districts, part by part. All of it stands in groups, with open ground between them, and is made
 * of models that other places have as well (`tools/models/README.md`, "The kits").
 */
const { sand: SAND, lawn: Y, hill: TOP } = LEVEL;

const round = (metres: number): number => Math.round(metres * 100) / 100;
/** Rows written round a spot, turned together with it. */
const group = (x: number, z: number, turn: number, rows: readonly Row[]): Row[] => {
  const [cos, sin] = [Math.cos((turn * Math.PI) / 180), Math.sin((turn * Math.PI) / 180)];
  return rows.map(
    ([model, u, y, v, own = 0, ...rest]): Row => [
      model,
      round(x + u * cos + v * sin),
      y,
      round(z + v * cos - u * sin),
      own + turn,
      ...rest,
    ],
  );
};

/** Short posts with a rope from each to the next, 3.1 m apart: the last has none. */
const ropes = (y: number, ...posts: readonly (readonly [x: number, z: number])[]): Row[] =>
  posts.flatMap(([x, z], i): Row[] => {
    const post: Row = ['rig-pile', x, y - 0.55, z, i * 40, 0, 1, 0, 'drowned'];
    const next = posts[i + 1];
    if (!next) return [post];
    const [dx, dz] = [next[0] - x, next[1] - z];
    return [
      post,
      [
        'rig-rope',
        round(x + dx / 2),
        y + 0.95,
        round(z + dz / 2),
        round((Math.atan2(-dz, dx) * 180) / Math.PI),
        0,
        round(Math.hypot(dx, dz) / 3.17),
      ],
    ];
  });

/** Dead trees in a stand, tall ones in the middle, all bent by the same wind. */
const deadwood = (x: number, y: number, z: number, turn: number): Row[] =>
  group(x, z, turn, [
    ['shore-snag', 0, y, 0, 0, 2, 1.15],
    ['shore-snag', 3.4, y, -1.8, 24, 2, 0.85],
    ['shore-snag', -2.8, y, 2.2, -30, 1, 1.2],
    ['shore-snag', 1.6, y, 3.4, 12, 1],
    ['shore-snag', -3.6, y, -2, 40, 1, 0.9],
    ['stump', 4.6, y, 1.4, 0],
  ]);

/** Water that the tide forgot: a ring of stones, with what it forgot in it. */
const forgotten = (x: number, z: number, turn: number): Row[] =>
  group(x, z, turn, [
    ['rock', 1.7, SAND, 0.3, 20, 3, 0.8],
    ['rock', 0.6, SAND, 1.5, 70, 0, 0.9],
    ['rock', -1.2, SAND, 1.2, 140, 2],
    ['rock', -1.7, SAND, -0.4, 10, 1, 0.7],
    ['rock', -0.2, SAND, -1.5, 200, 0, 0.8],
    ['lash-puddle', 0, SAND + 0.02, 0, 15, 0, 1.25],
    ['shells', 0.4, SAND + 0.03, 0.3, 30, 1, 0.8],
    ['bit-float', -0.7, SAND, -0.3, 40, 0, 0.8],
  ]);

/** Three heaps of old bones, as if somebody had begun to sort them. */
const bones = (x: number, z: number, turn: number): Row[] =>
  group(x, z, turn, [
    ['keel-bones', 0, SAND, 0, 0, 0],
    ['keel-bones', 0.4, SAND, 1.9, 40, 1],
    ['keel-bones', 1.5, SAND, 1.3, 120, 2],
    ['keel-bones', -1.4, SAND, 1.5, 200, 1],
    ['keel-bones', -0.4, SAND, 2.9, 300, 2],
  ]);

export const SANDS_SCENES = {
  lamps: [
    ['keel-lamp', 58.8, SAND, 5.6, 120, 0],
    ['keel-lamp', 86.4, SAND, -14.8, 220, 1],
  ] satisfies Row[],
  things: [
    // The hole that Jonty says is the good one, with a rope round it, and the four before it.
    ...ropes(SAND, [67.6, -8.4], [72.4, -8.4], [72.6, -3.4]),
    ...ropes(SAND, [73.6, 6.4], [78.4, 6.6], [78.6, 1.8]),
    // Somebody who dug very well indeed.
    ['bit-legs', 90.1, SAND - 0.15, -7.9, 30],
    ['bit-bucket', 88.1, SAND, -7.2, 40, 0],
    // Eleven copies of the one true map, and the table they were drawn on.
    ...group(80.4, 15.4, 20, [
      ['bit-table', 0, SAND, 0, 0, 1],
      ['bit-map', -0.1, SAND + 0.82, 0, 10],
      ['bit-stool', 0.2, SAND, 1.1, 0],
      ['bit-chest', -1.7, SAND, 0.2, 20, 1],
      ['bit-chest', -2.7, SAND, 0.7, -10, 1],
      ['bit-chest', -2.1, SAND, 1.5, 70, 0],
      ['bit-map', 0.9, SAND + 0.02, 1.7, 60],
      ['bit-map', -0.9, SAND + 0.02, 1.9, 200],
      ['bit-map', 1.5, SAND + 0.02, 0.6, 130],
    ]),
    // A ship that came to look for the treasure as well. Her ribs stand in the sand, and one goes by between them and her stern.
    ['hull-ribs', 57.4, 0.1, -3.4, 24, 0, 0.92, 0, 'drowned'],
    ['rig-weed', 60.9, 0.4, -5.4, 114, 0],
    ['hull-scrap', 63.6, SAND, 0.6, -30, 1, 1, 0, 'drowned'],
    ['hull-stern', 98.2, -0.9, 13.4, 118, 1, 1, 7, 'drowned'],
    ['rig-mast', 95.4, SAND - 0.3, 3.2, 200, 2, 1.9, 16, 'drowned'],
    ['hull-scrap', 93.4, SAND, 7.6, 60, 2, 1, 0, 'drowned'],
    ['rig-net', 91.8, SAND, 14.6, 24, 1],
    ...bones(96.4, -14.6, 60),
    ...forgotten(94.2, -11, 0),
    ...forgotten(56.6, 15.4, 90),
    ['anchor', 62.4, SAND - 0.15, 17.6, 30, 0, 2.3, 14],
    ['shore-snag', 98.2, SAND, -4.6, 60, 1],
    ['shore-snag', 99.4, SAND, -7, 20, 0, 1.3],
  ] satisfies Row[],
};

export const BAR_SCENES = {
  lamps: [
    ['keel-lamp', 73.4, SAND, 31.6, 60, 0],
    ['keel-lamp', 81, SAND, 47.4, 240, 1],
  ] satisfies Row[],
  things: [
    // The Second Opinion: she came to help the Compromise, saw how it was done, and broke in two as well. The road goes through the gap.
    ['hull-bow', 86.6, -0.7, 29.4, 58, 0, 1, 5, 'drowned'],
    ['rig-figurehead', 90.8, 0.3, 32, 58, 2, 1, 0, 'drowned'],
    ['hull-mid', 68.2, -1.1, 34.6, 62, 0, 1, -6, 'drowned'],
    ['rig-mast', 64.8, SAND - 0.2, 40.6, 40, 2, 2.1, -13, 'drowned'],
    ['hull-scrap', 73.6, SAND, 39.8, 100, 0, 1, 0, 'drowned'],
    ['rig-shrouds', 71.6, 1.2, 28.6, 150, 0, 0.9],
    ['barrel', 83.2, SAND, 35.8, 0],
    ['barrel', 84, SAND, 36.9, 60],
    ['bit-crate', 82.6, SAND, 37.2, 30, 2],
    // The rest of a game of chess. White is thinking.
    ...group(86.8, 43.4, -40, [
      ['bit-table', 0, SAND, 0, 0, 0],
      ['bit-chess', 0, SAND + 0.8, 0, 0],
      ['bit-stool', 0, SAND, 1.1, 0],
      ['keel-bones', 0.1, SAND, -1.3, 180, 1],
      ['bit-lamp-bottle', 0.5, SAND + 0.8, 0.2, 0],
    ]),
    ...forgotten(84.6, 55.4, 40),
    ...forgotten(80.4, 58.6, 170),
    ...forgotten(68.6, 45.6, 100),
    ...bones(63.8, 78.4, 30),
    ['shore-snag', 86.6, SAND, 50.8, 0, 2, 0.9],
    ['shore-snag', 88.4, SAND, 48.8, 40, 1],
    ['anchor', 77.6, SAND - 0.15, 68.4, -50, 0, 2.3, 16],
    ['rig-hawser', 73.2, SAND + 0.9, 73.6, 45, 0],
    ...ropes(SAND, [33.4, 82.2], [36.4, 82.6], [39.4, 82.4]),
    ['rig-cannon', 21.4, SAND, 80.6, -120, 0],
    ['bit-cannonballs', 22.8, SAND, 81.6, 0],
  ] satisfies Row[],
  afloat: [
    // Masts of those who came in without asking.
    ['rig-mast', 52, -3.6, 52, 30, 0, 1, 14, 'drowned'],
    ['rig-mast', 41, -2, 63, 200, 2, 1.8, -17, 'drowned'],
    ['rig-mast', 56, -1.6, 41, 110, 2, 1.7, 10, 'drowned'],
  ] satisfies Row[],
};

/** The oldest rows, from before anybody's time: they lie in threes and fours, and they do lie in them. */
const oldGraves = (
  x: number,
  y: number,
  z: number,
  turn: number,
  kinds: readonly number[],
): Row[] =>
  group(
    x,
    z,
    turn,
    kinds.map(
      (kind, i): Row => [
        'keel-grave',
        (i - (kinds.length - 1) / 2) * 2.3,
        y,
        0,
        (i * 23) % 13,
        kind,
        0.88,
      ],
    ),
  );

export const GRAVES_SCENES = {
  lamps: [
    ['keel-lamp', -70.6, Y, -38.4, 120, 0],
    ['keel-lamp', -16.4, Y, -60.6, 60, 1],
    ['keel-lamp', -52.4, TOP, -60.4, 80, 1],
  ] satisfies Row[],
  things: [
    // The gate at the head of the stair. There is no fence on either side of it, but one goes through.
    ['ruin-jamb', -38.2, TOP, -38.6, 0, 1, 0.9, 0, 'drowned'],
    ['ruin-jamb', -33.8, TOP, -38.8, 0, 1, 0.9, 0, 'drowned'],
    ['ruin-lintel', -36, TOP + 3.15, -38.7, 0, 1, 1.25, 0, 'drowned'],
    ...oldGraves(-60.2, TOP, -46.6, 78, [2, 0, 1]),
    ...oldGraves(-32.4, TOP, -69.4, -24, [3, 4, 0]),
    ...oldGraves(-26.8, TOP, -56.4, 80, [1, 3]),
    ['ruin-low-wall', -62.4, TOP, -52.6, 84, 1, 0.8, 0, 'drowned'],
    ['ruin-low-wall', -61.4, TOP, -60.6, 40, 2, 0.8, 0, 'drowned'],
    ['ruin-low-wall', -57.4, TOP, -64.8, 24, 1, 0.8, 0, 'drowned'],
    ['ruin-low-wall', -27.6, TOP, -43.8, -58, 1, 0.8, 0, 'drowned'],
    ['shore-snag', -56.8, TOP, -39.6, 30, 2, 1.1],
    ['shore-snag', -53.6, TOP, -38.8, 70, 1, 1.1],
    ['shore-snag', -29.4, TOP, -65.6, 200, 2],
    ['shore-snag', -42, TOP, -69, 0, 1, 1.2],
    // Tea for whoever is not in.
    ...group(-46.2, -46.6, 10, [
      ['bit-table', 0, TOP, 0, 0, 2],
      ['bit-teapot', 0.2, TOP + 0.86, 0, 30],
      ['bit-mugs', -0.4, TOP + 0.86, 0.1, 0],
      ['bit-chair', 0, TOP, 1, 180, 0],
      ['bit-chair', -0.2, TOP, -1, 0, 1],
    ]),
    // A grave the size of a duck.
    ['keel-grave', -40.4, TOP, -66.6, 20, 0, 0.42],
    ['bit-duck', -39.7, TOP, -65.8, 60],

    // The church that stood here first, and its people.
    ...group(-74.4, -39.6, 14, [
      ['ruin-wall-end', -3.4, Y, -2.6, 0, 1, 1, 0, 'drowned'],
      ['ruin-wall-hole', 1.4, Y, -2.8, 0, 1, 1, 0, 'drowned'],
      ['ruin-wall-corner', 4, Y, -2.6, 0, 1, 1, 0, 'drowned'],
      ['ruin-wall', 4.2, Y, 0.4, 90, 1, 1, 0, 'drowned'],
      ['ruin-low-wall', -4.6, Y, 0.4, 90, 1, 1, 0, 'drowned'],
      ['ruin-rubble', -0.8, Y, 0.2, 20, 1, 1, 0, 'drowned'],
      ['ruin-pillar-fallen', 1.6, Y, 3.4, 18, 1, 0.9, 0, 'drowned'],
    ]),
    ...oldGraves(-70.4, Y, -48.4, 30, [0, 3, 1, 4]),
    ...oldGraves(-75.4, Y, -30.6, 8, [2, 1, 0]),
    ...deadwood(-66, Y, -32.4, 40),

    // The Leafless Wood, where the wind goes to practise, and somebody's boat with a stove in it.
    ...deadwood(-14, Y, -68.6, 0),
    ...deadwood(-5.4, Y, -60, 100),
    ...deadwood(-12.4, Y, -50.6, 210),
    ...deadwood(-20.4, Y, -80.4, 150),
    ['hull-upturned', -11.6, Y, -58.4, 70, 1, 1, 0, 'drowned'],
    ['bit-boot', -8.8, Y, -56.8, 30],
    ['bit-stool', -9.2, Y, -59.6, 0],
    ['bit-cauldron', -7.8, Y, -58.4, 0, 0, 0.9],
    ['bit-washing', -14.8, Y + 1.75, -62.4, 20, 0],
    ...oldGraves(-19.4, Y, -44.6, -20, [4, 1, 2]),

    // Along the north shore.
    ['hull-bow', -62.4, -1, -82.4, 214, 1, 1, 8, 'drowned'],
    ['hull-scrap', -47.4, SAND, -83, 30, 1, 1, 0, 'drowned'],
    ['hull-ribs', -24.4, -0.5, -92.8, 78, 1, 1, 0, 'drowned'],
    ['rig-mast', -36.6, SAND - 0.3, -89.4, 70, 2, 1.8, 18, 'drowned'],
    ...forgotten(-13.4, -92, 30),
    ...bones(-88, -31, 100),
  ] satisfies Row[],
};

/** Those that came off their ships and were stood up again, round a lamp, all looking at one. */
const council = (x: number, z: number): Row[] => {
  const kinds = [0, 1, 2, 3, 1, 0];
  return kinds.map((kind, i): Row => {
    const angle = 40 + i * 52;
    const [sin, cos] = [Math.sin((angle * Math.PI) / 180), Math.cos((angle * Math.PI) / 180)];
    return [
      'rig-figurehead',
      round(x + sin * 4.3),
      Y + 0.1,
      round(z + cos * 4.3),
      angle + 180,
      kind,
      1,
      0,
      (['plum', 'mustard', 'chalk', 'brine', 'navy', 'drowned'] as const)[i],
    ];
  });
};

export const LIGHT_SCENES = {
  lamps: [
    ['keel-lamp', 15.4, Y, -55.6, 0, 1],
    ['keel-lamp', 21.4, Y, -44.2, 200, 0],
  ] satisfies Row[],
  things: [
    // The Inquiry: the figureheads of six ships, and the one that was steering.
    ...council(15.4, -55.6),
    // Masts, set out like an orchard. None has taken.
    ...group(9.6, -74.6, 12, [
      ['rig-mast', 0, Y - 0.2, 0, 0, 0, 1, 3, 'drowned'],
      ['rig-shrouds', -0.2, Y, 0.2, 0, 1, 1],
      ['rig-mast', 6.2, Y - 0.2, 1.2, 40, 2, 2.3, -5, 'drowned'],
      ['rig-mast', -5.4, Y - 0.2, 2.4, 100, 2, 2.1, 4, 'drowned'],
      ['rig-yard', -5.4, Y + 3.2, 2.6, 100, 1, 1, 0, 'drowned'],
      ['rig-mast', 2.4, Y - 0.2, 6.6, 10, 2, 1.5, 6, 'drowned'],
      ['rig-net', 5.2, Y, 5.4, 60, 1],
      ['rig-capstan', -2.4, Y, 5.8, 20],
      ['bit-bucket', 1.2, Y, 5.6, 0, 1],
    ]),
    // Four guns that were pointed at the lighthouse afterwards. None of them was loaded. It is the thought.
    ...[73.4, 76.2, 81.4, 84].map(
      (x, i): Row => ['compromise-cannon', x, Y, -34 + (i % 2) * 0.4, 158 + i * 8, i % 2],
    ),
    ['bit-cannonballs', 74.8, Y, -32.6, 0],
    ['bit-cannonballs', 82.7, Y, -32.4, 40],
    ...ropes(Y, [71.4, -31.8], [71.6, -34.8]),
    ...deadwood(4.8, Y, -46.6, 60),
    ['shore-snag', 41.4, Y, -27, 10, 1, 1.1],
    ['shore-snag', 39, Y, -28.4, 60, 2, 0.8],
    ['hull-upturned', 92.4, SAND, -33.2, 50, 0, 1, 0, 'drowned'],
    ['hull-stern', 24.6, -1.1, -88.6, 142, 1, 1, -8, 'drowned'],
    ['hull-scrap', 14.4, SAND, -90, 10, 2, 1, 0, 'drowned'],
    ['rig-pile', 29, SAND - 0.4, -80.6, 0, 1],
    ...forgotten(95.6, -29, 0),
    ...forgotten(29.4, -70, 60),
    ...bones(32, -56.4, 80),
  ] satisfies Row[],
};

export const ROW_SCENES = {
  lamps: [['keel-lamp', -45.4, SAND, 30.6, 60, 0]] satisfies Row[],
  things: [
    // The boats of whoever went to see whether the drowned needed anything, along the west shore.
    ['hull-upturned', -90.4, SAND, 47, 14, 0, 1, 0, 'drowned'],
    ['rowboat', -87.6, SAND, 56, 30, 0],
    ['old-boat', -86, SAND, 62.2, -20],
    ['rig-net', -82.4, SAND, 68.8, 34, 1],
    ['bit-net-heap', -80, SAND, 71.4, 20],
    ['bit-lobster-pot', -78.8, SAND, 72.6, 50, 0],
    ['bit-lobster-pot', -78, SAND, 73.4, 10, 1],
    ...forgotten(-90, 36.6, 20),
    // Dabney has not asked twice yet: what came in this week.
    ...group(-68.6, 31, 20, [
      ['stall-rug', 0, Y + 0.02, 0, 0],
      ['bit-clock', -0.9, Y, -0.6, 10],
      ['bit-globe', 0.7, Y, 0.3, 40],
      ['bit-boot', -0.2, Y, 0.5, 60],
      ['bit-horn', 0.9, Y, -0.6, 200],
    ]),
    // Between the houses: washing, and flags of nowhere in particular.
    ['rig-pile', -70.2, Y - 0.2, 61.6, 0, 1, 1.1],
    ['rig-pile', -63.4, Y - 0.2, 59.8, 20, 1, 1.1],
    ['rig-flags', -66.8, Y + 2.5, 60.7, 15, 1, 1, 0, 'brine'],
    ['stall-barrels', -76.6, Y, 63.2, 70, 0, 1, 0, 'brine'],
    ['rig-crane', -40.8, SAND, 60, 80, 0, 0.9],
    ['bit-crate', -42.8, SAND, 58.2, 20, 1],
    ['bit-crate', -42.2, SAND, 57, 50, 0],
    // Where the road comes round the cove.
    ['hull-ribs', -52.4, 0.3, 20.6, 60, 1, 0.8, 0, 'drowned'],
    ['shore-snag', -53.6, Y, 27.6, 0, 2, 0.8],
    ['anchor', -43.8, SAND - 0.15, 27.2, 60, 0, 2, 14],
    ...ropes(SAND, [-48.6, 36.6], [-48, 39.6], [-47.6, 42.6]),
  ] satisfies Row[],
};

export const SHIP_SCENES = {
  lamps: [] satisfies Row[],
  things: [
    // The cargo, divided fairly. The left boot is the captain's and the right one the mate's, and between them is the question of the duck.
    ...group(29.6, 0.8, 0, [
      ['bit-crate', -3.4, SAND, 0, 10, 2],
      ['bit-crate', -4.4, SAND, 0.2, 40, 0],
      ['bit-sack', -3.6, SAND, 1.1, 0, 0],
      ['bit-keg', -4.6, SAND, 1.2, 0, 0],
      ['bit-boot', -2.6, SAND, 1.4, 20],
      ['bit-duck', 0, SAND, 1.2, 90],
      ['bit-crate', 3.4, SAND, 0, -10, 2],
      ['bit-crate', 4.4, SAND, 0.2, -40, 0],
      ['bit-sack', 3.6, SAND, 1.1, 0, 0],
      ['bit-keg', 4.6, SAND, 1.2, 0, 0],
      ['bit-boot', 2.6, SAND, 1.4, -20],
    ]),
    ['anchor', -39.6, SAND - 0.15, 9.8, -30, 0, 2.6, 12],
    ['rig-hawser', -39, SAND + 1.2, 4.6, 80, 0, 0.9],
    ...forgotten(-16.6, 11.8, 0),
    ...forgotten(40.6, 12.6, 80),
    ['hull-scrap', 14.8, SAND, 11.6, 150, 1, 1, 0, 'drowned'],
    ['rig-net', -44.6, SAND, 13.6, 60, 1],
    ['rig-pile', -8.6, SAND - 0.5, 11.8, 0, 0, 1, 0, 'drowned'],
    ['rig-pile', 9.2, SAND - 0.5, 11.4, 0, 1, 1, 0, 'drowned'],
  ] satisfies Row[],
};
