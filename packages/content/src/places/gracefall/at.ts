import type { Row } from '../../maps/rows.ts';
import type { Corner } from '../../types.ts';
import shape from '../gracefall.json' with { type: 'json' };
import { offJetty } from '../simmerdown/at.ts';

/** The middle of Gracefall in the sea. */
export const GRACEFALL_AT = { x: -290, z: -582 } as const;

const round = (metres: number): number => Math.round(metres * 100) / 100;
/** A spot of Gracefall in the sea, from the island's own middle. */
export const onGracefall = (x: number, z: number): { x: number; z: number } => ({
  x: round(GRACEFALL_AT.x + x),
  z: round(GRACEFALL_AT.z + z),
});
export type OldSpot = keyof typeof shape.spots;
const spot = (id: OldSpot): { x: number; z: number } => {
  const [x = 0, z = 0] = shape.spots[id];
  return { x, z };
};
/** The middles of the four old places, from the island's. */
export const SPOTS: Readonly<Record<OldSpot, { x: number; z: number }>> = {
  unmoved: spot('unmoved'),
  dullstone: spot('dullstone'),
  seven: spot('seven'),
  turtle: spot('turtle'),
};
const inSea = (id: OldSpot) => onGracefall(SPOTS[id].x, SPOTS[id].z);
/** The old places in the sea, for what is written round them. */
export const OLD_AT = {
  unmoved: inSea('unmoved'),
  dullstone: inSea('dullstone'),
  seven: inSea('seven'),
  turtle: inSea('turtle'),
} as const;

/** Its three heights over the sea: the Carriage Steps, the gardens, and the terrace of the palace. */
export const LEVEL = shape.levels;
/** How much higher an old place lies than it did: the Unmoved is a garden among gardens now. */
export const UP: Readonly<Record<OldSpot, number>> = {
  unmoved: round(LEVEL.garden - 0.95),
  dullstone: 0,
  seven: 0,
  turtle: 0,
};

export const JETTY = { x: -6, z: 68, turn: 0 } as const;
/** The side door, by which one came to the Unmoved. */
export const SIDE_JETTY = { x: -93.6, z: 2, turn: -90 } as const;
/** The middle of the landing's last piece, where a boat is called. */
export const LANDING = offJetty(JETTY, 0, 6);

/** Rows written round the middle of one of the old places, where it lies now. */
export const placed = (at: OldSpot, rows: readonly Row[]): Row[] =>
  rows.map(
    ([model, x, y, z, ...rest]): Row => [
      model,
      round(x + SPOTS[at].x),
      round(y + UP[at]),
      round(z + SPOTS[at].z),
      ...rest,
    ],
  );
export const moved = (at: OldSpot, corners: readonly Corner[]): Corner[] =>
  corners.map(([x, z]) => [round(x + SPOTS[at].x), round(z + SPOTS[at].z)]);

/** The niche of the Cloakroom, in the terrace wall beside the great stairs. */
export const COAT_DOOR = { x: -24, z: -21.3 } as const;
