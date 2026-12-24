import type { Corner } from '../../types.ts';

/** The middle of the Stormcrown Isles in the sea: what cannot be read from `sea.ts` without a circle takes it from here. */
export const STORMCROWN_AT = { x: 1006, z: 168 } as const;

const round = (metres: number): number => Math.round(metres * 100) / 100;
/** A spot of the isles in the sea, from the place's own middle. */
export const onCrown = (x: number, z: number): { x: number; z: number } => ({
  x: round(STORMCROWN_AT.x + x),
  z: round(STORMCROWN_AT.z + z),
});
export const outlineOnCrown = (corners: readonly (readonly number[])[]): Corner[] =>
  corners.map(([x = 0, z = 0]) => [round(STORMCROWN_AT.x + x), round(STORMCROWN_AT.z + z)]);
