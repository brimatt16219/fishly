import { aboard, parts, see, tell, word } from './places/crews/steps.ts';
import type { Bait, Quest, Rod } from './types.ts';

/**
 * The gear of Lashings (task 5.67.5), all of it Proposed. Tully Splice sells two rods from a
 * chalk mat on the ship with no nails: the Grabble, which is for the cranes and for great weights,
 * and the Jury Rig, the twin of the Hundredheat of Emberjaw: it stands on the same rung of the
 * climb, costs the same, asks for a deed of its own, and nobody needs both. The Long Splice is what
 * the town gives whoever has paid its debt (`insides/lashTale.ts`). Names are placeholders.
 */
export const LASHINGS_RODS: readonly Rod[] = [
  {
    // It takes hold of anything, and what comes up from the Dregs with it counts twice.
    id: 'grabble-rod',
    name: 'Grabble',
    description: 'Four hooks and no manners. Whatever is down there, it has hold of it.',
    path: 'sidegrade',
    soldIn: 'lashings',
    price: 440_000,
    level: 84,
    stats: { lure: 48, luck: 158, control: 30, calm: 32, strength: 160_000 },
    gives: { hauls: 2, heavier: 1.2 },
    effect: { kind: 'drip', colors: [0xffffff, 0x9fb8b0, 0x5a6a5c], rate: 1.2, burst: 12 },
  },
  {
    // Whatever gets away on it hangs on a while longer: the line is spliced, once for each fish.
    id: 'long-splice-rod',
    name: 'Long Splice',
    description: 'It has parted in eleven places. You are welcome to look for them.',
    path: 'quest',
    soldIn: null,
    price: 0,
    worth: 110_000,
    level: 50,
    stats: { lure: 40, luck: 96, control: 16, calm: 18, strength: 9_000 },
    gives: { splice: { seconds: 8, start: 0.15 } },
    effect: { kind: 'glint', colors: [0xfff4d8, 0xe0c890, 0xa88858], rate: 1.1, burst: 10 },
  },
  {
    // Seven things that were never a rod, and each does what it always did when its turn comes.
    id: 'jury-rig-rod',
    name: 'Jury Rig',
    description: 'Seven things that were never a rod, tied together until they were.',
    path: 'sidegrade',
    twin: 'hundredheat-rod',
    soldIn: 'lashings',
    price: 800_000,
    level: 98,
    needs: { by: 'page', area: 'lashings', share: 0.5 },
    stats: { lure: 72, luck: 212, control: 30, calm: 32, strength: 60_000 },
    coat: { id: 'barnacled', chance: 0.2 },
    gives: {
      heavier: 1.3,
      pieces: [
        { name: 'The pump handle', gives: { heavier: 1.3 } },
        { name: 'The pointing stick', gives: { stats: { luck: 40 } } },
        { name: 'The soup ladle', gives: { second: 0.25 } },
        { name: 'The spare leg', gives: { stats: { control: 4 } } },
        { name: 'The oar', gives: { stats: { lure: 24 } } },
        { name: 'The bell rope', gives: { xp: 1.25 } },
        { name: 'The spyglass', gives: { hook: 1.5, coats: 2 } },
      ],
    },
    effect: {
      kind: 'glint',
      colors: [0xffffff, 0xf2c14e, 0xc84c34, 0x4a8a80],
      rate: 2.2,
      burst: 14,
    },
  },
];

export const LASHINGS_BAITS: readonly Bait[] = [
  {
    // Too hard to be eaten at one go.
    id: 'ships-biscuit',
    name: "Ship's Biscuit",
    description: 'Every second bite leaves nothing on it but a tooth.',
    soldIn: 'lashings',
    price: 30,
    level: 20,
    stats: { luck: 12 },
    draw: 60,
    gives: { bait: { kept: 0.5, stronger: 1 } },
  },
];

/** The deed for the Jury Rig, which stands with the others in `deeds.ts`. */
export const JURY_RIG_DEED: Quest = {
  id: 'seven-of-anything',
  name: 'Seven of Anything',
  kind: 'deed',
  opens: 'jury-rig-rod',
  stands: aboard('jury', 'rope', 2.3, 1.2, 60),
  giver: 'tully',
  needs: { level: 98, visited: 'lashings' },
  ask: [
    'I could tie you a rod that would hold a whale. Out of anything. It only has to be THEIR anything.',
    'One thing from each side of the table, both sides, and what is lying about. Seven. I do not mind what.',
    'If the Bailers give and the Searchers do not, it pulls to the left. I had one that did. It is still going.',
  ],
  replies: [
    {
      say: 'Why seven?',
      answer: 'Six comes undone. Eight, and somebody wants to use a nail. Not on this ship.',
    },
    {
      say: 'Is it a real rod?',
      answer:
        'Is it a real TOWN? It has been tied together since before you were born. You are on it.',
    },
  ],
  no: 'Then not. The rope is in no hurry. Rope never is. That is what I like about it.',
  off: 'Anything! But SEVEN of it!',
  steps: [
    {
      ...parts('Ask both crews for something', [
        word(
          'brack',
          'Ask Orlo Brack, of the Bailers',
          'FOR TULLY? TAKE THE PUMP HANDLE! WE HAVE A SPARE! ... WE HAD A SPARE! NEVER MIND! TAKE IT!',
        ),
        word(
          'maybury',
          'Ask Isolde Maybury, of the Searchers',
          'My pointing stick. I have pointed at every island there is with it. I was right once. Mind the end.',
        ),
        word(
          'nettie',
          'Ask Nettie Broadbowl, who feeds both',
          'The big ladle, then. They will have to queue twice for the same soup. They like a queue, bless them.',
        ),
      ]),
      waiting:
        'Brack, Maybury, Nettie. Say that it is for me. Do not say what I am going to do with it.',
    },
    {
      ...see(
        'Find four things that nobody will miss',
        'Take it along',
        [
          aboard('leg', 'damp', -0.6, 5.8, 20),
          aboard('oar', 'rope', 2.2, -4.2, 0),
          aboard('bell-rope', 'square', 0.8, 7.2, 90),
          aboard('spyglass', 'maps', 1.4, 3, 40),
        ],
        {
          reads: [
            'A wooden leg. A name is burnt into the heel. The name is OTHER ONE.',
            'An oar. It has rowed so far that it is thinner on one side.',
            'A bell rope. There is no bell at the end of it. It rings a little all the same.',
            'A spyglass. Everything is upside down in it. That explains a good deal about the Searchers.',
          ],
        },
      ),
      waiting:
        'A leg, an oar, a bell rope, a spyglass. The damp ship, this one, the square one, and among the maps.',
    },
    tell(
      'Bring all seven to Tully Splice',
      'tully',
      '(A long time goes by. Rope squeaks. You are asked to put a finger there, and there, and not to breathe.)',
      'There. No two of them have met before. Give it a pull. ... No, a PULL. See? They are holding hands.',
      'Each will want its turn, so let it. It has a price, I am afraid. I shall need another ladle for Nettie.',
    ),
  ],
  prize: { coins: 6_000, xp: 9_000 },
};
