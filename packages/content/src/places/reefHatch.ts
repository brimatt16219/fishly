import { LEVEL, onHollowkeel, SPOTS } from './hollowkeel/at.ts';

/** Brokenback Reef's middle in the sea: it cannot be read from `sea.ts` without a circle. */
const REEF = onHollowkeel(SPOTS.reef.x, SPOTS.reef.z);
/** The hatch in the floor of the captain's half of the wreck, from the reef's own middle. */
export const HATCH_ROW = { x: 0.5, y: LEVEL.hold, z: -3.9 } as const;

/** The hatch down to the Low Hold (`hold.ts`), and how far in front of it one stands. */
export const REEF_HATCH = {
  x: REEF.x + HATCH_ROW.x,
  y: HATCH_ROW.y,
  z: REEF.z + HATCH_ROW.z,
  stand: 1.3,
} as const;
