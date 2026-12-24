import { LEVEL, onReach } from './places/frostspireReach/at.ts';
import type { Knower } from './townTypes.ts';
import type { Townsperson } from './types.ts';

/**
 * Who came to Frostspire Reach as it was filled (task 5.115.3), besides the
 * keeper of its inn: the postman and his dogs, an angler, the one who knows it
 * all, and Bolt Upright, who is a snowman and has toppled over (5.116.1).
 * Whoever goes about their day there is in `frostWalkers.ts`, and what these
 * ask for in `farTownErrands.ts`.
 */

const { shelf: SHELF, welt: WELT, top: TOP } = LEVEL;
/** Where Bolt Upright lies: off the road from the Boot, with a view of a hill, a hut and Eskil. */
export const BOLT_AT = onReach(84, 35);

export const FROST_TOWNSFOLK: readonly Townsperson[] = [
  {
    id: 'torvald',
    name: 'Torvald Skein',
    role: 'Postman',
    area: 'lanternquay',
    // By the mailbox, with his sledge behind him.
    ...onReach(126.2, 82.6),
    y: SHELF,
    turn: 45,
    reach: 1.9,
    greeting: 'They have read it already.',
    lines: [
      'Post by dog sledge. It is quick, and it comes a little chewed. The dogs like to know what they are pulling.',
      'What is sent to you waits in this box, or in the box of any large town. A flag goes up when it has come.',
      'They laugh, you know. I hear it behind me, in the dark. I turn round, and they are looking at the snow.',
    ],
    says: [
      {
        when: { post: 'waits' },
        greet: 'One for you. They liked it.',
        line: 'There is something for you in the box. One of the dogs had to be led away. It must be good news.',
      },
      {
        when: { sent: 'fish' },
        line: 'Somebody posted you a fish. I would like it noted that it ARRIVED. You did not see their faces.',
      },
      {
        when: { weather: ['storm', 'wind'] },
        line: 'In this they pull with their eyes shut. So do I. We have never once been anywhere else.',
      },
      {
        when: { been: 'mistmere-fen' },
        line: 'Osbert Quagg goes by punt. Nobody to read it before him but the eels. It must be so quiet.',
      },
      {
        when: { done: 'what-are-they-laughing-at', days: 1 },
        line: 'I say good morning to three of them now. The third does not get up for it. She is a cat.',
      },
    ],
  },
  {
    id: 'signe',
    name: 'Signe Askeland',
    role: 'Angler, with no hook',
    area: 'lanternquay',
    // On the edge of the shelf, on a box, her line in the open water.
    ...onReach(114.4, 87),
    y: SHELF,
    turn: 0,
    reach: 2.2,
    pose: 'sits',
    neck: 0.98,
    greeting: 'No hook. I only ask them.',
    lines: [
      'I fish with no hook on. One should not raise false hopes in anybody. They come and look, and that is that.',
      'It does mean that I never have any. If you should have a fish or two, I would be glad of the company.',
      'One comes every day. It takes hold for a moment and lets go. I have never told it what it is to me.',
    ],
    says: [
      {
        when: { number: { of: 'lost', least: 10 } },
        line: '{n} have got away from you? How kind of you. No, I mean it. They talk about it down there.',
      },
      {
        when: { weather: ['storm'] },
        line: 'It is rough for them today. I hold the line quite still, so that they have something to hold on to.',
      },
      {
        when: { time: ['night'] },
        greet: 'Ssh. They are asleep.',
        line: 'I leave it in overnight. It would be a pity if one woke and nobody was there.',
      },
      {
        when: { been: 'mistmere-fen' },
        line: 'Aunt Posset in the Fen cooks hers. She is a warm sort of person. I try not to think of it.',
      },
    ],
  },
  {
    id: 'ulla',
    name: 'Ulla Rime',
    role: 'Knows it all',
    area: 'lanternquay',
    // On the welt of the Boot, holding up a glass with what might be nothing in it.
    ...onReach(128.6, 61),
    y: WELT,
    turn: 45,
    reach: 2.2,
    greeting: 'Do not breathe.',
    lines: [
      'This is the oldest snowflake there is. It fell before there were any others. Please breathe to the left.',
      'I know the rest too, in a low voice. Ask what is dangerous, what is left, or what a fish would fetch.',
      'It has six arms, and no two of them agree. When you have lived with it for as long as I have, you see why.',
    ],
    says: [
      {
        when: { season: ['summer'] },
        greet: 'It feels every DEGREE.',
        line: 'I have not slept since the spring. I hold it, and I think of cellars. It helps us both.',
      },
      {
        when: { been: 'emberjaw-caldera' },
        line: 'You have been to the fire. One can smell it on you. Would you stand over there? No. Over THERE.',
      },
      {
        when: { weather: ['storm'] },
        line: 'Look at them all, coming down. So young, and so sure of themselves. It was like that, once.',
      },
      {
        when: { done: 'one-toe-over' },
        line: 'I heard about the mouse. It came to look at the snowflake. It held its breath. YOU might have.',
      },
      {
        when: { time: ['day', 'dawn'] },
        line: 'You may look. Lean in. What do you see?',
        replies: [
          {
            say: 'It is beautiful.',
            answer: 'You said that without breathing. You may come again.',
          },
          {
            say: 'I see nothing.',
            answer: 'That is a very good eye. Most people make something up.',
          },
          {
            say: 'A-CHOO!',
            answer: '... It is on my nose. Do not move. Nobody move. It is on my NOSE.',
          },
        ],
        off: 'SOFTLY!',
      },
    ],
  },
  {
    id: 'bolt',
    name: 'Bolt Upright',
    role: 'Standing straight',
    area: 'lanternquay',
    ...BOLT_AT,
    y: TOP,
    turn: 20,
    reach: 2.4,
    // He lies on his side: his head is where others have a knee.
    neck: 0.5,
    greeting: 'Hold on to something!',
    lines: [
      'Do not look down. You are standing straight out of the side of the world. Everybody is, since Tuesday.',
      'I am upright. I was made so, by experts. There were seven of them, and they had a carrot.',
      'I watch you all go by up there, along the wall. I do not know how you do it. You are very brave.',
    ],
    says: [
      {
        when: { weather: ['wind', 'storm'] },
        greet: 'It is snowing SIDEWAYS!',
        line: 'You see? It comes from the left. Snow falls from above. So the left is above. Poor left.',
      },
      {
        when: { season: ['spring', 'summer'] },
        line: 'I feel a little shorter. It is a strain on one, being the only thing that is straight.',
      },
      {
        when: { time: ['night'] },
        line: 'At night the stars go UP the sky, instead of across. I count them, in case one should fall out.',
      },
      {
        when: { been: 'coral-steps' },
        line: 'You have been where all things roll to the left? Then it has got as far as THERE. Tell nobody.',
      },
      {
        when: { done: 'somebody-has-tipped-the-world', days: 1 },
        line: 'It has tipped back in the night. But I know how it goes now. You only have to put your head like so.',
      },
    ],
  },
];

/** What she says when she is asked. Every word of it has to be true of the game as it is. */
export const FROST_KNOWER: Knower = {
  town: 'frostspire-reach',
  person: 'ulla',
  dangers: [
    {
      line: 'The cold, past the first hut. It puts you to sleep on your feet. Felt for the road, down for his arm.',
    },
    {
      line: 'At two in the night and half past one in the day it all goes white. Go from flag to flag.',
      until: { done: 'three-kettles' },
    },
    {
      line: 'At five and at eleven, morning and evening, the snow comes down his arm. Keep out of its bed.',
      until: { done: 'the-last-forty-steps' },
    },
    {
      line: 'There is lava in the south. LAVA. I would rather not say more. It is listening, and it is made of water.',
      until: { been: 'emberjaw-caldera' },
    },
  ],
  left: {
    some: 'What is left for you up here? Quietly, then. One thing at a time.',
    none: 'Nothing. It is all done. Now you could simply stand here for a while. It would like that.',
  },
  price: '{fish}. {coins} at any stall. No, do not hold it over the glass. It DRIPS.',
  empty: 'You have no fish. Good. They steam.',
};
