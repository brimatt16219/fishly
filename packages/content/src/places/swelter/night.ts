import type { PlacePart } from '../types.ts';
import { clear, LEVEL, line, type Row, SHAPE, sown, waysOf } from './shape.ts';

/**
 * The Night Bed: a garden shut up tight by day, and after dusk the only light
 * for sixty metres. The flowers are the page's, which has them open and shut;
 * the vine on its wall is seen here long before anybody can have it.
 */
const Y = LEVEL.low;
const { x: BX, z: BZ } = SHAPE.bed;

/** Where the great flowers stand, round the middle of the bed: inside its path and outside it. */
export const NIGHT_FLOWERS = [
  ...[0.02, 0.16, 0.31, 0.45, 0.6, 0.74, 0.88].map((t, i) => ({ t, r: 11.4 + (i % 2) * 1.2 })),
  ...[0.1, 0.43, 0.77].map((t) => ({ t, r: 3.7 })),
].map(({ t, r }, i) => ({
  x: Math.round((BX + Math.cos(t * Math.PI * 2) * r) * 100) / 100,
  z: Math.round((BZ + Math.sin(t * Math.PI * 2) * r * 0.94) * 100) / 100,
  y: Y,
  turn: i * 47,
  scale: [1.1, 0.85, 1, 1.2][i % 4] ?? 1,
}));

/** Where sweet-nod grows: whoever has picked some after dark passes for family in the Huff (`hazards.ts`). */
export const SWEET_NOD = [
  { x: BX + 5.1, z: BZ - 9.6 },
  { x: BX - 5.4, z: BZ - 2.2 },
  { x: BX + 5.2, z: BZ + 3.4 },
] as const;

const THINGS: readonly Row[] = [
  ...SWEET_NOD.map(({ x, z }, i): Row => ['sweet-nod', x, Y, z, i * 70]),
  // A board where the path goes on north. Somebody has written on it, politely.
  ['bit-signpost', BX + 5.6, Y, BZ - 26, 20, 1],
  // The hedge round it, open to the east, and to the north beside the vine, where the Huff begins.
  ...[0.09, 0.19, 0.29, 0.39, 0.5, 0.61, 0.71, 0.835, 0.91].map((t): Row => {
    const a = t * Math.PI * 2;
    return [
      'steam-hedge',
      Math.round((BX + Math.cos(a) * 15.6) * 100) / 100,
      Y,
      Math.round((BZ + Math.sin(a) * 14.6) * 100) / 100,
      Math.round(90 - t * 360),
      t > 0.1 && t < 0.4 ? 0 : 1,
      1.05,
      0,
      'night',
    ];
  }),
  ['night-vine', BX - 3, Y, BZ - 11.6, 8],
  ['bench', BX + 0.4, Y, BZ + 0.2, 60],
  ['bit-lamp-post', -47.4, Y, 18.2, 0, 1],
  ['bit-signpost', -46.4, Y, 13.6, 70, 0],
  ['ruin-post', -52.6, Y, 13.2, 70, 1, 1, 0, 'rust'],
  ['ruin-post', -52.6, Y, 19.6, 70, 0, 1, 0, 'rust'],
];
/** The bed as one walks round it. */
const ROUND = Array.from({ length: 17 }, (_, i): readonly [number, number] => {
  const a = (i / 16) * Math.PI * 2;
  return [BX + 7.6 * Math.cos(a), BZ + 7 * Math.sin(a)];
});
const WAYS = [...waysOf('night'), ROUND];
const FLOWERS: readonly Row[] = NIGHT_FLOWERS.map(
  ({ x, y, z, turn, scale }): Row => ['night-flower', x, y, z, turn, 0, scale],
);
const GROWN = [
  ...sown(
    {
      area: line(SHAPE.night),
      y: Y,
      count: 104,
      seed: 700,
      ways: WAYS,
      avoid: [clear(BX, BZ, 16, 15), clear(-50, 16, 6, 4), clear(-65, -8, 5, 9)],
      seeds: [
        { model: 'steam-tree', variant: 2, room: 3.8, often: 1.4 },
        { model: 'steam-tree', variant: 1, room: 2.6, often: 1.4 },
        { model: 'steam-paddle', variant: 2, room: 2, often: 2, dye: 'night' },
        { model: 'steam-fern', variant: 2, room: 1.8, often: 2, dye: 'night' },
        { model: 'steam-fern', variant: 1, room: 1, often: 5, dye: 'night' },
        { model: 'steam-fern', variant: 0, room: 0.6, often: 6, dye: 'night' },
        { model: 'steam-leaf', variant: 1, room: 1.3, often: 2, dye: 'night' },
      ],
    },
    THINGS,
  ),
  ...sown(
    {
      area: clear(BX, BZ, 13, 12),
      y: Y,
      count: 46,
      seed: 701,
      ways: WAYS,
      half: 0.9,
      seeds: [
        { model: 'steam-fern', variant: 0, room: 0.6, often: 5, dye: 'night' },
        { model: 'steam-bloom', variant: 0, room: 0.5, often: 5, dye: 'plum' },
        { model: 'steam-leaf', variant: 0, room: 0.6, often: 3, dye: 'night' },
      ],
    },
    [...THINGS, ...FLOWERS],
  ),
];

export const NIGHT_BED: PlacePart = {
  id: 'night',
  box: [-100, -20, -42, 48],
  givesWay: true,
  shore: [['isle-swelter-night', 0, 0, 0]],
  lamps: [],
  things: [...THINGS, ...GROWN],
  land: {
    nightSand: line(SHAPE.nightSand),
    night: line(SHAPE.night),
    // On towards the Huff.
    neckSand: line(SHAPE.nightNeckSand),
    neck: line(SHAPE.nightNeck),
  },
  waters: [],
  terraces: [
    { y: Y, outline: line(SHAPE.night) },
    { y: Y, outline: line(SHAPE.nightNeck) },
  ],
  sounds: [
    { effect: 'petalsStir', x: BX, z: BZ, every: { least: 10, most: 24 }, size: 1 },
    { effect: 'drip', x: -52, z: 24, every: { least: 5, most: 12 }, size: 1 },
  ],
};
