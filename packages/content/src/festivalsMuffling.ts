import { block, LINES } from './festivalDress.ts';
import type { DoorsDeed, Festival } from './festivalTypes.ts';
import { LIE_DOWN_AT } from './insides/lieDown.ts';
import { LAWN, placements, type Row, TERRACE } from './maps/rows.ts';

/**
 * Little Muffling (task 5.124.2): Lanternquay in the snow, over the turn of the year.
 * Everybody has knitted for everybody, and nothing fits. What no other festival has: a
 * cupboard of twenty-four doors, one for each day, in any order. The models are in
 * `tools/models/festival_winter.py`.
 */

const STALL = { x: -6.9, z: -43.1 } as const;
const MUFFLER = { x: -14.5, z: -43.8 } as const;
const DOORS = { x: 7.4, z: -43.4 } as const;

/** The train of toys on the ring of rails round the muffler, which is half as wide and half as deep as this. */
export const TOY_TRAIN = {
  festival: 'little-muffling',
  model: 'muffling-train',
  x: MUFFLER.x,
  y: LAWN,
  z: MUFFLER.z,
  wide: 3.3,
  deep: 1.95,
  /** The engine and what it pulls, and metres from one to the next. */
  cars: 3,
  apart: 0.66,
  /** Seconds for once round. */
  round: 17,
} as const;

/** The roofs with snow on them: the building, the version of the snow for it, and where it stands. A test sees that it still does. */
export const SNOWED: readonly (readonly [
  building: string,
  version: number,
  x: number,
  y: number,
  z: number,
  turn: number,
])[] = [
  ['tackle-shop', 0, -3.9, TERRACE, -4, 0],
  ['hut', 1, 4.6, LAWN, -4.4, -35],
  ['shack', 2, 2.2, LAWN, -7.2, 8],
  ['house-tall', 3, 25.6, LAWN, -15.4, -90],
  ['house-tall', 3, -3.8, LAWN, -27.6, 90],
  ['house-narrow', 4, 25.2, LAWN, -22.6, -90],
  ['house-narrow', 4, 4.8, LAWN, -34.6, -90],
  ['cottage', 5, 14.2, LAWN, -34.8, 90],
  ['cottage', 5, -13.4, LAWN, -3.2, 0],
  ['warehouse', 6, 25.6, LAWN, -2.2, 0],
  ['harbourmaster', 7, 16.2, LAWN, 3.2, 0],
  ['aquarium-hall', 8, 10.5, LAWN, -24.6, 0],
  ['market-stall', 9, 7.2, LAWN, -8.2, 90],
  ['market-stall', 9, 7.2, LAWN, -11.8, 90],
  ['market-stall', 9, 13.2, LAWN, -7.4, -90],
  ['market-stall', 9, 13.2, LAWN, -14.4, -90],
  ['well', 10, 1.1, LAWN, 0.9, 20],
  ['lie-down-shed', 11, LIE_DOWN_AT.x, LAWN, LIE_DOWN_AT.z, LIE_DOWN_AT.turn],
];

/** Snow lying on the grass between the lanes, which somebody sweeps. */
const LYING: readonly (readonly [x: number, z: number, turn: number, version: number])[] = [
  [-11.6, -25.9, 90, 1],
  [-30.4, -32.4, 240, 0],
  [-9.6, -43.5, 210, 1],
  [7.8, -40.0, 30, 0],
  [4.9, -25.8, 300, 2],
  [26.7, -2.0, 240, 1],
  [-13.3, 1.3, 120, 1],
  [-24.4, -24.8, 60, 2],
  [-13.4, -36.3, 180, 2],
  [14.4, -18.1, 60, 0],
  [-2.9, -28.5, 180, 1],
  [-35.6, -13.7, 30, 1],
  [28.5, -26.2, 330, 2],
  [15.7, -29.9, 30, 1],
  [8.4, -35.0, 240, 1],
  [-18.3, -41.5, 330, 0],
  [-19.9, -32.5, 90, 2],
  [-11.7, -5.2, 30, 1],
  [-30.3, -21.4, 300, 1],
  [-7.3, -37.0, 180, 1],
  [-32.2, -4.9, 60, 0],
  [9.9, -22.1, 300, 0],
  [12.5, 2.4, 300, 0],
  [15.7, -7.2, 270, 0],
  [-35.1, -22.4, 90, 0],
  [-1.9, -34.7, 330, 0],
  [4.8, -13.5, 210, 1],
  [0.6, 3.0, 180, 1],
  [26.0, -18.3, 300, 2],
  [24.4, -7.5, 270, 1],
  [-4.5, -41.6, 30, 1],
  [1.5, -9.0, 210, 1],
  [-29.1, -0.5, 180, 0],
  [23.5, -33.7, 60, 0],
  [13.9, -35.3, 0, 1],
  [15.2, -11.8, 330, 1],
  [-31.0, -28.2, 330, 0],
  [-8.3, -30.4, 210, 1],
  [5.6, 1.7, 0, 0],
  [15.6, -21.8, 60, 0],
  [27.5, -37.9, 210, 0],
  [-27.7, -16.7, 90, 0],
  [-23.7, -38.6, 180, 2],
  [28.3, -32.7, 30, 1],
  [5.5, -6.2, 210, 0],
  [-31.5, -11.5, 120, 0],
];

