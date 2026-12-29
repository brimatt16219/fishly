import { placeNamed } from './districts.ts';
import { at } from './maps/quayPlaces.ts';
import { SAND } from './maps/rows.ts';
import { SEA } from './sea.ts';
import type { Quest } from './types.ts';

const steps = placeNamed(SEA, 'coral-steps') ?? { x: 0, z: 0 };

/**
 * The first bottle (task 5.102). The bottles afloat need a boat under way; this one lies
 * for everybody on the bit of sand behind the first pier. What is in it begins a small
 * errand, which leads whoever has no boat yet to the first island worth having one for.
 */
export const FIRST_BOTTLE: Quest & Required<Pick<Quest, 'starts'>> = {
  id: 'to-whoever-finds-this',
  name: 'To Whoever Finds This',
  kind: 'errand',
  giver: 'corin',
  starts: {
    ...at.pier(-5.6, -2.1),
    reach: 1.7,
    sight: { kind: 'bottle', ...at.pier(-5.4, -1.6), y: SAND },
  },
  ask: [
    'A letter in a bottle. "To whoever finds this. I make rods. I have too many, and too few people."',
    '"Come to Coral Steps, over the sea to the south-east. A cup is buried on the left end of the beach."',
    '"Bring it up to me, and I shall know you. Hattie at the boat dock has boats. Corin Vask. PS: No hurry."',
  ],
  steps: [
    {
      goal: 'Dig up the cup on the beach of Coral Steps',
      waiting: 'You had a letter? In a bottle? ... Then there is a cup. The left end of the beach.',
      task: {
        by: 'find',
        label: 'Dig in the sand',
        reach: 2,
        model: 'buried-cup',
        spots: [{ id: 'cup', x: steps.x - 41.4, y: SAND, z: steps.z + 28.6, turn: 30 }],
        reads: [
          'A blue cup, full of sand. On the bottom of it somebody has written: "This way up."',
        ],
      },
    },
    {
      goal: 'Bring the cup to Corin Vask',
      waiting: 'You have it? Then come round to this side, and mind the varnish.',
      task: {
        by: 'talk',
        person: 'corin',
        lines: [
          'My cup! I threw nine bottles, and yours is the only one that anybody has read. Or could read.',
          'Take these, for the long way. The rods are here. Hold one. You need not say anything.',
        ],
      },
    },
  ],
  prize: { coins: 250, xp: 200, bait: { id: 'shore-shrimp', count: 15 } },
};
