import { OLD_AT } from './burnishaw/at.ts';

/** Where the yard of the Half-Pint lies, a district of Burnishaw, for what stands on it and for its rules. */
export const YARD_AT = OLD_AT.pint;
/** Where she lies in the water at the end of her slip, round the yard's middle. */
export const SLIP_AT = { x: 18, z: -1.6 } as const;

const to = (value: number): number => Math.round(value * 100) / 100;
/** A spot by the middle of the yard, on the sea's map. */
export const yardSpot = (x: number, z: number): { x: number; z: number } => ({
  x: to(YARD_AT.x + x),
  z: to(YARD_AT.z + z),
});
