import type { Corner } from '../../types.ts';
import { type FrameId, frame, LEVEL } from './frame.ts';

/** The middle of Frostspire Reach in the sea: what cannot be read from `sea.ts` without a circle takes it from here. */
export const FROSTSPIRE_AT = { x: -60, z: -960 } as const;

const round = (metres: number): number => Math.round(metres * 100) / 100;
/** A spot of the Reach in the sea, from the place's own middle. */
export const onReach = (x: number, z: number): { x: number; z: number } => ({
  x: round(FROSTSPIRE_AT.x + x),
  z: round(FROSTSPIRE_AT.z + z),
});
const within =
  (id: FrameId) =>
  (x: number, z: number): { x: number; z: number } =>
    onReach(...(frame(id).at(x, z) as Corner));
/** The same as the first camera sees them: on the Boot, by the lake, and on the Hand. */
export const onBoot = within('boot');
export const byRibs = within('ribs');
export const onHand = within('hand');
export { LEVEL };
