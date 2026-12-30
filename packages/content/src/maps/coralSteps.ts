/**
 * Coral Steps: what stands on it, and how it is walked about (task 2.10). A
 * stair made for a sleeping god lies fallen against the sea, four steps high,
 * and people live in its risers. The outlines of its steps, pools and lagoon
 * are in `coralSteps.json`, which Blender also reads (tools/models/coral_steps.py).
 *
 * Everything is written round the island's own middle. It climbs towards -z,
 * so that coming ashore on the +z side a player sees all of it at once:
 *
 * - the beach and its dock, a god's buckle to walk through, and the lagoon;
 * - the first step: the village, a footprint full of rain, and to the east
 *   the broken edge over the drop-off;
 * - the second and third: homes and gardens, more pools;
 * - the top: a spring in a tipped jug, the keeper's shrine and a stone pillow.
 *
 * One stream runs down the middle, pool to pool, with a fall at each riser.
 * A little bridge crosses it on each step, and the stairs lie to either side,
 * so the way up winds back and forth past everything.
 */

import type { Corner, Placement } from '../types.ts';
import shape from './coralSteps.json' with { type: 'json' };
import { CORAL_TOWN_BLOCKING, CORAL_TOWN_THINGS } from './coralTownThings.ts';
import { edgeWalls, type Opening, postWall, sideWalls } from './edges.ts';
import footprintsData from './footprints.json' with { type: 'json' };
import { innThings } from './innThings.ts';
import { postThings } from './postThings.ts';
import { DECK, insideOutline, placements, type Row, SAND, scatter } from './rows.ts';

/** The tops of the four steps, in metres above the sea. */
export const STEPS = { step1: 2.2, step2: 4.8, step3: 7.4, summit: 10 } as const;
const { step1: ONE, step2: TWO, step3: THREE, summit: TOP } = STEPS;
type StepName = keyof typeof STEPS;
/** The lagoon's floor. */
const FLOOR = -1.05;

type Outline = readonly Corner[];
const land = shape.land as unknown as Record<'sand' | 'cove' | StepName, Outline>;
const pools = Object.values(shape.pools) as unknown as {
  level: StepName;
  outline: Outline;
}[];

/** Each flight of stairs: the middle of its top edge, and the step it rises from. */
const FLIGHTS = [
  { model: 'stair-flight-low', x: -19, z: 12.95, y: SAND, run: 3.24 },
  { model: 'stair-flight', x: 20, z: 0.95, y: ONE, run: 4.68 },
  { model: 'stair-flight', x: -10, z: -9.75, y: TWO, run: 4.68 },
  { model: 'stair-flight', x: 15, z: -19.4, y: THREE, run: 4.68 },
  { model: 'stair-flight', x: -14, z: -19.6, y: THREE, run: 4.68 },
] as const;
const FLIGHT_WIDTH = 2.4;
/** A flight with its stone sides, and how far past its last step their posts stand. */
const FLIGHT_OUTSIDE = 3.2;
const FLIGHT_POSTS = 0.44;
/** Each bridge over the stream, along x. */
const BRIDGES = [
  { x: 7, z: 6.55, y: ONE },
  { x: 6.5, z: -4.95, y: TWO },
  { x: 6, z: -15.35, y: THREE },
] as const;

const stairOpenings: Opening[] = FLIGHTS.map(({ x, z }) => ({
  x,
  z,
  width: FLIGHT_WIDTH,
  depth: 1.6,
}));
const bridgeOpenings: Opening[] = BRIDGES.map(({ x, z }) => ({ x, z, width: 3.6, depth: 1.36 }));

/** The god's buckle, at the foot of the first stairs. */
const BUCKLE = { x: -19.4, z: 20.2 };

