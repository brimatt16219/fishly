/** The middle of Old Daylight in the sea. */
export const DAYLIGHT_AT = { x: 600, z: 820 } as const;

const round = (metres: number): number => Math.round(metres * 100) / 100;
/** A spot of Old Daylight in the sea, from the place's own middle. */
export const onDaylight = (x: number, z: number): { x: number; z: number } => ({
  x: round(DAYLIGHT_AT.x + x),
  z: round(DAYLIGHT_AT.z + z),
});