const FIRS: readonly (readonly [x: number, z: number, version: number])[] = [
  [-9.4, -42.6, 0],
  [-19.4, -43.4, 1],
  [10.4, -45.8, 0],
  [12.2, -20.9, 1],
  [23.4, -10.6, 0],
];

const DRESS = placements([
  ...SNOWED.map(([, version, x, y, z, turn]): Row => ['muffling-roof', x, y, z, turn, version]),
  ...LYING.map(([x, z, turn, version]): Row => ['muffling-snow', x, LAWN, z, turn, version]),
  // One fewer than hang in June: the snow costs triangles too.
  ...LINES.filter(([, , z]) => z > -42 && z !== -31.4).map((at): Row => ['muffling-line', ...at]),
  ...FIRS.map(([x, z, version]): Row => ['muffling-fir', x, LAWN, z, 0, version]),
  // The pines behind the shop, with the versions and sizes that they have in the layout.
  ['muffling-cap', -7.3, TERRACE, -5, 0, 1],
  ['muffling-cap', -5.5, TERRACE, -6.9, 0, 0],
  ['muffling-cap', -1.2, TERRACE, -6.8, 0, 2],
  ['muffling-cap', -0.3, TERRACE, -4, 0, 0, 0.85],
  ['muffling-cap', -3.6, LAWN, -8.9, 0, 1, 0.9],
  ['muffling-cap', 4.4, LAWN, -8.4, 0, 2],
  // Scarves for the lantern posts along the way.
  ['muffling-scarf', 2.9, LAWN, 2.2, 20, 0],
  ['muffling-scarf', 3.3, LAWN, -1.7, 0, 1],
  ['muffling-scarf', 7.6, LAWN, -18.8, 0, 2],
  ['muffling-scarf', 18.6, LAWN, 4.6, 10, 2],
  ['muffling-scarf', 22.8, LAWN, -19, 0, 0],
  ['muffling-scarf', 21.6, LAWN, -29, 0, 1],
  ['muffling-scarf', 15.8, LAWN, -41.6, 0, 2],
  ['muffling-scarf', -1, LAWN, -40.4, 0, 0],
  ['muffling-scarf', -8.4, LAWN, 1.2, 0, 2],
  // What was swept off the lanes.
  ['muffling-drift', 6.6, LAWN, -6.2, 80, 1],
  ['muffling-drift', 8.2, LAWN, -13.8, 90, 0],
  ['muffling-drift', 3.4, LAWN, -22.4, 60, 1],
  ['muffling-drift', 22.6, LAWN, -13.6, 85, 0],
  ['muffling-drift', 18, LAWN, -32.2, 80, 2],
  ['muffling-drift', 2.4, LAWN, -30.6, 90, 0],
  ['muffling-drift', 4.4, LAWN, 6, 10, 0],
  ['muffling-drift', -2.6, LAWN, 3.4, 40, 2],
  ['muffling-drift', 14.6, LAWN, -4.9, 0, 0],
  // The middle of it, on the south lawn.
  ['muffling-stall', STALL.x, LAWN, STALL.z, 0],
  ['muffling-knitter', STALL.x + 1.5, LAWN, STALL.z + 0.1, -10],
  ['muffling-doors', DOORS.x, LAWN, DOORS.z, 0],
  ['muffling-rails', MUFFLER.x, LAWN, MUFFLER.z, 0],
]);