const walls: Outline[] = [
  ...(Object.keys(STEPS) as StepName[]).flatMap((name) => edgeWalls(land[name], stairOpenings)),
  ...pools.flatMap(({ outline }) => edgeWalls(outline, bridgeOpenings)),
  ...FLIGHTS.flatMap(({ x, z, run }) =>
    sideWalls({ x, z: z + run / 2, width: FLIGHT_WIDTH, depth: run + 0.4 }, 'z'),
  ),
  // The stone sides from outside, so that nobody standing by them is lifted onto them.
  ...FLIGHTS.flatMap(({ x, z, run }) => {
    const depth = run + FLIGHT_POSTS;
    return [
      ...sideWalls({ x, z: z + depth / 2, width: FLIGHT_OUTSIDE, depth }, 'z'),
      ...[-1, 1].map((side): Corner[] => [
        [x + (side * FLIGHT_WIDTH) / 2, z + depth],
        [x + (side * FLIGHT_OUTSIDE) / 2, z + depth],
      ]),
    ];
  }),
  ...bridgeOpenings.flatMap((bridge) => sideWalls(bridge, 'x')),
  postWall(BUCKLE.x - 1.85, BUCKLE.z, 0.35),
  postWall(BUCKLE.x + 1.85, BUCKLE.z, 0.35),
  // Round the foot of the stair the sea floor drops away at once: nobody wades there.
  [
    [-42.6, 5.6],
    [-53, 4],
  ],
  [
    [33, 20.4],
    [36, 28],
  ],
];

/** Water falling from one level to the next, for the page to draw. */
export interface Fall {
  x: number;
  /** The edge it leaves, and how far out it lands. */
  z: number;
  out: number;
  from: number;
  to: number;
  width: number;
  /** Which way it falls, in degrees; else towards +z. */
  turn?: number;
  /** Water from the snow: grey and white, not green. */
  cold?: boolean;
}

/** The pools of each step are a water of their own, with one fish that is in no other. */
const POOL_WATERS: Readonly<Record<StepName, string>> = {
  step1: 'pools',
  step2: 'second-step',
  step3: 'third-step',
  summit: 'top-step',
};
/** What they shine with after dark: from the green of the shore up to the gold of the top. */
const POOL_LIGHT: Readonly<Record<StepName, number>> = {
  step1: 0x2fd8b4,
  step2: 0x38b8f0,
  step3: 0x9a7cf4,
  summit: 0xffc86a,
};
/** How far over its step a pool's water lies. */
export const POOL_WATER = 0.12;

const FALLS: readonly Fall[] = [
  // Out of the jug, then step by step down to the lagoon.
  { x: 6, z: -24.3, out: 0.5, from: TOP + 1.3, to: TOP + POOL_WATER, width: 1.2 },
  { x: 6, z: -19.05, out: 0.55, from: TOP + 0.3, to: THREE + POOL_WATER, width: 1.7 },
  { x: 6.6, z: -8.9, out: 0.55, from: THREE + 0.3, to: TWO + POOL_WATER, width: 1.7 },
  { x: 7, z: 2.45, out: 0.55, from: TWO + 0.3, to: ONE + POOL_WATER, width: 1.9 },
  { x: 4.6, z: 13.75, out: 0.55, from: ONE + 0.3, to: 0, width: 1.7 },
  { x: 8.6, z: 13.65, out: 0.55, from: ONE + 0.3, to: 0, width: 2.3 },
];

const WALKWAYS: readonly Row[] = [
  ['dock-straight', -28, 0, 33.2],
  ['dock-straight', -28, 0, 36.2],
  ['dock-end', -28, 0, 39.5],
  ...FLIGHTS.map(({ model, x, y, z }): Row => [model, x, y, z]),
  ...BRIDGES.map(({ x, y, z }): Row => ['pool-bridge', x, y, z]),
];

const LAMPS: readonly Row[] = [
  // The village first: only the lamps nearest a player shine on the ground.
  ['lamp-string', -11, ONE, 11.2],
  ['lamp-string', -4.6, ONE, 11.6, -6],
  ['dream-shrine', -9, TOP, -24.6, 0],
  ['lantern-post', -29.1, DECK, 35.4],
  ['lantern-post', -26.8, DECK, 40.6],
  ['stone-lantern', -23.4, SAND, 23.6, 0, 1],
  ['stone-lantern', -16.2, SAND, 16.6, 0, 0],
  ['stone-lantern', -36, SAND, 27, 0, 0],
  ['stone-lantern', -40.6, SAND, 17.4, 0, 1],
  ['stone-lantern', -21.8, ONE, 11.6, 0, 0],
  ['stone-lantern', -35.2, ONE, 9.6, 0, 1],
  ['stone-lantern', 1.6, ONE, 5.6, 0, 0],
  ['stone-lantern', 12, ONE, 5.4, 0, 1],
  ['stone-lantern', 17.6, ONE, 6.6, 0, 0],
  ['stone-lantern', 27.8, ONE, 11, 0, 0],
  ['stone-lantern', 40.6, ONE, 15.2, 0, 1],
  ['stone-lantern', 17.8, TWO, -0.8, 0, 1],
  ['stone-lantern', 2.4, TWO, -6.4, 0, 0],
  ['stone-lantern', -7.4, TWO, -4.4, 0, 1],
  ['stone-lantern', -25.6, TWO, -3.6, 0, 0],
  ['stone-lantern', 30, TWO, -2.6, 0, 0],
  ['stone-lantern', -12.4, THREE, -11.2, 0, 0],
  ['stone-lantern', 2.6, THREE, -16.8, 0, 1],
  ['stone-lantern', 12.6, THREE, -14.4, 0, 0],
  ['stone-lantern', -20.4, THREE, -15, 0, 1],
  ['stone-lantern', -12.2, TOP, -20.8, 0, 1],
  ['stone-lantern', 12.8, TOP, -20.8, 0, 0],
  ['stone-lantern', -5.4, TOP, -22, 0, 0],
];

