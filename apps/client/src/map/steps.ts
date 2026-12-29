import type { SeaPlace, SeaRules } from '@fishly/content';
import { chartSteps } from '../ui/seaChart';

/**
 * How near the large map can be looked at: first the steps of the sea chart, from the whole sea,
 * and then on into the islands, from the same data as they are built from.
 */
export interface MapStep {
  /** Pixels to a metre. */
  scale: number;
  /** Drawn as an island from near by, and not as the sea chart. */
  isNear: boolean;
}

const NEAR = [0.75, 1.1, 1.6, 2, 2.6, 3.4, 5, 7] as const;
/** So much of the window an island may fill when the map opens on it, across and down. */
const ACROSS = 0.92;
const DOWN = 0.86;

export const mapSteps = (sea: SeaRules, width: number, height: number): MapStep[] => [
  ...chartSteps(sea, width, height).map((metres) => ({ scale: 1 / metres, isNear: false })),
  ...NEAR.map((scale) => ({ scale, isNear: true })),
];

/** The nearest step at which all of something of a size, in metres, is in the window. */
export function stepFor(
  steps: readonly MapStep[],
  { wide, high }: { wide: number; high: number },
  { width, height }: { width: number; height: number },
): number {
  const first = steps.findIndex(({ isNear }) => isNear);
  const last = steps.reduce(
    (found, { scale }, i) =>
      wide * scale <= width * ACROSS && high * scale <= height * DOWN ? i : found,
    first,
  );
  return Math.max(first, last);
}

/** The place at a spot, or the one whose shore is the nearest to it. */
export function nearestPlace(sea: SeaRules, x: number, z: number): SeaPlace | undefined {
  const off = (place: SeaPlace): number => Math.hypot(place.x - x, place.z - z) - place.radius;
  return sea.places.reduce<SeaPlace | undefined>(
    (best, place) => (!best || off(place) < off(best) ? place : best),
    undefined,
  );
}
