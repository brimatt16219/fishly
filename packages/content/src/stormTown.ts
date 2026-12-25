import { inRoom } from './insides/index.ts';
import { onCrown } from './places/stormcrown/at.ts';
import { LEVEL } from './places/stormcrown/shape.ts';
import type { Knower } from './townTypes.ts';
import type { Townsperson } from './types.ts';

/**
 * Who makes a town of Lee Harbour besides the first ten (`stormFolk.ts`) and the keeper
 * of its inn (`innFolk.ts`): the keeper of the candle, the postwoman, an angler, and the
 * one who knows it all, by barometer. Whoever goes about their day is in `stormWalkers.ts`.
 */

const { quay: QUAY, town: TOWN } = LEVEL;

export const STORM_TOWNSFOLK: readonly Townsperson[] = [
  {
    id: 'osanna',
    name: 'Keeper Osanna',
    role: 'Minds the candle',
    area: 'lanternquay',
    ...inRoom('candle-room', 1.6, -0.6),
    y: 1,
    turn: 20,
    reach: 2.2,
    greeting: 'Shut the door. Gently.',
    lines: [
      'This is the candle. The one outside under the glass is only lit from it. It has never gone out.',
      'I came in to look at it for a minute, and somebody said "Mind that for me". That was a while ago.',
      'I should like to go out. But suppose I went, and it did. One would never hear the end of it.',
    ],
    says: [
      {
        when: { weather: ['storm'] },
        greet: 'Do not breathe OUT.',
        line: 'It leans over when the seventh comes, and then it stands up again. So do I. We have got it quite together.',
      },
      {
        when: { been: 'frostspire-reach' },
        line: 'They have a hand of ice up there, I am told, and nobody has to mind it at all. Imagine the evenings.',
      },
      {
        when: { done: 'somebody-sat-here' },
        line: 'It burned quite straight, the other day, for a whole minute. I did not know that it could. I sat down.',
      },
    ],
  },
  {
    id: 'dilys-gust',
    name: 'Dilys Gust',
    role: 'Postwoman',
    area: 'lanternquay',
    ...onCrown(19.8, 142),
    y: TOWN,
    turn: -10,
    reach: 2.1,
    greeting: 'Catch! No? Look in the box.',
    lines: [
      'I throw it upwind, and it is there before me. The trick is to know who lives downwind of whom.',
      'What is sent to you waits in this box, or in the box of any large town. A flag goes up when it has come.',
      'Parcels I walk round with. I threw a parcel once. They have a new window now, and I have a new rule.',
    ],
    says: [
      {
        when: { post: 'waits' },
        greet: 'It has been knocking.',
        line: 'Something for you, in the box. It came in sideways at half past six, and has been trying to get out.',
      },
      {
        when: { weather: ['storm'] },
        line: 'A lovely day for it. I threw one letter this morning, and four people have had it already.',
      },
      {
        when: { sent: 'fish' },
        line: 'You were sent a fish. I did throw that. It is what they are shaped for.',
      },
    ],
  },
  {
    id: 'ivo',
    name: 'Ivo Eddy',
    role: 'Angler',
    area: 'lanternquay',
    // On the edge of the quay, with his back to the only dry bench.
    ...onCrown(23.4, 158.2),
    y: QUAY,
    turn: -30,
    reach: 2.2,
    greeting: 'It could still get worse.',
    lines: [
      'I fish only when it cannot get any worse. It has not happened yet, so I have not begun.',
      'People ask why I bring the rod. Well, suppose it could not get any worse, and I had left it at home.',
      'The water is in my boots, and the wind is in my collar. And there is a hole that I have not told you of.',
    ],
    says: [
      {
        when: { weather: ['storm'] },
        greet: 'No, no. This is only the start.',
        line: 'A real storm on top of our own, at night, with hail. THEN I should think about a worm.',
      },
      {
        when: { weather: ['clear'] },
        line: 'Fine weather everywhere else, I hear. That is just the sort of thing that would happen.',
      },
      {
        when: { number: { of: 'lost', least: 10 } },
        line: '{n} have got away from you? And you go on? I wish that I had your eye for how bad things are.',
      },
    ],
    after: {
      quest: 'lean-on-it',
      line: 'You lean well. I would not have thought that anybody could look so uncomfortable on purpose.',
    },
  },
  {
    id: 'ferdinand',
    name: 'Ferdinand Mercer',
    role: 'Knows it all',
    area: 'lanternquay',
    ...onCrown(-3.6, 129.6),
    y: TOWN,
    turn: 18,
    reach: 2.2,
    greeting: 'Rain. Yesterday.',
    lines: [
      'I have the finest barometer on the seven seas, and it is always right about yesterday. To the drop.',
      'Ask me what is dangerous, what there is left to do, or what a fish would fetch. I have looked it up.',
      'Nobody thanks you for yesterday. But I am the only one here who has never once been wrong.',
    ],
    says: [
      {
        when: { weather: ['storm'] },
        greet: 'Fair. Yesterday.',
        line: 'It will say tomorrow that today was bad. I shall be able to prove it. You just wait.',
      },
      {
        when: { met: 'long' },
        line: 'You were not here yesterday. You see? To the drop.',
      },
      {
        when: { been: 'stopclock' },
        line: 'I heard about their clock. Right twice a day! I am right ONCE, and for all of it.',
      },
    ],
  },
];

/** What he says when he is asked. Every word of it has to be true of the game as it is. */
export const STORM_KNOWER: Knower = {
  town: 'stormcrown-isles',
  person: 'ferdinand',
  dangers: [
    {
      line: 'The seventh wave went over the Terraces yesterday, fourteen times. Without oilskins it puts you on our stairs.',
    },
    {
      line: 'Tabitha sold oilskins yesterday, for coins. Or Hepzibah gives hers for twenty sevenths, rung in.',
      until: { done: 'ringing-in' },
    },
    {
      line: 'Lightning came down on the Kiln Isle yesterday, on whoever wore no glass clogs. Orla blows them.',
      until: { done: 'glass-for-clogs' },
    },
    {
      line: 'The Eye was dry yesterday, all day. One sails in from the east. Nobody trusts it. I only say what it said.',
      until: { done: 'somebody-sat-here' },
    },
  ],
  left: {
    some: 'What there is left for you here? It was so already yesterday. I have it written down.',
    none: 'Nothing. You have done all of it. Yesterday, by the look of it.',
  },
  price: '{fish}. Yesterday that was {coins} at any stall. Today I could not say. Well. The same.',
  empty: 'You had no fish. I am sorry. It must have been a long yesterday.',
};