/** Fronts of homes and what hangs on the risers, their backs to the stone. */
const RISERS: readonly Row[] = [
  // Above the village.
  ['stair-home', -32.6, ONE, 1.8, 0, 0],
  ['stair-window', -29.4, ONE, 1.85, 0, 0],
  ['step-relief', -24, ONE, 1.95, 0, 2],
  ['vines', -20.4, ONE, 1.95, 0, 0],
  ['stair-home', -17, ONE, 1.9, 0, 1],
  ['stair-home', -12.6, ONE, 1.8, 0, 2],
  ['stair-window', -9.6, ONE, 1.7, 0, 1],
  ['vines', -7.4, ONE, 1.65, 0, 2],
  ['stair-home', -3, ONE, 2.5, 0, 3],
  ['coral-bank', 1.2, ONE, 2.4, 0, 1],
  ['travertine', 4.9, ONE, 2.4, 0, 1],
  ['travertine', 9.3, ONE, 2.35, 0, 2],
  ['step-relief', 13.4, ONE, 2.35, 0, 1],
  ['vines', 17, ONE, 1.05, 0, 1],
  ['stair-home', 24.6, ONE, 1.15, 0, 1],
  ['stair-home', 28.6, ONE, 1.2, 0, 0],
  ['coral-bank', 31.8, ONE, 0, 42, 0],
  // Above the second step.
  ['vines', -26.4, TWO, -9.85, 0, 1],
  ['stair-home', -22.8, TWO, -9.75, 0, 3],
  ['stair-window', -19.6, TWO, -9.7, 0, 2],
  ['stair-home', -16.2, TWO, -9.65, 0, 0],
  ['stair-window', -6.4, TWO, -9.85, 0, 0],
  ['vines', -3.4, TWO, -9.95, 0, 0],
  ['coral-bank', 1.4, TWO, -8.95, 0, 2],
  ['travertine', 4.4, TWO, -8.95, 0, 2],
  ['travertine', 8.8, TWO, -8.95, 0, 1],
  ['stair-home', 13, TWO, -8.95, 0, 2],
  ['vines', 16.6, TWO, -9.3, 8, 2],
  ['stair-home', 20.6, TWO, -9.8, 4, 1],
  ['coral-bank', 25, TWO, -10.1, 4, 0],
  // Below the top.
  ['vines', -17.8, THREE, -19.7, 0, 2],
  ['stair-home', -9.6, THREE, -19.4, 0, 1],
  ['step-relief', -4.4, THREE, -19.3, 0, 0],
  ['coral-bank', 0.4, THREE, -19.2, 0, 0],
  ['travertine', 3.9, THREE, -19.15, 0, 1],
  ['travertine', 8.1, THREE, -19.15, 0, 2],
  ['vines', 11.4, THREE, -19.1, 0, 1],
  ['stair-window', 18.6, THREE, -19.75, 5, 1],
];

