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
  },
];
