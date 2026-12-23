import type { CupLeg, CupRules } from './cupTypes.ts';
import { CORAL_AT, TAP } from './insides/coralInsides.ts';
import { inRoom } from './insides/index.ts';
import { POOL_WATER, STEPS } from './maps/coralSteps.ts';
import type { Corner } from './types.ts';

const on = (path: readonly Corner[]): Corner[] =>
  path.map(([x, z]) => [CORAL_AT.x + x, CORAL_AT.z + z] as const);
const inSink = (path: readonly Corner[]): Corner[] =>
  path.map(([x, z]) => {
    const at = inRoom('scullery', x, z);
    return [at.x, at.z] as const;
  });

const CROWN: CupLeg = {
  name: 'the top pool',
  y: STEPS.summit + POOL_WATER,
  path: on([
    [2.6, -22.4],
    [4.4, -23.6],
    [8.2, -23.2],
    [9.4, -21.9],
    [7.6, -20.9],
    [4.6, -20.7],
    [3.3, -21.6],
    [5.2, -22.5],
    [7.4, -22],
    [6.1, -20],
  ]),
  leaves: 0.9,
};
const MIDDLE: CupLeg = {
  name: 'the third step',
  y: STEPS.step3 + POOL_WATER,
  path: on([
    [6, -18.3],
    [6.6, -17.6],
    [5.6, -16.6],
    [6, -15.3],
    [6.4, -14.1],
    [8.4, -13.2],
    [10.8, -12.2],
    [9.4, -10.8],
    [6.2, -10.5],
    [3.2, -11.3],
    [3.4, -12.7],
    [6, -12.2],
    [7.4, -10.9],
    [6.6, -9.6],
  ]),
  leaves: 0.9,
};
/** Down the middle of the second step, as far as where the two ways part. */
const BROAD: readonly Corner[] = [
  [6.6, -8.1],
  [6.6, -7],
  [6.5, -5],
  [6.2, -3],
  [3.2, -1.8],
  [3, -0.2],
  [6, 0.8],
  [10.2, 0.4],
  [12, -0.8],
];

const LOW: CupLeg = {
  name: 'the first step',
  y: STEPS.step1 + POOL_WATER,
  path: on([
    [7, 3.4],
    [7.2, 4.6],
    [6.9, 6.4],
    [6.4, 8.4],
    [3, 9.4],
    [1.6, 10.8],
    [4.6, 11.8],
    [8.4, 11],
    [11, 9.8],
    [9.6, 8.8],
    [6.4, 9.8],
    [4.8, 11.6],
    [4.6, 12.9],
  ]),
  leaves: 0.9,
};
const lagoon = (x: number): CupLeg => ({
  name: 'the lagoon',
  y: 0,
  path: on([
    [x, 15.4],
    [5.2, 17.4],
    [3, 19.4],
    [0.4, 19.2],
    [0.6, 21.4],
    [4, 22.8],
    [8.6, 21.8],
    [9.4, 19.6],
    [6, 19.8],
    [4.6, 22.4],
    [2.4, 24.8],
  ]),
  leaves: 0,
});

/**
 * Cups down the stream of Coral Steps: the thing to do there again and again.
 * One is set on the water at the top spring and drifts down through five
 * waters in about three minutes. Its player runs down after it, or lets a line
 * down from above, and casts beside it before it goes over the next edge.
 */
export const CUPS: CupRules = {
  start: { x: CORAL_AT.x + 0.3, z: CORAL_AT.z - 22.4, reach: 1.8 },
  courses: [
    {
      id: 'stair',
      label: 'Float a cup',
      legs: [
        CROWN,
        MIDDLE,
        {
          name: 'the second step',
          y: STEPS.step2 + POOL_WATER,
          path: on([...BROAD, [10.6, -2.2], [7.4, -1.6], [6.2, 0.2], [7, 1.5]]),
          leaves: 0.9,
        },
        LOW,
        lagoon(4.8),
      ],
    },
    {
      id: 'under',
      label: 'Float one underground',
      quest: 'cups-that-went-under',
      legs: [
        CROWN,
        MIDDLE,
        {
          name: 'the second step',
          y: STEPS.step2 + POOL_WATER,
          path: on([...BROAD, [13.2, -2.4]]),
          leaves: 4,
          hidden: true,
        },
        {
          name: 'the great sink',
          y: 0.74,
          path: inSink([
            [TAP.x, TAP.z + 1.1],
            [-3.6, -3],
            [-5.4, -1.2],
            [-4.6, 1.2],
            [-1.4, 1.9],
            [0.9, 0.6],
            [0.8, -1.9],
            [-1.6, -2.4],
            [-3.4, -0.8],
            [-2, 0.8],
            [-4, 1.7],
            [-6, 1.8],
          ]),
          leaves: 4,
          hidden: true,
        },
        lagoon(8.4),
      ],
    },
  ],
  speed: 0.6,
  within: 2.6,
  area: 'scullery',
  habitat: 'cup-wake',
  wait: 0.35,
  title: 'cupbearer',
};