const BEACH: readonly Row[] = [
  ...postThings('coral-steps'),
  ...innThings('coral-steps'),
  ['landing-bell', -25, SAND, 28.6, -10],
  ['god-buckle', BUCKLE.x, SAND, BUCKLE.z],
  ['signpost', -21.8, SAND, 25.6, 30],
  ['palm', -45.6, SAND, 23.6, 20, 0],
  ['palm', -47, SAND, 14.4, 200, 1],
  ['palm', -41, SAND, 27.6, 80, 2],
  ['palm', -32.4, SAND, 15.6, -40, 0],
  ['palm', -30.4, SAND, 16.8, 130, 2],
  ['palm', -9.6, SAND, 16.4, 20, 1],
  ['parasol-table', -37, SAND, 22.4, 20, 0],
  ['parasol-table', -32.4, SAND, 26, -15, 1],
  ['net-rack', -43.4, SAND, 19.6, 70],
  ['fish-crate', -30.8, SAND, 30.2, 15],
  ['fish-crate', -31.9, SAND, 30, -10],
  ['barrel', -24.6, SAND, 25.8],
  ['crab-trap', -23.2, SAND, 27, 30],
  ['rope-coil', -30.4, SAND, 28.6],
  ['driftwood', -44.6, SAND, 27.4, 40],
  ['driftwood', -39, SAND, 30.4, 10, 1],
  ['nursery-rack', -14.2, SAND, 15.4, 8, 0],
  ['nursery-rack', -6, SAND, 15.2, -4, 1],
  ['nursery-rack', -12.2, SAND, 17.4, 30, 1],
  ['bucket', -10.4, SAND, 15.6, 40],
  ['amphora', -16.4, SAND, 14.2, 0, 1],
  ['bougainvillea', -23.2, SAND, 14.4, 0, 0],
  ['bougainvillea', -36.4, SAND, 14.8, 60, 2],
  ['coral-bank', -26.4, SAND, 13.45, 0, 0],
  ['vines', -34.6, SAND - 0.9, 13.2, 0, 1],
  ['god-baluster', -43.6, SAND, 11.6, 62, 1],
  ['bench', -27.4, SAND, 21.8, 20],
  ['gull', -45.4, SAND, 20.2, 120],
  ['gull', -34.6, SAND, 30.8, 30],
  ['gull', -20.6, SAND, 26.8, -60],
  // The cove, behind the falls.
  ['god-marble', 26.4, SAND, 20.9, 25],
  ['palm', 16.4, SAND, 15.4, -60, 0],
  ['palm', 22.2, SAND, 17.6, 60, 2],
  ['driftwood', 18.6, SAND, 16.6, -30, 1],
  ['amphora', 29.8, SAND, 22.8, 30, 2],
  ['bougainvillea', 14.8, SAND, 13.9, 0, 1],
  ['sea-scatter', 20.4, SAND, 17.8, 30, 2],
  // The way into the Scullery that nobody shows anybody (`insides/coralInsides.ts`).
  ['quiet-fall', 18.2, SAND, 13.2, 0],
];

