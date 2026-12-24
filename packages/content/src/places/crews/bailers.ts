import type { CrewJobPlan } from '../../crewTypes.ts';
import { aboard, at, land, onQuay, parts, see, some, tell, word } from './steps.ts';

/** The leaks there always are. Three Corks, the errand, has three of its own. */
const LEAKS = [
  aboard('rope', 'rope', 1.4, -2.2, 40),
  aboard('garden', 'garden', 1.1, -1.4, 200),
  aboard('soup', 'soup', -1.6, 2.4, 90),
  aboard('buyer', 'buyer', 1.6, -1.6, 310),
  aboard('cranes', 'cranes', 1.4, -1.4, 20),
  aboard('washing', 'washing', 1.6, 1.6, 150),
  aboard('square', 'square', -1.6, -2.4, 0),
];
const LAMPS = [
  aboard('soup', 'soup', 1.9, 1.4),
  aboard('washing', 'washing', -1.9, 1.4),
  aboard('buyer', 'buyer', -2.0, 1.4),
  aboard('rope', 'rope', 2.0, 1.2),
  aboard('garden', 'garden', 2.0, 1.2),
  aboard('cranes', 'cranes', -2.0, 1.4),
  aboard('sleepers', 'sleepers', -1.9, 1.4),
];
const BUCKETS = [
  onQuay('left', -5.4, 40.2),
  onQuay('right', 5.4, 40.2),
  onQuay('berth', 4.6, 21),
  onQuay('ropes', -4.8, 28.2),
  onQuay('pier', 1.4, 48),
  onQuay('chairs', -2.4, 19),
];
const ROPES = [
  onQuay('port', -5.2, 21),
  onQuay('starboard', 5.2, 22.6),
  onQuay('bow', -5.4, 32.4),
  onQuay('spring', 5.4, 30),
  onQuay('stern', -1.6, 43.6),
  onQuay('pier', -1.2, 50),
];
const GREASE = [
  aboard('left', 'cranes', -0.4, 6),
  aboard('right', 'cranes', 1.0, 3.9),
  aboard('pump', 'pumps', -0.4, 5.2),
  aboard('capstan', 'rope', -0.4, 7),
];
const SHIRTS = [
  aboard('blue', 'washing', -0.6, 4),
  aboard('good', 'washing', 0.4, -5.4),
  aboard('sheet', 'washing', 0.9, 6.2),
  aboard('odd', 'pumps', 0.1, -7.2),
  aboard('small', 'washing', -0.9, -4.6),
];

const LOOKOUT = at(aboard('lookout', 'square', 0, -25.2));

/**
 * What the Bailers ask for: small, plain work for whoever has hands, all of it on the
 * ring or in the Dregs, and a little across the water once one has a boat.
 */
