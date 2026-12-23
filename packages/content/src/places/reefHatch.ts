import { SAND } from '../maps/rows.ts';

/** Brokenback Reef's middle in the sea, as `sea.ts` has it: it cannot be read from there without a circle. */
const REEF = { x: -216, z: 142 } as const;
/** The hatch in the deck of its wreck, from the reef's own middle. */
export const HATCH_ROW = { x: 0.5, y: SAND + 1.6, z: -3.9 } as const;

/** The hatch down to the Low Hold (`hold.ts`), and how far in front of it one stands. */
export const REEF_HATCH = {
  x: REEF.x + HATCH_ROW.x,
  y: HATCH_ROW.y,
  z: REEF.z + HATCH_ROW.z,
  stand: 1.3,
} as const;
