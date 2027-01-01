import { OLD_AT } from './nodaway/at.ts';

/** Where the late old places lie, on Nodaway, for what stands on them and for their rules. */
export const HUSH_AT = OLD_AT.hush;
export const MOON_AT = OLD_AT.moon;
export const TOLL_AT = OLD_AT.toll;
/** The middle of the asteroid that took the place of the Toe. */
export const TOE_AT = OLD_AT.toe;

type At = { x: number; z: number };
const to = (value: number): number => Math.round(value * 100) / 100;
/** A spot by the middle of a place, on the sea's map. */
export const lateSpot = (place: At, x: number, z: number): At => ({
  x: to(place.x + x),
  z: to(place.z + z),
});
