import type { Row } from '../../maps/rows.ts';
import type { Corner } from '../../types.ts';
import shape from '../owlight.json' with { type: 'json' };

/** The middle of Owlight in the sea. */
export const OWLIGHT_AT = { x: 318, z: 105 } as const;

export const round = (metres: number): number => Math.round(metres * 100) / 100;
/** A spot of Owlight in the sea, from the island's own middle. */
export const onOwlight = (x: number, z: number): { x: number; z: number } => ({
  x: round(OWLIGHT_AT.x + x),
  z: round(OWLIGHT_AT.z + z),
});
const spot = (id: keyof typeof shape.spots): { x: number; z: number } => {
  const [x = 0, z = 0] = shape.spots[id];
  return { x, z };
};
/** The middles of the four old places and of the wood's own, from the island's. */
export const SPOTS = {
  orchard: spot('orchard'),
  wood: spot('wood'),
  mothwick: spot('mothwick'),
  toads: spot('toads'),
  perch: spot('perch'),
  dark: spot('dark'),
  /** Where a chair is set out for somebody, at the foot of the Perch. */
  chair: spot('chair'),
} as const;
export type OldSpot = 'orchard' | 'wood' | 'mothwick' | 'toads';

/** The old places in the sea, for what is written round them. */
export const OLD_AT = {
  orchard: onOwlight(SPOTS.orchard.x, SPOTS.orchard.z),
  wood: onOwlight(SPOTS.wood.x, SPOTS.wood.z),
  mothwick: onOwlight(SPOTS.mothwick.x, SPOTS.mothwick.z),
  toads: onOwlight(SPOTS.toads.x, SPOTS.toads.z),
} as const;

/** Its heights over the sea. The Perch stands on `top`, and the Yawning Bank is `bank`. */
export const LEVEL = shape.levels;
/** How far water stands over the ground that its kerb is laid on. */
export const BROUGHT_UP = 0.22;

/** Its jetties: where each leaves the shore, and the way it goes, in degrees from +z towards +x. */
export const JETTIES = {
  landing: { x: 3, z: 88.6, turn: 0 },
  toads: { x: 68, z: 46.2, turn: 0 },
  moths: { x: 74, z: -54, turn: 90 },
  wood: { x: -93.6, z: 2, turn: -90 },
} as const;

/** Rows written round the middle of one of the old places, where it lies now. */
export const placed = (at: OldSpot, rows: readonly Row[]): Row[] =>
  rows.map(
    ([model, x, y, z, ...rest]): Row => [
      model,
      round(x + SPOTS[at].x),
      y,
      round(z + SPOTS[at].z),
      ...rest,
    ],
  );
/** An outline round the middle of an old place, round that of the island. */
export const moved = (at: OldSpot, corners: readonly Corner[]): Corner[] =>
  corners.map(([x, z]) => [round(x + SPOTS[at].x), round(z + SPOTS[at].z)]);
