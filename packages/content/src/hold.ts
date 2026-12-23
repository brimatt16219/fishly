import type { HoldRules } from './farTypes.ts';
import { HOLD, LOW_HOLD, LOW_HOLD_AT } from './places/lowHold.ts';
import { REEF_HATCH } from './places/reefHatch.ts';

const inHold = (x: number, z: number) => ({ x: LOW_HOLD_AT.x + x, z: LOW_HOLD_AT.z + z });
const { ladder, hatch } = HOLD;

/** The Low Hold: how one gets in and out, and what a lamp does there. */
export const HOLD_RULES: HoldRules = {
  hidden: 'low-hold',
  sure: 3,
  locked:
    'The hatch is locked. The lock is green with age. Somebody may have buried the key with their savings.',
  found: [
    'Under the coins lies a key as long as your hand, green with age.',
    'A ship with a broken back is stamped on it.',
  ],
  entrance: { ...inHold(ladder.x, ladder.z + 1.1), facing: Math.PI },
  ladder: { ...inHold(ladder.x, ladder.z + 0.4), reach: 1.7 },
  out: { x: REEF_HATCH.x, z: REEF_HATCH.z + REEF_HATCH.stand },
  area: LOW_HOLD.area,
  habitat: 'dark-hold',
  lit: 'lamplit-hold',
  dark: 'dark-hold',
};

/** Where the light from the hatch falls, for the page. */
export const HOLD_HATCH = { ...inHold(hatch.x, hatch.z), y: hatch.y, half: hatch.half };