const SAYS: readonly string[] = [
  'A sock. The other one is behind a door that was never made.',
  'A smaller door, painted on. Somebody ran out of cupboard.',
  'A mitten with six fingers, one of them hopeful.',
  'Nothing. It is very well wrapped.',
  'A draught. You let it out. It says thank you.',
  'A note: You have opened this one before. You have not.',
  'Half a biscuit, and an apology from whoever had the other half.',
  'A bell with no clapper, for people who like a quiet evening.',
  'A very small scarf. It is for the nail.',
  'The receipt for the cupboard. It was charged by the door.',
  'A spider in a hat. The hat fits. Nobody has told the knitters.',
  'A window, looking out of the back of the cupboard.',
  'A list of who has been good. It is short, and all in one hand.',
  'A lump of coal, knitted.',
  'Yesterday. You close it again.',
  'A key. It is not for any of these.',
  'A photograph of this door, closed.',
  'Somebody else is looking in from the other side. You both nod.',
  'A button. Everybody checks their coat.',
  'The smell of oranges, and no orange.',
  'A second sock, which matches nothing, on principle.',
  'A card that says: Better luck next door.',
  'An echo of the joiner, counting doors.',
  'All the needles that were lost since October.',
];
const BAITS = [
  { id: 'shore-shrimp', count: 8 },
  { id: 'glow-grub', count: 4 },
  { id: 'lugworm', count: 10 },
  { id: 'peeler-crab', count: 5 },
  { id: 'eel-strip', count: 4 },
] as const;

/** Six across and four down, half a metre from one to the next, as the cupboard is built. */
const TWENTY_FOUR: DoorsDeed = {
  kind: 'doors',
  name: 'The Twenty-Four Doors',
  goal: 'A door a day, in any order',
  ...DOORS,
  y: LAWN,
  reach: 2.4,
  model: 'muffling-hatch',
  doors: SAYS.map((says, i) => ({
    id: `door-${i + 1}`,
    at: { x: ((i % 6) - 2.5) * 0.5, y: 0.34 + (3 - Math.floor(i / 6)) * 0.5, z: 0.32 },
    says,
    bait: BAITS[i % BAITS.length] ?? BAITS[0],
  })),
};

export const MUFFLING: Festival = {
  id: 'little-muffling',
  name: 'Little Muffling',
  line: 'Everybody has knitted for everybody. Nobody measured.',
  // Sixteen days, as the others, over the turn of the year.
  from: { month: 12, day: 20 },
  to: { month: 1, day: 4 },
  soon: { days: 7, line: 'Somebody is measuring the lighthouse for a scarf.' },
  over: 'The knitting is put away. Several people can feel their ears again.',
  where: 'on the south lawn',
  go: 'Follow the socks to the south lawn',
  air: 'winter',
  pack: 'festival-muffling',
  dress: DRESS,
  walls: [
    block(STALL.x + 0.4, STALL.z, 2.9, 0.95),
    block(MUFFLER.x, MUFFLER.z, 3.1, 0.8),
    block(DOORS.x, DOORS.z, 3.3, 0.7),
    ...FIRS.map(([x, z]) => block(x, z, 0.8, 0.8)),
  ],
  area: 'lanternquay',
  fish: [
    { fish: 'muffled-ling', habitats: ['shallows', 'harbour'] },
    { fish: 'itchy-jumper', habitats: ['shallows', 'rocks'] },
    { fish: 'snowed-under', habitats: ['shallows', 'harbour'] },
    { fish: 'one-size-wrasse', habitats: ['shallows', 'rocks'] },
    { fish: 'twenty-fifth-door', habitats: ['shallows', 'harbour', 'rocks'] },
  ],
  stall: {
    name: 'Wool, Mostly',
    at: 'The stall on the south lawn of Lanternquay',
    keeper: 'The knitter',
    says: [
      'I asked everybody for their size. Everybody lied.',
      'It is a hat. If it is a sock, it is a hat for a foot.',
      'No, it does not itch. That is you.',
      'One size fits nobody. That way there is no quarrelling.',
    ],
    ...STALL,
    reach: 2.6,
    wares: [
      { kind: 'bobber', id: 'woolly-bobble', price: 1_200 },
      {
        kind: 'decor',
        id: 'house-probably',
        price: 2_400,
        says: 'The light is on. Somebody has given up digging, and put the kettle on.',
      },
      {
        kind: 'look',
        id: 'teacosy',
        price: 3_000,
        says: 'It was knitted for a teapot. The teapot sent it back.',
      },
    ],
  },
  together: {
    name: 'The Long Muffler',
    goal: 'Land fish here for wool',
    load: 'Wool to knit with',
    give: 'Knit with your wool',
    empty: 'You have no wool to knit with. Land a fish here first.',
    done: 'The Long Muffler is done. It fits nothing there is.',
    ...MUFFLER,
    reach: 3.6,
    model: 'long-muffler',
    stages: 6,
    needs: { least: 10, each: 6, most: 60 },
    carries: 6,
    stands: 240,
    thanks: { bait: { id: 'shore-shrimp', count: 12 } },
    steps: [
      { day: 2, kind: 'decor', id: 'knitted-snowman' },
      { day: 4, kind: 'bobber', id: 'lost-mitten' },
      { day: 6, kind: 'look', id: 'longestscarf' },
    ],
  },
  deed: TWENTY_FOUR,
};
