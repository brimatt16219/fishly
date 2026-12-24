import type { Row } from './rows.ts';

/**
 * What stands on Coral Steps for the people who go about their day there
 * (`coralWalkers.ts`): four washing lines, each lower than the one before, and
 * the table of two old men, one of whose legs is short. Round the island's own
 * middle, as `coralSteps.ts` is, whose scattered plants stay as they were:
 * these come after them.
 */

/** The tops of the steps, as `coralSteps.ts` has them: it cannot be read from there without a circle. */
const [ONE, TWO, THREE] = [2.2, 4.8, 7.4];

/** The table of the two who play, on the first step, east of the stream. */
export const SHORT_TABLE = { x: 26.4, z: 9.4 } as const;
/** How far from its middle each of them sits. */
export const STOOL = 1.05;

/** Where each line hangs, from the top down. The first drips on the second, and the third on the last. */
export const LINES = {
  third: { x: -6.8, z: -10.9 },
  secondFoot: { x: -6.7, z: -8.2 },
  secondEdge: { x: -8.6, z: 0.5 },
  first: { x: -8.3, z: 3.2 },
} as const;

const line = ({ x, z }: { x: number; z: number }, y: number, version: number): Row => [
  'drip-line',
  x,
  y,
  z,
  0,
  version,
];

export const CORAL_TOWN_THINGS: readonly Row[] = [
  line(LINES.third, THREE, 0),
  line(LINES.secondFoot, TWO, 1),
  line(LINES.secondEdge, TWO, 2),
  line(LINES.first, ONE, 3),
  ['short-table', SHORT_TABLE.x, ONE, SHORT_TABLE.z],
  ['short-stool', SHORT_TABLE.x - STOOL, ONE, SHORT_TABLE.z, 90],
  ['short-stool', SHORT_TABLE.x + STOOL, ONE, SHORT_TABLE.z, -90],
];

/** The lines and the table stand in the way. A stool does not, or nobody could sit down on it. */
export const CORAL_TOWN_BLOCKING: Readonly<Record<string, number>> = {
  'drip-line': 1,
  'short-table': 0.9,
};
