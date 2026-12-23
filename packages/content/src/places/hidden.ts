import { LAWN } from '../maps/rows.ts';
import type { HiddenPlace } from '../types.ts';
import { MOTHWICK_AT } from './mothwick-wood.ts';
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
  {
    id: 'last-lamp',
    island: 'mothwick-wood',
    name: 'The eleventh lamp',
    hint: 'Eudora lights ten. Count the poles.',
    label: 'Light the lamp',
    ...at(MOTHWICK_AT, 19.4, -10.8),
    y: LAWN,
    reach: 1.9,
    lines: [
      'The paper is torn and the wick is dry, but it takes. Something very large turns over in the small pool.',
      'On the pole, cut with care: WE LEAVE THIS ONE DARK SO THAT SHE CAN SLEEP. Well. It is lit now.',
    ],
    prize: { coins: 400, xp: 350, bait: { id: 'cinder-moth', count: 6 } },
    leaves: { model: 'dark-lamp', variant: 1, ...at(MOTHWICK_AT, 19.9, -11.6), y: LAWN, turn: -30 },
  },
];
