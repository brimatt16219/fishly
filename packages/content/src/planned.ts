import type { Corner } from './types.ts';

/**
 * Where every place of milestone 5 goes, before it is built. Nothing in the
 * game reads this: `packages/shared/src/planned.test.ts` keeps all of it clear
 * of the places there are, of each other and of whatever moves, and once a
 * place is built it has to lie where it is planned here. To move one, change
 * it here and in the table of section 9 of `docs/build-plan.md`, and run that
 * test.
 */
export interface PlannedPlace {
  /** The id it will have in `SEA.places`: it is saved with players' charts for ever. */
  id: string;
  name: string;
  x: number;
  z: number;
  /** Everything of it is within this, the water that is its own among it. */
  radius: number;
  /**
   * Whose rods its fish are priced for, and so when it is built. Never told to
   * players: the sea is open, and no place is for a band of levels.
   */
  levels: readonly [from: number, to: number];
}

export const PLANNED: readonly PlannedPlace[] = [
  // The four late areas.
  {
    id: 'frostspire-reach',
    name: 'Frostspire Reach',
    x: -60,
    z: -960,
    radius: 190,
    levels: [95, 135],
  },
  {
    id: 'stormcrown-isles',
    name: 'Stormcrown Isles',
    x: 1006,
    z: 168,
    radius: 230,
    levels: [135, 180],
  },
  {
    id: 'sunken-choir',
    name: 'The Sunken Choir',
    x: -230,
    z: 790,
    radius: 230,
    levels: [180, 235],
  },
  { id: 'godsdeep', name: 'Soundings', x: -985, z: 130, radius: 120, levels: [235, 300] },
  // The big islands that small ones grew into (task 5.133).
  { id: 'hollowkeel', name: 'Hollowkeel', x: -200, z: 143, radius: 112, levels: [1, 40] },
  { id: 'crookgable', name: 'Crookgable', x: -92, z: 398, radius: 100, levels: [60, 100] },
  // The late small places.
  { id: 'ribwater', name: 'Ribwater', x: 195, z: -800, radius: 40, levels: [90, 140] },
  // What everybody builds together (`docs/research/m5-world.md`), so it lies near home.
  {
    id: 'half-made-island',
    name: 'The Half-Made Island',
    x: -330,
    z: -440,
    radius: 34,
    levels: [1, 300],
  },
  { id: 'loose-floes', name: 'The Loose Floes', x: -340, z: -830, radius: 50, levels: [95, 135] },
  { id: 'lodestone-rock', name: 'Lodestone Rock', x: 820, z: -560, radius: 26, levels: [105, 175] },
  { id: 'copperwood', name: 'Copperwood', x: 820, z: -150, radius: 40, levels: [130, 180] },
  { id: 'toll-rock', name: 'The Toll Rock', x: -760, z: -330, radius: 24, levels: [150, 300] },
  { id: 'plughole', name: 'The Plughole', x: -640, z: 600, radius: 60, levels: [180, 260] },
  { id: 'hush', name: 'Hush', x: -880, z: 470, radius: 20, levels: [200, 280] },
  { id: 'the-upbeat', name: 'The Upbeat', x: 94, z: 703, radius: 36, levels: [15, 60] },
  { id: 'moon-basin', name: 'The Moon Basin', x: 240, z: 930, radius: 22, levels: [225, 300] },
  { id: 'the-toe', name: 'The Toe', x: 960, z: -760, radius: 22, levels: [250, 300] },
  // The new kinds of places, the early ones nearest home.
  { id: 'fort-pretend', name: 'Fort Pretend', x: -70, z: -146, radius: 28, levels: [8, 30] },
  {
    id: 'overnight-wood',
    name: 'The Overnight Wood',
    x: -459,
    z: -58,
    radius: 28,
    levels: [15, 60],
  },
  { id: 'long-way-down', name: 'The Long Way Down', x: 60, z: -376, radius: 34, levels: [20, 45] },
  { id: 'ebb-street', name: 'Ebb Street', x: 330, z: 510, radius: 36, levels: [30, 55] },
  { id: 'candlemouth', name: 'Candlemouth', x: -598, z: -74, radius: 45, levels: [35, 60] },
  { id: 'ninepenny-line', name: 'The Ninepenny Line', x: 60, z: 584, radius: 28, levels: [45, 75] },
  { id: 'lending-rocks', name: 'The Lending Rocks', x: 560, z: 200, radius: 22, levels: [45, 300] },
  { id: 'the-unmoved', name: 'The Unmoved', x: -230, z: -520, radius: 32, levels: [100, 140] },
  { id: 'brushwork-cove', name: 'Brushwork Cove', x: -500, z: 400, radius: 30, levels: [55, 90] },
  {
    id: 'upturned-glass',
    name: 'The Upturned Glass',
    x: 640,
    z: 420,
    radius: 45,
    levels: [70, 100],
  },
  { id: 'overlock', name: 'The Overlock', x: 672, z: -120, radius: 45, levels: [80, 115] },
  // The second batch (`docs/research/m5-more-places.md`), the large ones first.
  {
    id: 'lashings',
    name: 'Lashings',
    x: -712,
    z: 312,
    radius: 115,
    levels: [8, 300],
  },
  {
    id: 'swelter',
    name: 'Swelter',
    x: 500,
    z: -935,
    radius: 130,
    levels: [95, 145],
  },
  {
    id: 'the-dangles',
    name: 'The Dangles',
    x: -840,
    z: -680,
    radius: 110,
    levels: [185, 260],
  },
  {
    id: 'seven-alone',
    name: 'Seven Alone',
    x: 376,
    z: -272,
    radius: 38,
    levels: [12, 30],
  },
  {
    id: 'toadstools',
    name: 'Toadstools',
    x: 392,
    z: 10,
    radius: 30,
    levels: [18, 40],
  },
  {
    id: 'the-lowering',
    name: 'The Lowering',
    x: 72,
    z: -656,
    radius: 36,
    levels: [30, 70],
  },
  {
    id: 'half-pint-yard',
    name: "The Half-Pint's yard",
    x: 496,
    z: -96,
    radius: 24,
    levels: [50, 300],
  },
  {
    id: 'dullstone',
    name: 'Dullstone',
    x: -360,
    z: -615,
    radius: 24,
    levels: [105, 150],
  },
  // The plan of the whole world (`docs/research/m5-world.md`).
  {
    id: 'turnturtle',
    name: 'Turnturtle',
    x: -390,
    z: 320,
    radius: 34,
    levels: [20, 300],
  },
  // Where the four festival places lie, one at a time, each in its season. Each
  // gets an id of its own when it is built: 'little-muffling', 'seconds',
  // 'shut-till-june' and 'whos-there'. Between them a post stands here.
];

