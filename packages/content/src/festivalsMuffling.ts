import { block, LINES } from './festivalDress.ts';
import type { DoorsDeed, Festival } from './festivalTypes.ts';
import { BUILDINGS, NATURE, PROPS } from './maps/lanternquayLayout.ts';
import { at } from './maps/quayPlaces.ts';
import { LAWN, placements, type Row } from './maps/rows.ts';

/**
 * Little Muffling (task 5.124.2): Lanternquay in the snow, over the turn of the year.
 * Everybody has knitted for everybody, and nothing fits. What no other festival has: a
 * cupboard of twenty-four doors, one for each day, in any order. The models are in
 * `tools/models/festival_winter.py`.
 */

const STALL = at.beach(-6.9, -43.1);
const MUFFLER = at.beach(-14.5, -43.8);
const DOORS = at.beach(7.4, -43.4);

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

/** Which version of the snow lies on the roof of what. */
const SNOW: Readonly<Record<string, number>> = {
  'tackle-shop': 0,
  hut: 1,
  shack: 2,
  'house-tall': 3,
  'house-narrow': 4,
  cottage: 5,
  warehouse: 6,
  harbourmaster: 7,
  'aquarium-hall': 8,
  'market-stall': 9,
  well: 10,
  'lie-down-shed': 11,
  boutique: 12,
  'spare-blanket': 13,
};

/** The roofs with snow on them, wherever they stand on the island: each with the version of the snow for it. */
export const SNOWED = [...BUILDINGS, ...PROPS].flatMap((spot) => {
  const variant = SNOW[spot.model];
  return variant === undefined ? [] : [{ ...spot, model: 'muffling-roof', variant }];
});

/** The pines behind the tackle shop, whose tops are seen over its roof. */
const CAPPED = NATURE.filter(
  ({ model, x, z }) =>
    model === 'tree-pine' && Math.hypot(x - at.tackle().x, z - at.tackle().z) < 7,
).map((spot) => ({ ...spot, model: 'muffling-cap' }));

/** Snow lying on the grass between the lanes, which somebody sweeps. */
const LYING: readonly (readonly [x: number, z: number, turn: number, version: number])[] = [
  [10.1, -8.2, 0, 0],
  [-47.7, 7.4, 30, 1],
  [-32.8, -34.7, 240, 2],
  [-44.8, -17.5, 330, 2],
  [10.7, -25.9, 60, 2],
  [-12.9, -35.6, 120, 2],
  [-12.7, -9.1, 210, 0],
  [31.3, 10.3, 120, 1],
  [34.4, -5.8, 30, 1],
  [-20.8, 24.3, 150, 2],
  [-18.3, -34.1, 300, 0],
  [25.3, -10.5, 0, 0],
  [-17.8, -17.5, 120, 0],
  [-44.9, 0.7, 330, 1],
  [-44.5, -26.6, 330, 0],
  [-26.9, -33.8, 300, 2],
  [20.5, -33.9, 60, 1],
  [-39.5, -30.6, 180, 2],
  [-14.6, -29.7, 0, 1],
  [-18.4, 3.0, 30, 1],
  [-4.2, -31.1, 30, 0],
  [-10.0, 9.6, 60, 0],
  [-35.5, -26.8, 330, 0],
  [-44.9, -5.3, 120, 0],
  [-21.8, -7.9, 300, 0],
  [-15.4, -4.0, 270, 2],
  [40.3, -30.7, 210, 0],
  [-37.8, 12.6, 30, 0],
  [-16.8, 8.5, 270, 2],
  [-24.0, 3.5, 270, 1],
  [5.0, -32.0, 90, 0],
  [-25.7, -18.8, 150, 0],
  [-22.7, -28.3, 30, 0],
  [31.9, -12.5, 150, 1],
  [-2.9, -37.0, 240, 0],
  [7.0, 17.3, 180, 0],
  [35.0, -32.5, 60, 0],
  [23.7, -0.8, 330, 1],
  [31.7, 0.3, 90, 0],
  [-29.6, -26.9, 180, 0],
  [-19.6, -22.9, 0, 0],
  [-12.6, -24.1, 270, 1],
  [36.3, 12.0, 60, 0],
  [-11.9, -17.1, 0, 1],
  [-31.0, -15.6, 90, 0],
  [41.2, -19.6, 300, 1],
];

const FIRS: readonly (readonly [x: number, z: number, version: number])[] = [
  [-9.4, -38.6, 0],
  [-19.4, -39.4, 1],
  [10.4, -41.8, 0],
  [18.4, -7.4, 1],
  [23.4, -7.9, 0],
];

const DRESS = [
  ...SNOWED,
  ...CAPPED,
  ...placements([
    ...LYING.map(([x, z, turn, version]): Row => ['muffling-snow', x, LAWN, z, turn, version]),
    // Fewer than hang in June: the snow costs triangles too.
    ...LINES.filter(([, , z]) => z > -38 && z !== -26.4).map(
      (line): Row => ['muffling-line', ...line],
    ),
    ...FIRS.map(([x, z, version]): Row => ['muffling-fir', x, LAWN, z, 0, version]),
    // Scarves for the lamps along the way.
    ['muffling-scarf', 3.9, LAWN, 18.7, 20, 0],
    ['muffling-scarf', -2.7, LAWN, 17.4, 0, 1],
    ['muffling-scarf', 6.6, LAWN, -15, 0, 2],
    ['muffling-scarf', 17, LAWN, 25.6, 10, 2],
    ['muffling-scarf', 18.6, LAWN, -11.6, 0, 0],
    ['muffling-scarf', 23.4, LAWN, -31.8, 0, 1],
    ['muffling-scarf', 16.6, LAWN, -36, 0, 2],
    ['muffling-scarf', 3.4, LAWN, -33.4, 0, 0],
    ['muffling-scarf', -15, LAWN, 21, 0, 2],
    // What was swept off the lanes.
    ['muffling-drift', -5.6, LAWN, -7, 80, 1],
    ['muffling-drift', 5.8, LAWN, -6.4, 90, 0],
    ['muffling-drift', 6.8, LAWN, -24.6, 60, 1],
    ['muffling-drift', 23, LAWN, -9, 85, 0],
    ['muffling-drift', 19.4, LAWN, -33.6, 80, 2],
    ['muffling-drift', -0.4, LAWN, -32.4, 90, 0],
    ['muffling-drift', 3.6, LAWN, 27, 10, 0],
    ['muffling-drift', -6.8, LAWN, 24.6, 40, 2],
    ['muffling-drift', 10.6, LAWN, 3.6, 0, 0],
    // The middle of it, on the south lawn.
    ['muffling-stall', STALL.x, LAWN, STALL.z, 0],
    ['muffling-knitter', STALL.x + 1.5, LAWN, STALL.z + 0.1, -10],
    ['muffling-doors', DOORS.x, LAWN, DOORS.z, 0],
    ['muffling-rails', MUFFLER.x, LAWN, MUFFLER.z, 0],
  ]),
];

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
