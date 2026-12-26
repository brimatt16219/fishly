import type { PlacePart } from '../types.ts';
import { PIT_SPOTS } from './digs.ts';
import {
  banksOf,
  boxOf,
  clear,
  groundOf,
  grown,
  LEVEL,
  landOf,
  line,
  POOLS,
  type Row,
  type Seed,
  SHAPE,
  WATER,
} from './shape.ts';

/**
 * The four quarters round the lake: Fern Deep, the stone wood of the Cold Rim
 * with its three dry hollows, the Pans, and the rim by the bay.
 */
const Y = LEVEL.ground;

/** A pit where the survey digs for bones (`bones.ts`). */
const pit = (which: keyof typeof PIT_SPOTS, turn: number): Row => {
  const [x, z] = PIT_SPOTS[which];
  return ['bone-pit', x, Y, z, turn];
};

/** What a fern forest of the old world is of, from its roof down. */
const FOREST: readonly Seed[] = [
  { model: 'dawn-treefern', variant: 2, room: 3.1, often: 2.4 },
  { model: 'dawn-treefern', variant: 1, room: 2.3, often: 3 },
  { model: 'dawn-scale', variant: 2, room: 2.6, often: 1.2 },
  { model: 'dawn-cycad', variant: 2, room: 1.9, often: 1.4 },
  { model: 'dawn-cycad', variant: 1, room: 1.4, often: 2 },
  { model: 'dawn-fern', variant: 2, room: 1.7, often: 4 },
  { model: 'dawn-fern', variant: 1, room: 1.2, often: 6 },
  { model: 'dawn-fern', variant: 0, room: 0.7, often: 6 },
  { model: 'dawn-curl', variant: 2, room: 1.1, often: 1.6 },
  { model: 'dawn-curl', variant: 1, room: 0.8, often: 2 },
  { model: 'dawn-rush', variant: 2, room: 1, often: 2 },
  { model: 'dawn-log', variant: 1, room: 2.2, often: 0.7 },
];

// ---- Fern Deep
const NESTS: readonly Row[] = [
  ['day-nest', -69.4, Y, -61.4, 20, 0],
  ['day-nest', -60.6, Y, -62.8, 100, 0],
  ['day-nest', -54.6, Y, -58.4, 220, 0],
  ['day-flag', -58.2, Y, -50.4, 30],
  ['dawn-log', -84.6, Y, -57.6, 30, 2],
  ['bench', -63.4, Y, -19, 200],
];
const FERNS = grown(
  'ferns',
  {
    count: 205,
    seed: 6940,
    half: 1.9,
    avoid: [clear(-61, -61, 12, 5)],
    seeds: FOREST,
  },
  NESTS,
);
export const FERN_DEEP: PlacePart = {
  id: 'ferns',
  box: boxOf('ferns'),
  givesWay: true,
  shore: [['isle-old-daylight-ferns', 0, 0, 0]],
  things: [...NESTS, ...FERNS],
  land: landOf('ferns'),
  walls: [...banksOf(POOLS.fernGreat), ...banksOf(POOLS.fernSmall)],
  waters: [],
  pools: [
    { habitat: 'fern-pools', y: WATER.pools, outline: line(POOLS.fernGreat) },
    { habitat: 'fern-pools', y: WATER.pools, outline: line(POOLS.fernSmall) },
  ],
  terraces: [groundOf('ferns')],
  sounds: [
    { effect: 'fernDrips', x: -72, z: -42, every: { least: 3, most: 9 }, size: 1 },
    { effect: 'nestChirps', x: -61, z: -61, every: { least: 10, most: 26 }, size: 1 },
  ],
};

// ---- The stone wood
/** One that lay down before the light went back, and is as grey as what it lies on. */
const LAID_DOWN: readonly Row[] = [
  ['day-stone-beast', -101, Y, 46.4, 60, 0],
  ['day-stone-beast', -58.6, Y, 63.4, 200, 1],
  ['day-stone-ring', -77, Y, 24.4, 0],
  ['day-flag', -73.6, Y, 22.8, 60],
  ['day-flag', -66, Y, 46.4, 160],
  ['bench', -89.6, Y, 41.6, 100],
];
const STONE_WOOD = grown(
  'stones',
  {
    count: 175,
    seed: 6950,
    half: 1.9,
    avoid: [clear(-101, 46.4, 7), clear(-58.6, 63.4, 6), clear(-42, 60.4, 3)],
    seeds: FOREST,
  },
  LAID_DOWN,
);
export const STONES: PlacePart = {
  id: 'stones',
  box: boxOf('stones'),
  givesWay: true,
  shore: [['isle-old-daylight-stones', 0, 0, 0]],
  things: [...LAID_DOWN, pit('camp', 0), pit('wood', -60), ...STONE_WOOD],
  land: landOf('stones'),
  walls: [...banksOf(POOLS.rimSmall), ...SHAPE.hollows.flatMap(banksOf)],
  waters: [],
  pools: [
    { habitat: 'rim-pools', y: WATER.pools, outline: line(POOLS.rimSmall) },
    // Dry, but on the night after a full ring.
    ...SHAPE.hollows.map((hollow) => ({
      habitat: 'ring-hollows',
      y: WATER.hollows,
      outline: line(hollow),
      comesAndGoes: true as const,
    })),
  ],
  terraces: [groundOf('stones')],
  sounds: [{ effect: 'stoneTicks', x: -80, z: 30, every: { least: 6, most: 18 }, size: 1 }],
};

