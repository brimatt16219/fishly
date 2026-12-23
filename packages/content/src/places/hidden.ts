import { LAWN } from '../maps/rows.ts';
import type { HiddenPlace } from '../types.ts';
import { ORCHARD_AT } from './windfall-orchard.ts';

const at = (middle: { x: number; z: number }, x: number, z: number) => ({
  x: Math.round((middle.x + x) * 100) / 100,
  z: Math.round((middle.z + z) * 100) / 100,
});

/** What nothing points to on the small places (`hidden.ts`). */
export const ISLES_HIDDEN: readonly HiddenPlace[] = [
  {
    id: 'spring-cup',
    island: 'windfall-orchard',
    name: 'The cup at the spring',
    hint: 'Somebody small knows where to drink.',
    label: 'Drink from the cup',
    // Behind the spring, where there is just room between the stones and the wood.
    ...at(ORCHARD_AT, -17.6, -16.4),
    y: LAWN,
    reach: 1.9,
    lines: [
      'It is so cold that you taste it twice. The second time it is apples.',
      'Under the cup, scratched into the stone, is a list of names. The last one is TIB, much larger than the rest.',
    ],
    prize: { coins: 250, xp: 200, bait: { id: 'silver-minnow', count: 8 } },
  },
];
