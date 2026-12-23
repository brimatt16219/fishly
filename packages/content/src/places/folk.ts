import { LAWN } from '../maps/rows.ts';
import type { Townsperson } from '../types.ts';
import { ORCHARD_AT } from './windfall-orchard.ts';

/** Somebody at a spot round the middle of their own place. */
const at = (middle: { x: number; z: number }, x: number, z: number) => ({
  area: 'lanternquay' as const,
  x: Math.round((middle.x + x) * 100) / 100,
  z: Math.round((middle.z + z) * 100) / 100,
});

/** The people of the small places, who are townsfolk like all others (`townsfolk.ts`). */
export const ISLES_FOLK: readonly Townsperson[] = [
  // ------------------------------------------------------------ Windfall Orchard
  {
    id: 'damaris',
    name: 'Damaris Pomeroy',
    role: 'Orchard keeper',
    // Between the press and the path up from the dock.
    ...at(ORCHARD_AT, -5.2, 9.4),
    y: LAWN,
    turn: 50,
    reach: 2.2,
    greeting: 'Mind your head. It is ripe.',
    lines: [
      'Nobody picks here. We shake a tree, the stream takes what falls, and the fish take it from the stream.',
      'They are fussy eaters. Apples bring up one lot, pears another, and plums bring up what lives at the bottom.',
      'You have about a minute. Then the fruit is gone, and the tree wants a rest.',
      'The old one in the middle bears a bit of everything. By the seventh shake at the latest it drops gold.',
    ],
    after: {
      quest: 'what-fell-today',
      line: 'The stream has been asking after you. It does that by going round your ankles twice.',
    },
  },
  {
    id: 'tib',
    name: 'Tib',
    role: 'Finder of windfalls',
    // By the bank under the bend apple, where the path comes past.
    ...at(ORCHARD_AT, 1.4, 12.6),
    y: LAWN,
    turn: 40,
    reach: 2.2,
    greeting: 'That one was MINE.',
    lines: [
      'I am only allowed what falls. So I stand where it falls.',
      "Whatever anybody shakes down is everybody's. That is the rule. I made it up, but it is the rule.",
      'There is a brass cup up at the spring. It is older than Damaris, and nobody is allowed to say how old that is.',
    ],
  },
];
