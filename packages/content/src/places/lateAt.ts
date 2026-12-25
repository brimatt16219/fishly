/** Where the four late small places lie (`planned.ts`), for what stands on them and for their rules. */
export const HUSH_AT = { x: -880, z: 470 } as const;
export const MOON_AT = { x: 240, z: 930 } as const;
export const TOLL_AT = { x: -760, z: -330 } as const;
export const TOE_AT = { x: 960, z: -760 } as const;

type At = { x: number; z: number };
const to = (value: number): number => Math.round(value * 100) / 100;
/** A spot by the middle of a place, on the sea's map. */
export const lateSpot = (place: At, x: number, z: number): At => ({
  x: to(place.x + x),
  z: to(place.z + z),
});
