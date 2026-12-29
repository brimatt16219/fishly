import { at } from './maps/quayPlaces.ts';
import { LAWN } from './maps/rows.ts';
import type { Knower } from './townTypes.ts';
import type { Townsperson } from './types.ts';

/**
 * Who came to Lanternquay as it was filled (task 5.115.1), besides the keeper of
 * the inn (`innFolk.ts`): the postman, the one who knows it all, and the
 * harbourmaster, who is not in. Whoever goes about their day there without a
 * word is in `walkers.ts`.
 */
export const QUAY_TOWNSFOLK: readonly Townsperson[] = [
  {
    id: 'linus',
    name: 'Linus Dockett',
    role: 'Postman',
    area: 'lanternquay',
    // Beside the mailbox, his bag on his hip.
    ...at.postOffice(-3.2, 3.2),
    y: LAWN,
    turn: 70,
    reach: 1.9,
    greeting: 'Nothing for me, I take it.',
    lines: [
      'Thirty years I have carried post. In all that time I have had none. I do not mind. I only mention it.',
      'What is sent to you waits in that box, and in the box of every large town. Open it at any of them.',
      'When the flag is up, there is something in it. I put the flags up myself. If it is raining, I run.',
      'A card would do. A bill would do.',
    ],
    after: {
      quest: 'a-card-for-linus',
      line: 'That is how I always used to put it. I have had SIX now. But I still like the sound of it.',
    },
    says: [
      {
        when: { post: 'waits' },
        greet: 'Something came for you.',
        line: 'There is one in the box with your name on it. I held it up to the light. It is very good paper.',
      },
      {
        when: { sent: 'coins' },
        line: 'There was money in that letter of yours. It clinked the whole way round the harbour. I walked softly.',
      },
      {
        when: { sent: 'bait' },
        line: 'Somebody has sent you bait. My bag smelled of it until Thursday. People moved up for me on the bench.',
      },
      {
        when: { sent: 'fish' },
        line: 'They posted you a FISH. I have had it explained to me. I still say that it was looking out.',
      },
      {
        when: { sent: 'thing' },
        line: 'That one with the lump in it. No, do not say what it was. I have had three good evenings out of it.',
      },
      {
        when: { sent: 'words' },
        line: 'Only words, in your last one. People think that is nothing. I have carried those. They are not light.',
      },
      {
        when: { post: 'none', time: ['dusk'] },
        greet: 'I looked. Twice.',
        line: 'Your box is empty. I look twice for everybody, and once more for me.',
      },
      {
        when: { weather: ['wind', 'storm'] },
        line: 'The wind takes the ones that nobody was waiting for. Those are the ones I run after.',
      },
      {
        when: { done: 'a-card-for-linus', days: 3 },
        line: 'I wrote back to all six, and carried them round. Nobody was in. I put the flags up myself.',
      },
      {
        when: { friend: true },
        line: 'You two could write to each other. You are both here, I know. I would still bring it.',
      },
    ],
  },
  {
    id: 'octavia',
    name: 'Octavia Bunting',
    role: 'Knows it all',
    area: 'lanternquay',
    // At the south end of the market street, before the hall, where all ways cross.
    x: 1.8,
    y: LAWN,
    z: -18.4,
    turn: -15,
    reach: 2.2,
    pose: 'sits',
    neck: 1.02,
    greeting: 'Ask me. Anything at all.',
    lines: [
      'I know all there is to know about this island. People ask me the way to the beach. It is down.',
      'Ask what is dangerous, or what there is left to do here. A fish I will price for you, for nothing.',
      'Just once I should like to be asked something that I do not know. I have brought a chair for it.',
    ],
    says: [
      {
        when: { weather: ['fog'] },
        line: 'It turns at dawn or at dusk, and never between. I am sorry. You were enjoying not knowing.',
      },
      {
        when: { time: ['night'] },
        greet: 'I know. It is late.',
        line: 'I have counted the stars over that roof. Tonight I am counting them again, in case I was wrong.',
      },
      {
        when: { time: ['dawn'] },
        line: 'I was right about the stars.',
      },
      {
        when: { done: 'one-bed-too-many', days: 1 },
        line: 'You asked whom that bed was for, and I did not know. It was the best afternoon I have had in years.',
      },
      {
        when: { number: { of: 'kinds', least: 40 } },
        line: 'You have {n} kinds in your book. I thought of asking which you like best. Then I would know that, too.',
      },
      {
        when: { done: 'the-old-watchers' },
        line: 'You turned the stone owls round. I know what they were looking at before. I have never been asked.',
      },
      {
        when: { time: ['day'] },
        line: 'Go on, then. Ask me something hard.',
        replies: [
          {
            say: 'What is under the sea?',
            answer: 'Sand. ... Oh, UNDER it. Rock. I am so sorry. For a moment I had hopes.',
          },
          {
            say: 'What am I thinking?',
            answer: 'That I am about to guess. ... You see? It is no life.',
          },
          {
            say: 'I have no questions.',
            answer: 'No. I knew that. Thank you for stopping, all the same.',
          },
        ],
        off: 'Was that it? Was that the one?',
      },
    ],
  },
  {
    id: 'cuthbert',
    travels: true,
    name: 'Cuthbert Pell',
    role: 'Harbourmaster',
    area: 'lanternquay',
    // Behind his own hut, where the queue is not.
    ...at.harbourmaster(0.6, -2.9),
    y: LAWN,
    turn: 0,
    reach: 2,
    pose: 'away',
    greeting: 'I am not here.',
    lines: [
      'The window says that I am in for five minutes, at five. So people wait at the front. So I am at the back.',
      'I cannot say no, you see. A man once asked if he might keep forty geese in the hut. It was a long winter.',
      'Mooring is free. Somebody asked if it might be, and I was in.',
    ],
    says: [
      {
        when: { friend: true },
        greet: 'Two of you. Oh dear.',
        line: 'Is it about something? If it is about something, then the answer is yes, and I am very sorry.',
      },
      {
        when: { done: 'one-notch' },
        line: 'I have said no four times since. One was to a gull. I am still a little out of breath.',
      },
      {
        when: { weather: ['rain'] },
        line: 'It is dry round at the front. I would sooner be wet, and not be asked.',
      },
      {
        when: { owns: 'old-galleon' },
        line: 'I gave your galleon leave to lie across three berths. I never looked. I could hear the size of it.',
      },
      {
        when: { been: 'lashings' },
        line: 'Lashings wrote to ask if they might be a harbour. I had stamped it before I got to the end.',
      },
      {
        when: { done: 'one-bed-too-many', days: 1 },
        line: 'I slept, in a BED. The man with the trombone has mine, and has asked if a cousin may join them.',
      },
      {
        when: { time: ['night'] },
        greet: 'They have gone? All of them?',
        line: 'At night I go round and sit at my own window. I ask myself for things, and I say no. It is lovely.',
      },
      {
        when: { time: ['day'] },
        line: 'You want something. Whoever comes round the back always wants something.',
        replies: [
          {
            say: 'No. I was only walking.',
            answer:
              'Round the BACK? Oh. That is the kindest thing anybody has said to me all week.',
          },
          {
            say: 'May I have your hat?',
            answer: 'Yes. No. Yes. You see how it is. Please do not take it.',
          },
          { say: 'I will come back at five.', answer: 'Do. I shall be round here.' },
        ],
        off: 'Was that a yes? I said nothing!',
      },
    ],
  },
];

