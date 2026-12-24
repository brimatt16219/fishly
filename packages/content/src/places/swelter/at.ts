import type { Corner } from '../../types.ts';

/** The middle of Swelter in the sea: what cannot be read from `sea.ts` without a circle takes it from here. */
export const SWELTER_AT = { x: 500, z: -935 } as const;

const round = (metres: number): number => Math.round(metres * 100) / 100;
/** A spot of Swelter in the sea, from the place's own middle. */
export const onSwelter = (x: number, z: number): { x: number; z: number } => ({
  x: round(SWELTER_AT.x + x),
  z: round(SWELTER_AT.z + z),
});
export const outlineOnSwelter = (corners: readonly (readonly number[])[]): Corner[] =>
  corners.map(([x = 0, z = 0]) => [round(SWELTER_AT.x + x), round(SWELTER_AT.z + z)]);