// ---- The Pans
const SUNK: readonly Row[] = [
  ['day-ribs', 76.4, WATER.tar - 0.5, -30.4, 24, 0],
  ['day-skull', 63.6, Y, -37.2, 210, 0],
  ['day-ribs', 105.4, Y, -30.6, 100, 1],
  ['day-skull', 101, Y, -52.4, 330, 0],
  ['day-flag', 58.4, Y, -11.8, 80],
  ['day-flag', 79.4, Y, -16.6, 200],
  ['bench', 60.4, Y, -9.4, 10],
  ['bit-signpost', 47.6, Y, -4.6, 20, 1],
];
const BY_THE_TAR = grown(
  'pans',
  {
    count: 92,
    seed: 6960,
    half: 2.2,
    avoid: [clear(63.6, -37.2, 4), clear(101, -52.4, 4), clear(105.4, -30.6, 5)],
    seeds: [
      { model: 'dawn-rush', variant: 2, room: 1.1, often: 4 },
      { model: 'dawn-rush', variant: 1, room: 0.9, often: 5 },
      { model: 'dawn-cushion', variant: 2, room: 1.2, often: 3 },
      { model: 'dawn-cushion', variant: 1, room: 0.9, often: 3 },
      { model: 'dawn-cycad', variant: 1, room: 1.5, often: 1.6 },
      { model: 'dawn-scale', variant: 1, room: 2, often: 1.2 },
      { model: 'dawn-log', variant: 2, room: 3.6, often: 0.5 },
      { model: 'dawn-fern', variant: 0, room: 0.8, often: 3 },
    ],
  },
  SUNK,
);
const TARS = [POOLS.tarGreat, POOLS.tarHigh, POOLS.tarLow];
export const PANS: PlacePart = {
  id: 'pans',
  box: boxOf('pans'),
  givesWay: true,
  shore: [['isle-old-daylight-pans', 0, 0, 0]],
  things: [...SUNK, ...BY_THE_TAR],
  land: landOf('pans'),
  walls: TARS.flatMap(banksOf),
  waters: [],
  // The page draws them black, with a bubble now and then.
  pools: TARS.map((tar) => ({
    habitat: 'tar-pans',
    y: WATER.tar,
    outline: line(tar),
    comesAndGoes: true as const,
  })),
  terraces: [groundOf('pans')],
  sounds: [
    { effect: 'tarBubbles', x: 69, z: -28, every: { least: 3, most: 9 }, size: 1 },
    { effect: 'tarBubbles', x: 92, z: -45, every: { least: 6, most: 14 }, size: 1 },
  ],
};

// ---- The rim by the bay
const ON_THE_SPIT: readonly Row[] = [
  ['day-flag', 103.4, Y, 18, 40],
  ['bench', 104, Y, 27.6, 300],
  ['day-ribs', 82.6, Y, 33, 60, 1],
  ['dawn-log', 60.4, Y, 30, 30, 2, 1, 0, 'stone'],
  ['bit-float', 57.4, LEVEL.sand, 55.6, 0, 0],
  // Its egg house may stand in the grey field in the east, and its hunt comes in by the bay (tasks 5.69.4 and 5.69.5).
];
const COLD = grown(
  'bay',
  {
    count: 104,
    seed: 6970,
    half: 1.9,
    avoid: [clear(94, 26, 3), clear(50.4, 42.6, 3)],
    seeds: [
      { model: 'dawn-treefern', variant: 1, room: 2.4, often: 1.6 },
      { model: 'dawn-scale', variant: 1, room: 2, often: 1.4 },
      { model: 'dawn-cycad', variant: 1, room: 1.4, often: 1.6 },
      { model: 'dawn-fern', variant: 1, room: 1.2, often: 5 },
      { model: 'dawn-fern', variant: 0, room: 0.7, often: 5 },
      { model: 'dawn-curl', variant: 1, room: 0.8, often: 2 },
      { model: 'dawn-rush', variant: 1, room: 0.9, often: 3 },
      { model: 'dawn-cushion', variant: 1, room: 0.8, often: 3 },
    ],
  },
  ON_THE_SPIT,
);
export const BAY: PlacePart = {
  id: 'bay',
  box: boxOf('bay'),
  givesWay: true,
  shore: [['isle-old-daylight-bay', 0, 0, 0]],
  things: [...ON_THE_SPIT, pit('spit', 0), ...COLD],
  land: landOf('bay'),
  walls: banksOf(POOLS.rimPool),
  waters: [],
  pools: [{ habitat: 'rim-pools', y: WATER.pools, outline: line(POOLS.rimPool) }],
  terraces: [groundOf('bay')],
  sounds: [{ effect: 'stoneTicks', x: 84, z: 24, every: { least: 7, most: 19 }, size: 1 }],
};