const STEP_ONE: readonly Row[] = [
  // The way down to the Borrowed Light, in the riser (`insides/caveInsides.ts`).
  ['light-door', -34.7, ONE, 1.9, 0],
  // Stalls on the green side of the village, under the lamps.
  ['step-stall', -13.4, ONE, 6.2, 0, 0],
  ['step-stall', -8.6, ONE, 6.2, 0, 1],
  ['step-stall', -3.4, ONE, 6.4, -12, 2],
  ['fish-crate', -15.5, ONE, 6.4, 20],
  // The workbench, past Corin's stall.
  ['workbench', -3.6, ONE, 8.4, 0],
  ['barrel', -11, ONE, 5.6],
  ['crate', -6.2, ONE, 5.6, 15, 1],
  ['amphora', -1.2, ONE, 5.6, 0, 1],
  ['amphora', -14.8, ONE, 3, 0, 0],
  ['amphora', -5.4, ONE, 3.6, 40, 1],
  ['bougainvillea', -10.7, ONE, 2.6, 0, 0],
  ['bougainvillea', -19.4, ONE, 3, 0, 1],
  ['bougainvillea', -30.6, ONE, 2.9, 0, 2],
  ['bench', -18, ONE, 6.6, 90],
  ['rope-lift', -3.6, ONE, 12.7],
  ['parasol-table', -8.2, ONE, 11.4, 30, 0],
  ['blossom-tree', -34.6, ONE, 6.4, 0, 1],
  ['petals', -34, ONE, 7.8, 0, 0],
  ['petals', -33, ONE, 6, 70, 1],
  ['washing-line', -38.2, ONE, 5.4, 60],
  ['blossom-tree', -28.4, ONE, 10.6, 90, 2],
  ['petals', -27.4, ONE, 11.4, 0, 2],
  ['bench', -30.4, ONE, 11, 160],
  ['coral-crust', -26.6, ONE, 5.4, 20, 0],
  ['coral-crust', -22, ONE, 9.4, 80, 2],
  ['anemone', -22.4, ONE, 6.4, 0, 1],
  // The house of the cup maker, whose door opens.
  ['cup-sign', -16.15, ONE, 2.35, 0],
  ['cup-crate', -18.3, ONE, 3.4, 12, 1],
  // Across the stream.
  ['coral-crust', 14.4, ONE, 9.4, 10, 1],
  ['anemone', 14.2, ONE, 11.4, 0, 0],
  ['reef-staghorn', 13.8, ONE, 12.4, 0, 1, 0.7],
  ['blossom-tree', 24.4, ONE, 6, 30, 0],
  ['petals', 25, ONE, 7.2, 0, 1],
  ['petals', 23.4, ONE, 7, 140, 0],
  ['bougainvillea', 26.6, ONE, 2.4, 0, 2],
  ['amphora', 22.9, ONE, 2.5, 0, 1],
  ['bench', 30.6, ONE, 8.4, 20],
  ['parasol-table', 21.6, ONE, 11, 0, 1],
  ['coral-crust', 28.4, ONE, 14, 40, 2],
  ['coral-crust', 39.6, ONE, 12, 0, 0],
  ['coral-crust', 33, ONE, 18.6, 90, 3],
  ['reef-brain', 40.2, ONE, 13.6, 0, 1, 0.55],
  ['reef-fan', 38.4, ONE, 18.4, 20, 2, 0.9],
  ['reef-tubes', 28.8, ONE, 16, 0, 0, 0.8],
  ['anemone', 29.4, ONE, 12.4, 0, 2],
  ['god-baluster', 42.8, ONE, 6.6, 12, 0],
  ['god-baluster', 36.6, ONE, -3.4, 72, 1],
  ['palm', 41.6, ONE, -1.4, 0, 0],
  ['palm', 39.4, ONE, -9.4, 120, 2],
  ['god-baluster', 40.2, ONE, -14.6, 20, 0],
  ['bush', 38.6, ONE, -12.4, 0, 2],
  ['blossom-tree', 31, ONE, -27.4, 0, 1],
  ['petals', 30.2, ONE, -28.2, 0, 0],
  ['bench', 14, ONE, -35.4, 180],
  ['palm', 6, ONE, -36.4, 60, 1],
  ['bush', -8, ONE, -35.4, 0, 1],
  ['blossom-tree', -24, ONE, -30.2, 40, 0],
  ['petals', -23, ONE, -30.4, 0, 2],
  ['god-baluster', -36, ONE, -17.6, 40, 0],
  ['palm', -39.6, ONE, -9.4, 0, 2],
  ['palm', -41.4, ONE, -2.6, 100, 0],
];

const STEP_TWO: readonly Row[] = [
  ['rowboat', -20.6, TWO, -1.2, 70],
  // The painter's door, whose step he has used for trying out colours.
  ['paint-drips', -17, TWO + 0.02, -7.6, 0],
  ['canvas-stack', -15.2, TWO, -8.7, 0],
  ['log-pile', -20.4, TWO, -7.2, 90],
  ['amphora', -21, TWO, -8.6, 0, 0],
  ['bougainvillea', -14.2, TWO, -8.7, 0, 2],
  ['blossom-tree', -23.8, TWO, -5.8, 20, 1],
  ['petals', -22.8, TWO, -5, 0, 1],
  ['bench', -27, TWO, -1.4, 200],
  ['coral-crust', -33.4, TWO, -4.4, 0, 1],
  ['coral-crust', -27.4, TWO, -8, 60, 3],
  ['anemone', -28, TWO, -4, 0, 0],
  ['parasol-table', -13.8, TWO, -1.2, 10, 1],
  ['easel', -4.6, TWO, -0.2, 160],
  // Where the stream loses some of itself, and all the cups.
  ['swallow-stone', 14.3, TWO, -2.95, 0],
  ['bougainvillea', -1.6, TWO, -8.5, 0, 0],
  ['reeds-lily', 11.4, TWO + POOL_WATER, -0.6, 0, 0],
  ['reeds-lily', 3, TWO + POOL_WATER, -1.8, 90, 1],
  ['coral-crust', -1, TWO, -2.6, 0, 0],
  ['blossom-tree', 22.4, TWO, -6, 10, 2],
  ['blossom-tree', 17.6, TWO, -5.8, 120, 1],
  ['petals', 20.4, TWO + 0.12, -5.6, 0, 0],
  ['petals', 18.8, TWO + 0.12, -6.8, 50, 2],
  ['nursery-rack', 27.4, TWO, -5.6, 80, 0],
  ['amphora', 18.2, TWO, -8.6, 0, 1],
  ['bougainvillea', 15.4, TWO, -8.2, 0, 1],
  ['bench', 28.4, TWO, -1, 170],
  ['palm', 33, TWO, -5.8, 0, 1],
  ['bush', 33.6, TWO, -10.4, 0, 1],
  ['palm', 33.6, TWO, -16, 200, 0],
  ['god-baluster', 27, TWO, -25.4, 130, 1],
  ['blossom-tree', -33.4, TWO, -12.8, 0, 0],
  ['bush', -31.4, TWO, -16.2, 0, 2],
  ['palm', -25, TWO, -24.8, 0, 1],
  ['bush', 12, TWO, -32, 0, 0],
];

