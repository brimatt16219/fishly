import type { Row } from '../../maps/rows.ts';
import type { Corner } from '../../types.ts';
import shape from '../crookgable.json' with { type: 'json' };

/** The middle of Crookgable in the sea. */
export const CROOKGABLE_AT = { x: -92, z: 398 } as const;

export const round = (metres: number): number => Math.round(metres * 100) / 100;
/** A spot of Crookgable in the sea, from the island's own middle. */
export const onCrookgable = (x: number, z: number): { x: number; z: number } => ({
  x: round(CROOKGABLE_AT.x + x),
  z: round(CROOKGABLE_AT.z + z),
});
const spot = (id: keyof typeof shape.spots): { x: number; z: number } => {
  const [x = 0, z = 0] = shape.spots[id];
  return { x, z };
};
/** The middles of the two old places and of the city's own, from the island's. */
export const SPOTS = {
  evening: spot('evening'),
  stack: spot('stack'),
  story: spot('story'),
  market: spot('market'),
} as const;
/** The old places in the sea, for what is written round them. */
export const EVENING_AT = onCrookgable(SPOTS.evening.x, SPOTS.evening.z);
export const STACK_AT = onCrookgable(SPOTS.stack.x, SPOTS.stack.z);
/** The heights of its streets: the harbour's, and those of the three on the roofs of the ones before. */
export const LEVEL = shape.levels;

/** Rows written round the middle of one of the old places, where it lies now, and as high as the ground is there. */
export const placed = (
  spot: keyof typeof SPOTS,
  rows: readonly Row[],
  y?: (y: number) => number,
): Row[] =>
  rows.map(
    ([model, x, at, z, ...rest]): Row => [
      model,
      round(x + SPOTS[spot].x),
      y ? y(at) : at,
      round(z + SPOTS[spot].z),
      ...rest,
    ],
  );
/** An outline round the middle of an old place, round that of the island. */
export const moved = (at: keyof typeof SPOTS, corners: readonly Corner[]): Corner[] =>
  corners.map(([x, z]) => [round(x + SPOTS[at].x), round(z + SPOTS[at].z)]);