/** The eight spots where Doubtful Isle may stand on a day of fog, and how far it reaches (levels 25 to 60). */
export const DOUBTFUL_SPOTS: readonly Corner[] = [
  [-600, 120],
  [520, -240],
  [230, 570],
  [-80, -610],
  [-560, -260],
  [410, 150],
  [-390, 480],
  [240, -350],
];
export const DOUBTFUL_RADIUS = 16;

/** The way that the Lantern Drift goes over the sea at night, and half its width (levels 130 to 230). */
export const DRIFT_WAY: readonly Corner[] = [
  [-1150, -580],
  [-1120, -400],
  [-960, -240],
  [-800, -80],
  [-640, 60],
  [-480, 140],
  [-345, 262],
  [-262, 332],
  [-240, 430],
  [-190, 518],
  [-60, 543],
  [40, 512],
  [130, 526],
  [160, 560],
  [320, 600],
  [480, 590],
  [800, 560],
  [1150, 560],
];
export const DRIFT_HALF = 15;

/**
 * The five places where the whale with the inn in her, the Swallow, comes up
 * for breath, one after another in this order. Between them she is under water.
 */
export const SWALLOW_SPOTS: readonly Corner[] = [
  [-32, -488],
  [656, 64],
  [120, 1120],
  [-1065, 440],
  [-1100, -150],
];
/** How much room she needs there, boats at her sides among it. */
export const SWALLOW_RADIUS = 30;
/** How long she stays up, and how long she is under way to the next, in seconds. */
export const SWALLOW_SECONDS = { up: 180, under: 420 } as const;

/** Eight single things that stand in the open sea, each with one fish in plenty. A mark is a model, not a place. */
export const SEA_MARKS: readonly Corner[] = [
  [-225, -75],
  [-312, -40],
  [176, 248],
  [-260, 490],
  [-560, -390],
  [360, 712],
  [960, -420],
  [-600, 860],
  // Signs (task 5.55): each a while before a late area, on the way there from home.
  [-40, -680],
  [930, -126],
  [378, -774],
  [394, 850],
  [-344, 480],
];
export const SEA_MARK_RADIUS = 6;

/**
 * Ground that is on no chart, for what lies under a place, past the edge of
 * the sea on its +z side and short of `ROOMS_FROM`. Halls and the grotto lie
 * on the other side, at `HALL_AT`.
 */
export const PLANNED_BELOW: readonly Omit<PlannedPlace, 'levels'>[] = [
  { id: 'choir-below', name: 'The drowned city', x: -520, z: 1800, radius: 170 },
  { id: 'godsdeep-below', name: 'The ledges of the Godsdeep', x: 760, z: 1920, radius: 230 },
  { id: 'upright-fleet', name: 'The Upright Fleet', x: -180, z: 2280, radius: 50 },
  { id: 'dangles-above', name: 'The isles of the Dangles', x: -1080, z: 1700, radius: 150 },
  // The five layers of the sea that the Half-Pint goes down through.
  { id: 'half-pint-green', name: 'The Green', x: 1240, z: 1560, radius: 150 },
  { id: 'half-pint-corks', name: 'The Corks', x: 860, z: 1320, radius: 130 },
  { id: 'half-pint-snow', name: 'The Snow', x: -1080, z: 2160, radius: 170 },
  { id: 'half-pint-lamps', name: 'The Lamps', x: 1340, z: 2020, radius: 170 },
  { id: 'half-pint-road', name: 'The Road', x: 300, z: 2400, radius: 170 },
  // The island of gold, for whoever has all of its map.
  { id: 'enough', name: 'Enough', x: 700, z: 2400, radius: 70 },
  // The summer beach out of season, where the wrong turn of the Half-Pint comes up.
  { id: 'shut-till-june-shut', name: 'Shut Till June', x: -560, z: 2220, radius: 60 },
];

/** From this z on lie the rooms of insides, each a floor of its own (`insides/index.ts`): nothing else goes there. */
export const ROOMS_FROM = 3000;