const STEP_THREE: readonly Row[] = [
  ['wish-ribbons', -4.6, THREE, -12, 0],
  ['wish-ribbons', -1.6, THREE, -12.2, -6],
  ['bench', -3.2, THREE, -14.6, 0],
  ['blossom-tree', -17.2, THREE, -13.8, 0, 1],
  ['blossom-tree', -16.8, THREE, -17, 80, 0],
  ['petals', -16, THREE + 0.12, -15, 0, 0],
  ['petals', -18, THREE + 0.12, -16.2, 90, 1],
  ['reeds-lily', -24.8, THREE + POOL_WATER, -17.4, 0, 1],
  ['coral-crust', -22, THREE, -14.4, 0, 2],
  ['amphora', -7.2, THREE, -18.4, 0, 1],
  ['amphora', -12, THREE, -18.4, 0, 0],
  ['reeds-lily', 10.2, THREE + POOL_WATER, -11.4, 0, 0],
  ['coral-crust', 14.2, THREE, -11.6, 0, 1],
  ['bougainvillea', 12, THREE, -18.4, 0, 0],
  ['bougainvillea', 19.6, THREE, -18.8, 0, 2],
  ['parasol-table', 19.4, THREE, -13.6, 0, 0],
  ['blossom-tree', 24.8, THREE, -14, 0, 2],
  ['petals', 24, THREE + 0.12, -15, 0, 1],
  ['god-baluster', 25.6, THREE, -19, 0, 0],
  ['bush', 26, THREE, -17, 0, 0],
  ['palm', -20.4, THREE, -22, 0, 2],
  ['bush', 4, THREE, -30, 0, 1],
  ['bush', 18, THREE, -27.2, 0, 2],
];

const SUMMIT: readonly Row[] = [
  ['god-jug', 6, TOP, -25],
  // Cups for anybody to float.
  ['cup-rack', -0.9, TOP, -22.6, 62],
  ['reeds-lily', 8.6, TOP + POOL_WATER, -22.4, 0, 1],
  ['god-pillow', 17, TOP, -23.8, 6],
  ['wish-ribbons', -3, TOP, -26.6, 0],
  ['blossom-tree', -15.6, TOP, -23, 0, 1],
  ['blossom-tree', -2.4, TOP, -24.6, 100, 0],
  ['blossom-tree', 12.6, TOP, -26, 30, 2],
  ['petals', -14.4, TOP + 0.12, -23.6, 0, 0],
  ['petals', -12.8, TOP + 0.12, -22.4, 40, 2],
  ['petals', -3.8, TOP + 0.12, -23.6, 0, 1],
  ['petals', 14, TOP + 0.12, -22.2, 80, 0],
  ['bougainvillea', -17.6, TOP, -21.2, 0, 1],
  ['bougainvillea', 20.4, TOP, -21.6, 0, 0],
  ['bench', -4.4, TOP, -20.6, 0],
];

