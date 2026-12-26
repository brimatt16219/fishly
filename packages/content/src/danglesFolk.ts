import { above, levelOf, seen } from './places/dangles/at.ts';
import type { Townsperson } from './types.ts';

/**
 * The two people of the Dangles without whom nobody would understand it (task 5.68.1). The
 * other thirteen, the tale and the board are task 5.68.3. Both stand on First Bite, which
 * never moves. Every line must be true of the game, as in `townsfolk.ts`.
 */
const Y = levelOf('first');

export const DANGLES_FOLK: readonly Townsperson[] = [
  {
    // Whoever comes up meets the harbour master of a harbour without water.
    id: 'aloysius',
    name: 'Aloysius Tether',
    role: 'Harbour master',
    area: 'lanternquay',
    ...above(seen('first', 3.4, -11.4)),
    y: Y,
    turn: 0,
    reach: 2.6,
    greeting: 'Welcome. You have been caught.',
    lines: [
      'You rang, and it bit. The clouds fish too. On their lines hang islands, and now and then a visitor.',
      'The slide goes down to the sea, beside your boat. Nobody ever fell off. They stop at the edge and say oh.',
      'Look down where the cloud has holes. That is all of the sea, every island where it belongs.',
    ],
    says: [
      {
        when: { time: ['night'] },
        greet: 'All lamps lit below.',
        line: 'You can see the light of Lanternquay go round from here. I log it. No ship so far.',
      },
      {
        when: { weather: ['rain', 'storm'] },
        line: 'Rain. It goes past us on its way. I salute it.',
      },
    ],
  },
  {
    id: 'hubert',
    name: 'Hubert Barb',
    role: 'Hook inspector',
    area: 'lanternquay',
    ...above(seen('first', 8.4, 6.4)),
    y: Y,
    turn: 20,
    reach: 2.6,
    greeting: 'It is a perfectly good hook.',
    lines: [
      'Three of the isles have a post. Tug when the weight meets the plate. The cloud thinks it has a bite.',
      'A bridge holds between two isles that hang level. The rims tell you how high: violet, yellow, white.',
      'Water runs down. Hang an isle above the next, and its pond falls into the other, fish and all.',
    ],
    says: [
      {
        when: { met: 'long' },
        line: 'Left behind up there? Each of the three has a rope. It goes down to the Loose End.',
      },
      {
        when: { weather: ['wind', 'storm'] },
        line: 'The lines hum today. Tug by the weight, not by the hum. The hum is always late.',
      },
    ],
  },
];
