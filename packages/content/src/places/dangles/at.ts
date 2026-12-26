import shape from '../../insides/danglesInsides.json' with { type: 'json' };
import type { Corner } from '../../types.ts';

/** The bobber in the sea, and the shadows round it. */
export const DANGLES_AT = { x: -840, z: -680 } as const;
/** The isles over it, past the edge of the sea (`planned.ts`, `dangles-above`). */
export const ABOVE_AT = { x: -1080, z: 1700 } as const;

const round = (metres: number): number => Math.round(metres * 100) / 100;
/** A spot by the bobber in the sea, from the place's own middle. */
export const onDangles = (x: number, z: number): { x: number; z: number } => ({
  x: round(DANGLES_AT.x + x),
  z: round(DANGLES_AT.z + z),
});

export const SHAPE = shape;
export type Isle = keyof typeof shape.isles;

/**
 * A spot on an isle from its middle, as the first camera sees it: metres to the
 * right, and metres up the screen. Round the middle of all the isles.
 */
export function seen(isle: Isle, right: number, away: number): { x: number; z: number } {
  const { x, z } = shape.isles[isle];
  return {
    x: round(x + (right - away) * Math.SQRT1_2),
    z: round(z + (-right - away) * Math.SQRT1_2),
  };
}

/** A spot round the middle of the isles, on the sea's own map. */
export const above = ({ x, z }: { x: number; z: number }): { x: number; z: number } => ({
  x: round(ABOVE_AT.x + x),
  z: round(ABOVE_AT.z + z),
});
export const lineAbove = (corners: readonly (readonly number[])[]): Corner[] =>
  corners.map(([x = 0, z = 0]): Corner => [round(ABOVE_AT.x + x), round(ABOVE_AT.z + z)]);

/** How high the ground of an isle lies while nobody has tugged. */
export const levelOf = (isle: Isle): number => shape.lowest + shape.isles[isle].rest * shape.height;