export const BAILER_JOBS: readonly CrewJobPlan[] = [
  {
    id: 'less-water',
    ranks: [1, 5],
    name: 'Less Water',
    by: 'brack',
    ask: 'TAKE FISH OUT OF THE DREGS. EVERY FISH THAT IS OUT IS WATER THAT IS NOT IN. I WORKED IT OUT.',
    steps: (rank) => [land('Land fish out of the Dregs', 8 + rank * 4, { area: 'lashings' })],
    away: 0,
  },
  {
    id: 'leaks',
    ranks: [1, 5],
    name: 'The Usual Leaks',
    by: 'brack',
    ask: 'THERE ARE SOME LEAKS. I AM TELLING NOBODY. HERE ARE CORKS, AND KEEP YOUR VOICE DOWN.',
    steps: (rank) => [
      see('Put corks in the leaks', 'Put a cork in it', some(LEAKS, 3, rank), {
        model: 'lash-leak',
        leaves: 'lash-leak-stopped',
      }),
    ],
    away: 3,
  },
  {
    id: 'lamps',
    ranks: [1, 5],
    name: 'Somebody Else',
    by: 'wren',
    ask: 'Would you light the lamps tonight? Everybody says that somebody else does it. I asked, and it is nobody.',
    steps: (rank) => [
      see('After sunset, light the lamps of the ring', 'Light the lamp', some(LAMPS, 3, rank), {
        leaves: 'bit-lamp-jar',
        time: ['dusk', 'night'],
      }),
    ],
    away: 3.5,
  },
  {
    id: 'buckets',
    ranks: [1, 4],
    name: 'Full Again',
    by: 'wren',
    ask: 'The buckets on the quay are full. We empty them into the sea. It has never once said thank you.',
    steps: (rank) => [
      see('Empty the buckets on the quay', 'Empty the bucket', some(BUCKETS, 3, rank), {
        model: 'bit-bucket',
      }),
    ],
    away: 2.5,
  },
  {
    id: 'supper',
    ranks: [1, 4],
    name: 'Mind the Gangway',
    by: 'nettie',
    ask: 'Three bowls, for three people who say that they are not hungry. Go slowly over the bridges.',
    steps: () => [
      parts('Carry three suppers round the ring', [
        word(
          'tully',
          'A bowl for Tully',
          'Soup. Hm. It holds together well. I would not lash anything to it.',
        ),
        word('mercy', 'A bowl for Mercy', 'Put it by the other cup. No. The OTHER other cup.'),
        word(
          'maybury',
          'A bowl for Captain Maybury',
          'What is it a map of? ... Ah. It is warm. I had better not turn it round.',
        ),
      ]),
    ],
    away: 3.5,
  },
  {
    id: 'orders',
    ranks: [1, 3],
    name: 'In Confidence',
    by: 'brack',
    ask: 'TELL THREE PEOPLE TO PUMP LOUDER. I CANNOT HEAR IT. SAY THAT IT DID NOT COME FROM ME.',
    steps: () => [
      parts("Pass on the Captain's secret order", [
        word('nettie', 'Tell Nettie', 'I heard. I heard it from here. They heard it in the Fen.'),
        word(
          'wren',
          'Tell Wren',
          'Louder? I shall jump while I do it. Then the whole ship says it.',
        ),
        word(
          'purser',
          'Tell the Purser',
          'Not before the Captain is up. Softly, all of you. Softly and quickly.',
        ),
      ]),
    ],
    away: 3,
  },
  {
    id: 'gobies',
    ranks: [1, 3],
    name: 'Four and an Onion',
    by: 'nettie',
    ask: 'Gobies, for the pot. Do not tell me where they have been. I have the onion.',
    steps: (rank) => [
      {
        goal: 'Bring Nettie Scupper Gobies',
        task: {
          by: 'bring',
          person: 'nettie',
          fish: 'scupper-goby',
          count: 1 + rank,
          lines: [
            'In they go. Now it is soup. Before, it was only hot, and people were too polite.',
          ],
        },
      },
    ],
    away: 1,
  },
  {
    id: 'washing',
    ranks: [1, 4],
    name: 'Before It Rains',
    by: 'wren',
    ask: 'Take the washing in, please. It has been out since the wind before last. Some of it has gone hard.',
    steps: (rank) => [
      see('Take in the washing', 'Take it in', some(SHIRTS, 2, rank), { model: 'bit-basket' }),
    ],
    away: 2.5,
  },
  {
    id: 'night-fish',
    ranks: [1, 5],
    name: 'While They Sleep',
    by: 'brack',
    ask: 'FISH FOR US AT NIGHT. QUIETLY. THE WATER COMES IN AT NIGHT. IT THINKS THAT I DO NOT KNOW.',
    steps: (rank) => [
      land('At night, land fish out of the Dregs', 6 + rank * 3, {
        area: 'lashings',
        time: ['night'],
      }),
    ],
    away: 1,
  },
  {
    id: 'ropes',
    ranks: [1, 5],
    name: 'Only Sitting Down',
    by: 'tully',
    ask: 'Go round and lean on the ropes of the empty berth. If one does not lean back, come and get me.',
    steps: (rank) => [
      see('Try the ropes of the empty berth', 'Lean on the rope', some(ROPES, 3, rank)),
    ],
    away: 2.5,
  },
  {
    id: 'twilight',
    ranks: [1, 5],
    name: 'Neither One nor Other',
    by: 'mercy',
    ask: 'At dawn or at dusk the Dregs go quite still. I would like some fish from then. I shall not say why.',
    steps: (rank) => [
      land('Fish the Dregs at dawn or dusk', 4 + rank * 2, {
        area: 'lashings',
        time: ['dawn', 'dusk'],
      }),
    ],
    away: 1,
  },
  {
    id: 'level',
    ranks: [1, 4],
    name: 'Is It Straight?',
    by: 'tully',
    ask: 'Stand in the middle of the square and keep still. You are my plumb line. If you feel sick, it is not you.',
    steps: () => [
      {
        goal: 'Stand still in the square of Lashings',
        task: {
          by: 'still',
          ...at(aboard('middle', 'square', 0.4, 1.0)),
          reach: 2.4,
          seconds: 30,
          reads: ['A marble comes rolling across the deck, thinks about it, and rolls back again.'],
        },
      },
      tell(
        'Tell Tully which way it was',
        'tully',
        'Both ways? Good. It is when it goes only the one way that I fetch my hat.',
      ),
    ],
    away: 2.5,
  },
  {
    id: 'grease',
    ranks: [2, 5],
    name: 'Every Morning',
    by: 'mercy',
    ask: 'My knees say no to the cranes today. The grease is by the hook. Do not hum. They swing to it.',
    steps: (rank) => [
      see('Grease the cranes, and what else turns', 'Grease it', some(GREASE, 1, rank)),
    ],
    away: 2.5,
  },
  {
    id: 'clean',
    ranks: [2, 5],
    name: 'Without a Splash',
    by: 'brack',
    ask: 'CLEAN, I SAID. NO THRASHING ABOUT. EVERY SPLASH GOES OVER THE SIDE AND I HAVE TO PUMP IT.',
    steps: (rank) => [
      land('Land fish cleanly out of the Dregs', 4 + rank * 3, { area: 'lashings', clean: true }),
    ],
    away: 0,
  },
  {
    id: 'lookout',
    ranks: [2, 5],
    name: 'Nothing to Report',
    by: 'wren',
    ask: 'Somebody has to look out at night. Up the stair, behind the square. Keep still, or it does not count.',
    steps: () => [
      {
        goal: 'After dark, keep watch at the lookout',
        task: {
          by: 'still',
          ...LOOKOUT,
          reach: 2.6,
          seconds: 40,
          time: ['dusk', 'night'],
          reads: [
            'The sea is there. It was there last night too, according to the book. Somebody has ticked it.',
          ],
        },
      },
      tell(
        'Tell Wren what you saw',
        'wren',
        'All of it? Was it moving? ... Good. I would not know what to do with one that did not.',
      ),
    ],
    away: 3.5,
  },
  {
    id: 'better-fish',
    ranks: [2, 5],
    name: 'Something With a Name',
    by: 'nettie',
    ask: 'We have had what comes up. I would like what does not come up. Anything a little out of the way.',
    steps: (rank) => [
      land('Land Uncommon or rarer out of the Dregs', 2 + rank * 2, {
        area: 'lashings',
        rarity: 'uncommon',
      }),
    ],
    away: 0,
  },
  {
    id: 'wet-weather',
    ranks: [2, 5],
    name: 'It Is Raining Anyway',
    by: 'brack',
    ask: 'GO OUT IN BAD WEATHER. RAIN, FOG, WIND, I DO NOT MIND. YOU CANNOT GET ANY WETTER. I HAVE TRIED.',
    steps: (rank) => [
      land('Land fish in rain, fog, wind or storm', 6 + rank * 3, {
        weather: ['rain', 'fog', 'wind', 'storm'],
      }),
    ],
    away: 1,
  },
  {
    id: 'oakum',
    ranks: [3, 5],
    name: 'A Word With Hattie',
    by: 'tully',
    ask: 'Hattie Oakum, on Lanternquay, has a kind of tar. Ask her nicely. Do not mention what SHE builds with.',
    steps: () => [
      tell(
        'Ask Hattie Oakum for her tar',
        'hattie',
        'For Tully? Two tins. And tell him that nails are only very short ropes that have made up their minds.',
      ),
      tell(
        'Take the tar to Tully',
        'tully',
        'She said WHAT? ... No. No, I shall not write that down. It is rather well put, and I will not have it.',
      ),
    ],
    away: 6,
    needs: { boat: true },
  },
  {
    id: 'corks',
    ranks: [3, 5],
    name: 'We Are Out of Corks',
    by: 'brack',
    ask: 'NO MORE CORKS. DAMARIS HAS A TREE THEY GROW ON. OR IT WAS APPLES. BRING WHATEVER FITS A HOLE.',
    steps: () => [
      tell(
        'Ask Damaris, in Windfall Orchard',
        'damaris',
        'Corks do not grow on mine. But I have pears that nobody has managed to bite. Would those do?',
      ),
      tell('Bring them to Captain Brack', 'brack', 'PEARS! JUST THE THING. THE LAST LOT FLOATED.'),
    ],
    away: 9,
    needs: { boat: true },
  },
  {
    id: 'watering-hole',
    ranks: [3, 5],
    name: 'How Others Do It',
    by: 'brack',
    ask: 'THERE IS A TOWN ON STILTS. NOTHING TO BAIL. FIND OUT WHAT THEY DO ALL DAY. BE TACTFUL. I WOULD BE.',
    steps: () => [
      parts('Ask on Long Legs what they do all day', [
        word(
          'ottoline',
          'Ask Ottoline Strake',
          'All day? We look down. It is a long way, and somebody ought to know if it changes.',
        ),
        word('midge', 'Ask Midge', 'I look after the hole. If I stopped, it would be just a gap.'),
      ]),
      tell(
        'Tell Captain Brack',
        'brack',
        'A HOLE? AND THEY KEEP IT? ... POOR PEOPLE. SEND THEM A CORK, AND SAY NOTHING.',
      ),
    ],
    away: 7,
    needs: { boat: true },
  },
];