/** Corals on the lagoon's floor, in clumps with bare sand between. */
const REEF: readonly Row[] = [
  ['reef-table', -4, FLOOR, 22, 0, 0, 0.7],
  ['reef-brain', -5.8, FLOOR, 23.4, 0, 0, 0.8],
  ['reef-staghorn', -2.4, FLOOR, 23.6, 0, 0, 0.8],
  ['reef-tubes', -5.4, FLOOR, 21, 0, 0, 0.6],
  ['reef-fan', -3.2, FLOOR, 24.8, 20, 0, 0.7],
  ['reef-table', 6, FLOOR, 27.4, 60, 2, 0.75],
  ['reef-staghorn', 4.2, FLOOR, 28.6, 0, 1, 0.8],
  ['reef-pillars', 7.8, FLOOR, 28.8, 0, 0, 0.55],
  ['reef-brain', 5.6, FLOOR, 29.8, 0, 2, 1],
  ['giant-clam', 8.4, FLOOR, 26, -20, 0, 1],
  ['reef-fan', 3.4, FLOOR, 26.8, -10, 2, 0.7],
  ['reef-table', 15.8, FLOOR, 25, 10, 1, 0.75],
  ['reef-brain', 17.6, FLOOR, 26.6, 0, 1, 0.75],
  ['reef-tubes', 14.4, FLOOR, 26.4, 0, 1, 0.6],
  ['reef-pillars', 17, FLOOR, 23.8, 0, 1, 0.5],
  ['reef-staghorn', 19, FLOOR, 25, 0, 2, 0.8],
  ['reef-table', -9.6, FLOOR, 30.8, 0, 1, 0.75],
  ['reef-staghorn', -11.4, FLOOR, 32, 0, 2, 0.8],
  ['reef-brain', -8.2, FLOOR, 32.4, 0, 0, 0.9],
  ['giant-clam', -11.6, FLOOR, 29.6, 30, 1, 1],
  ['reef-fan', -7.6, FLOOR, 30, 30, 1, 0.7],
  ['reef-table', 11.6, FLOOR, 35, 0, 0, 0.75],
  ['reef-brain', 13.4, FLOOR, 36, 0, 1, 0.7],
  ['reef-pillars', 9.8, FLOOR, 36.2, 0, 0, 0.55],
  ['reef-staghorn', 12.4, FLOOR, 33.4, 0, 0, 0.8],
  ['reef-table', 25.4, FLOOR, 30.4, 0, 2, 0.75],
  ['reef-fan', 27, FLOOR, 31.4, 10, 0, 0.7],
  ['reef-brain', 24, FLOOR, 31.8, 0, 2, 1],
  ['anemone', 0.4, FLOOR, 25.4, 0, 0, 1.2],
  ['anemone', 10.6, FLOOR, 29.8, 0, 2, 1.2],
  ['anemone', -14, FLOOR, 31, 0, 1, 1.2],
];

/** Blocks and corals that break the water, which boats go round. */
const AFLOAT: readonly Row[] = [
  ['reef-marker', 44, 0, 30],
  ['reef-marker', 57, 0, 13],
  ['buoy', -20, 0, 44],
  ['buoy', -6, 0, 50],
];

const spotsOf = (rows: readonly Row[]): Placement[] => placements(rows);

/** Ways that are kept clear of small things, as boxes. */
const lane = (ax: number, az: number, bx: number, bz: number): Outline => [
  [ax, az],
  [bx, az],
  [bx, bz],
  [ax, bz],
];
const LANES: readonly Outline[] = [
  lane(-31, 26, -18, 34),
  lane(-22, 12, -16.4, 28),
  lane(-20.5, 7, 22, 9.4),
  lane(4.6, 5.4, 9.6, 8),
  lane(17.6, 0, 22.4, 9.4),
  lane(-12, -6, 22, -3.6),
  lane(-12, -9.8, -8, 0),
  lane(-16, -16, 17, -14),
  lane(-12, -14, -8, -9),
  lane(12.6, -20, 17.4, -12),
  lane(-16.4, -22, -11.6, -12),
];

/** Small things found about a step, clear of its pools, its ways and the step above. */
function strewn(
  name: StepName | 'sand' | 'cove',
  above: readonly StepName[],
  y: number,
  count: number,
  seed: number,
  models: readonly (readonly [string, number])[],
  standing: readonly Placement[],
): Placement[] {
  return scatter(
    {
      models,
      area: land[name],
      avoid: [...above.map((step) => land[step]), ...pools.map(({ outline }) => outline), ...LANES],
      y,
      count,
      gap: 0.35,
      sizes: [0.75, 1.15],
      seed,
    },
    standing,
    footprintsData as unknown as Parameters<typeof scatter>[2],
  );
}

