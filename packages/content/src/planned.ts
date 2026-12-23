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
  /** The levels it is meant for. */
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
  // The late small places.
  { id: 'ribwater', name: 'Ribwater', x: 195, z: -800, radius: 40, levels: [90, 140] },
  {
    id: 'half-made-island',
    name: 'The Half-Made Island',
    x: -520,
    z: -700,
    radius: 28,
    levels: [90, 150],
  },
  { id: 'loose-floes', name: 'The Loose Floes', x: -340, z: -830, radius: 50, levels: [95, 135] },
  { id: 'lodestone-rock', name: 'Lodestone Rock', x: 820, z: -560, radius: 22, levels: [105, 175] },
  { id: 'copperwood', name: 'Copperwood', x: 820, z: -150, radius: 40, levels: [130, 180] },
  { id: 'toll-rock', name: 'The Toll Rock', x: -760, z: -330, radius: 24, levels: [150, 300] },
  { id: 'plughole', name: 'The Plughole', x: -640, z: 600, radius: 60, levels: [180, 260] },
  { id: 'hush', name: 'Hush', x: -880, z: 470, radius: 20, levels: [200, 280] },
  { id: 'moon-basin', name: 'The Moon Basin', x: 240, z: 930, radius: 22, levels: [225, 300] },
  { id: 'the-toe', name: 'The Toe', x: 960, z: -760, radius: 22, levels: [250, 300] },
  // The new kinds of places, the early ones nearest home.
  { id: 'fort-pretend', name: 'Fort Pretend', x: -70, z: -146, radius: 28, levels: [8, 30] },
  {
    id: 'everybodys-evening',
    name: "Everybody's Evening",
    x: -5,
    z: 301,
    radius: 22,
    levels: [1, 300],
  },
  {
    id: 'overnight-wood',
    name: 'The Overnight Wood',
    x: -459,
    z: -58,
    radius: 28,
    levels: [15, 60],
  },
  { id: 'long-way-down', name: 'The Long Way Down', x: 110, z: -420, radius: 45, levels: [20, 45] },
  { id: 'ebb-street', name: 'Ebb Street', x: 330, z: 440, radius: 36, levels: [30, 55] },
  { id: 'candlemouth', name: 'Candlemouth', x: -598, z: -74, radius: 45, levels: [35, 60] },
  { id: 'tallow-line', name: 'The Tallow Line', x: 60, z: 584, radius: 28, levels: [45, 75] },
  { id: 'lending-rocks', name: 'The Lending Rocks', x: 560, z: 200, radius: 22, levels: [45, 90] },
  { id: 'the-unmoved', name: 'The Unmoved', x: -230, z: -520, radius: 32, levels: [50, 85] },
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
  [-320, 200],
  [-160, 320],
  [0, 480],
  [160, 520],
  [320, 560],
  [480, 560],
  [800, 560],
  [1150, 560],
];
export const DRIFT_HALF = 15;

/**
 * Ground that is on no chart, for what lies under a place, past the edge of
 * the sea on its +z side and short of `ROOMS_FROM`. Halls and the grotto lie
 * on the other side, at `HALL_AT`.
 */
export const PLANNED_BELOW: readonly Omit<PlannedPlace, 'levels'>[] = [
  { id: 'choir-below', name: 'The drowned city', x: -520, z: 1800, radius: 170 },
  { id: 'godsdeep-below', name: 'The ledges of the Godsdeep', x: 760, z: 1920, radius: 230 },
  { id: 'upright-fleet', name: 'The Upright Fleet', x: -180, z: 2280, radius: 50 },
];

/** From this z on lie the rooms of insides, each a floor of its own (`insides/index.ts`): nothing else goes there. */
export const ROOMS_FROM = 3000;
