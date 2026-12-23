import type { Townsperson } from '../types.ts';
import { FLATS, SKYGLASS_FLATS } from './skyglassFlats.ts';

const { x, z } = SKYGLASS_FLATS.sea;

/** The people of the Far Isles. Every line must be true of the game, as in `townsfolk.ts`. */
export const FAR_FOLK: readonly Townsperson[] = [
  {
    id: 'sorrel',
    name: 'Sorrel Panning',
    role: 'Salt raker',
    area: 'lanternquay',
    x: x + 1.6,
    y: FLATS.boards,
    z: z + 12.6,
    turn: 20,
    reach: 2.2,
    greeting: 'Softly, softly.',
    lines: [
      'Walk slowly and they only keep their distance. Run, and you will have the flat to yourself.',
      'A shadow tells you how big, and how it swims. What it is, you find out like everybody else.',
      'If nothing turns to your bobber you can still wait. It takes longer. The shy ones never throw a shadow.',
    ],
    after: {
      quest: 'three-shadows',
      line: 'I had two visitors at once last week, and one shadow. It went to whoever was quieter.',
    },
    says: [
      {
        when: { been: 'mistmere-fen' },
        line: 'There is a cook in the Fen who takes three sacks a year. There are six of them. I have begun to worry.',
      },
      {
        when: { number: { of: 'lost', least: 30 } },
        line: 'You have lost {n}. Each of them went home and told the others how you walk.',
      },
      {
        when: { weather: ['stars'] },
        line: 'One sky above and one below, and both of them falling. I have put my rake away. One should not interfere.',
      },
      {
        when: { weather: ['rain'] },
        line: 'Every drop makes a ring, and I like to count them. I have never got to the end. It always stops first.',
      },
    ],
  },
];