const placed = [
  ...spotsOf(WALKWAYS),
  ...spotsOf(LAMPS),
  ...spotsOf(RISERS),
  ...spotsOf([...BEACH, ...STEP_ONE, ...STEP_TWO, ...STEP_THREE, ...SUMMIT]),
];
const SMALL = [
  ['succulents', 3],
  ['coral-crust', 4],
  ['sea-scatter', 4],
  ['flowers', 3],
] as const;
const GARDEN = [
  ['flowers', 3],
  ['succulents', 3],
  ['bougainvillea', 3],
  ['bush', 3],
] as const;

const STREWN: readonly Placement[] = [
  ...strewn(
    'sand',
    ['step1'],
    SAND,
    22,
    11,
    [
      ['sea-scatter', 4],
      ['shells', 2],
      ['coral-crust', 4],
    ],
    placed,
  ),
  ...strewn('cove', ['step1'], SAND, 6, 12, [['sea-scatter', 4]], placed),
  ...strewn('step1', ['step2'], ONE, 46, 13, SMALL, placed),
  ...strewn('step2', ['step3'], TWO, 36, 14, SMALL, placed),
  ...strewn('step3', ['summit'], THREE, 26, 15, GARDEN, placed),
  ...strewn('summit', [], TOP, 16, 16, GARDEN, placed),
];

/** Coral Steps, round its own middle. `islets.ts` moves it to its place in the sea. */
export const CORAL_STEPS = {
  id: 'coral-steps' as const,
  shore: [
    ['isle-coral-steps-shore', 0, 0, 0],
    ['isle-coral-steps-pools', 0, ONE, 0],
    ['isle-coral-steps-slabs', 0, ONE, 0],
  ] as readonly Row[],
  cliffs: [['isle-coral-steps-stair', 0, 0, 0]] as readonly Row[],
  lawn: [['isle-coral-steps-green', 0, ONE, 0]] as readonly Row[],
  walkways: spotsOf(WALKWAYS),
  lamps: spotsOf(LAMPS),
  things: [
    ...spotsOf([...RISERS, ...BEACH, ...STEP_ONE, ...STEP_TWO, ...STEP_THREE, ...SUMMIT]),
    ...spotsOf(REEF),
    ...STREWN,
    ...spotsOf(CORAL_TOWN_THINGS),
  ],
  afloat: spotsOf(AFLOAT),
  land,
  walls,
  /** The lagoon first: the drop-off is all the water round it, and round the island. */
  waters: [
    { habitat: 'lagoon', outline: shape.lagoon as unknown as Outline },
    ...(shape.waters as unknown as readonly { habitat: string; outline: Outline }[]),
  ],
  /** The steps as raised ground, the highest first. */
  terraces: (['summit', 'step3', 'step2', 'step1'] as const).map((name) => ({
    y: STEPS[name],
    outline: land[name],
  })),
  /** The surface of each pool, and the water falling between them. */
  pools: [
    ...Object.entries(
      shape.pools as unknown as Record<string, { level: StepName; outline: Outline }>,
    ).map(([name, { level, outline }]) => ({
      outline,
      y: STEPS[level] + POOL_WATER,
      warm: name === 'ember',
      habitat: POOL_WATERS[level],
      dusk: POOL_LIGHT[level],
    })),
  ],
  falls: FALLS,
  flights: FLIGHTS,
};

/** Which of the steps a spot is on, the highest first, for tests. */
export const stepAt = (x: number, z: number): StepName | undefined =>
  (['summit', 'step3', 'step2', 'step1'] as const).find((name) => insideOutline(land[name], x, z));

/** Models only Coral Steps has that stand in a player's way. */
export const CORAL_STEPS_BLOCKING: Readonly<Record<string, number>> = {
  'blossom-tree': 0.35,
  palm: 0.5,
  bougainvillea: 0.6,
  'step-stall': 0.95,
  'light-door': 1,
  'nursery-rack': 0.95,
  'parasol-table': 0.4,
  'rope-lift': 0.5,
  easel: 0.8,
  amphora: 0.8,
  'stone-lantern': 0.8,
  'god-baluster': 0.8,
  'god-marble': 0.8,
  'god-jug': 0.85,
  'god-pillow': 0.95,
  'dream-shrine': 0.9,
  'wish-ribbons': 1,
  'washing-line': 1,
  'coral-bank': 0.8,
  'reef-marker': 0.9,
  'cup-rack': 0.9,
  'swallow-stone': 0.9,
  'canvas-stack': 0.9,
  'cup-crate': 0.9,
  ...CORAL_TOWN_BLOCKING,
};
