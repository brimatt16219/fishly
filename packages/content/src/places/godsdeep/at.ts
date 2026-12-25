/** The middle of Soundings, the raft town over the Godsdeep. */
export const SOUNDINGS_AT = { x: -985, z: 130 } as const;
/** The middle of the ledges under it, past the edge of the sea (`planned.ts`, `godsdeep-below`). */
export const LEDGES_AT = { x: 760, z: 1920 } as const;

const round = (metres: number): number => Math.round(metres * 100) / 100;
/** A spot of the town in the sea, from its own middle. */
export const onSoundings = (x: number, z: number): { x: number; z: number } => ({
  x: round(SOUNDINGS_AT.x + x),
  z: round(SOUNDINGS_AT.z + z),
});
