/** The middle of the Sunken Choir above water: its Spire. */
export const CHOIR_AT = { x: -230, z: 790 } as const;
/** The middle of the city under it, past the edge of the sea (`planned.ts`, `choir-below`). */
export const BELOW_AT = { x: -520, z: 1800 } as const;

const round = (metres: number): number => Math.round(metres * 100) / 100;
/** A spot by the Spire in the sea, from the place's own middle. */
export const onSpire = (x: number, z: number): { x: number; z: number } => ({
  x: round(CHOIR_AT.x + x),
  z: round(CHOIR_AT.z + z),
});
