import type { Row } from '../../maps/rows.ts';
import type { Corner, Way } from '../../types.ts';
import shape from '../rosewater.json' with { type: 'json' };
import type { GroundData } from '../types.ts';

/** The middle of Rosewater in the sea. */
export const ROSEWATER_AT = { x: -10, z: -566 } as const;

export const round = (metres: number): number => Math.round(metres * 100) / 100;
/** A spot of Rosewater in the sea, from the city's own middle. */
export const onRosewater = (x: number, z: number): { x: number; z: number } => ({
  x: round(ROSEWATER_AT.x + x),
  z: round(ROSEWATER_AT.z + z),
});
const spot = (id: keyof typeof shape.spots): { x: number; z: number } => {
  const [x = 0, z = 0] = shape.spots[id];
  return { x, z };
};
/** The middles of the three old places, of the tower and of the fountain, from the city's. */
export const SPOTS = {
  legs: spot('legs'),
  ebb: spot('ebb'),
  quarry: spot('quarry'),
  tower: spot('tower'),
  fountain: spot('fountain'),
} as const;
export type OldSpot = 'legs' | 'ebb' | 'quarry';
const inSea = (id: OldSpot) => onRosewater(SPOTS[id].x, SPOTS[id].z);
/** The old places in the sea, for what is written round them. */
export const OLD_AT = { legs: inSea('legs'), ebb: inSea('ebb'), quarry: inSea('quarry') } as const;

/** Its heights over the sea: the quays, the step down to the Mirror Square, and that, which is under it. */
export const LEVEL = shape.levels;

/** Its two jetties: where each leaves its quay, and the way it goes, in degrees from +z towards +x. */
export const JETTIES = {
  steps: { x: -13, z: 89.4, turn: 0 },
  yard: { x: 24, z: 85.4, turn: 0 },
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
/** An outline round the middle of an old place, round that of the city. */
export const moved = (at: OldSpot, corners: readonly Corner[]): Corner[] =>
  corners.map(([x, z]) => [round(x + SPOTS[at].x), round(z + SPOTS[at].z)]);
/** All the ground of an old place, round the middle of the city: its land, walls, waters, pools and ways. */
export const groundOf = (
  at: OldSpot,
  { land, walls = [], waters, pools = [], ways = [] }: GroundData,
): Required<Pick<GroundData, 'land' | 'walls' | 'waters' | 'pools' | 'ways'>> => ({
  land: Object.fromEntries(
    Object.entries(land).map(([name, corners]) => [`${at}-${name}`, moved(at, corners)]),
  ),
  walls: walls.map((wall) => moved(at, wall)),
  waters: waters.map((water) => ({ ...water, outline: moved(at, water.outline) })),
  pools: pools.map((pool) => ({ ...pool, outline: moved(at, pool.outline) })),
  // None of them has a walkway of its own.
  ways: ways.map((way: Omit<Way, 'walkways'>) => ({
    ...way,
    walkways: [],
    walls: (way.walls ?? []).map((wall) => moved(at, wall)),
  })),
});