/** What she says when she is asked. Every word of it has to be true of the game as it is. */
export const QUAY_KNOWER: Knower = {
  town: 'lanternquay',
  person: 'octavia',
  dangers: [
    {
      line: 'On this island? The cliff stairs, with soup. Nothing else here will hurt you, and I have looked.',
    },
    {
      line: 'Past the last marks there are fish that no first rod will hold. Look at its Strength before you sail.',
      until: { number: { of: 'rods', least: 4 } },
    },
    {
      line: 'West there is a mist that turns boats round. It wants a lantern aboard. Ask Morwen, on the cliff.',
      until: { been: 'mistmere-fen' },
    },
    {
      line: 'North it is cold enough to put you to sleep. They sell coats there, at the foot. Buy one first.',
      until: { been: 'frostspire-reach' },
    },
    {
      line: 'North-east there is lava. It burns a line through. Only a heat-proof rod will do for it.',
      until: { been: 'emberjaw-caldera' },
    },
    {
      line: 'A great fish may come up beside your boat. It will not eat you. It has not so far.',
      until: { number: { of: 'level', least: 40 } },
    },
  ],
  left: {
    some: 'What is left for you here? I have a list. I always have a list.',
    none: 'Nothing. You have done all of it. I have never had to say that. How does one go on from here?',
  },
  price:
    '{fish}. {coins} at any stall, and not a coin more. I am sorry. You were hoping I would wonder.',
  empty:
    'You have no fish on you. I could tell you what the bag would fetch, but you would be hurt.',
};
