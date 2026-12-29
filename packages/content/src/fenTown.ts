import { placeNamed } from './districts.ts';
import { SEA } from './sea.ts';
import type { Knower } from './townTypes.ts';
import type { Townsperson } from './types.ts';

/**
 * Who came to Mistmere Fen as it was filled (task 5.115.3), besides the keeper
 * of its inn: the postman, the one who knows it all, an eel catcher and his
 * foreman, and Lally, whom one sees only while nobody else is by (5.116.1).
 * Whoever goes about their day there is in `fenWalkers.ts`, and what these ask
 * for in `farTownErrands.ts`.
 */

const FEN = placeNamed(SEA, 'mistmere-fen') ?? { x: 0, z: 0 };
/** A spot by its place round the island's own middle. */
export const onFen = (x: number, z: number): { x: number; z: number } => ({
  x: Math.round((FEN.x + x) * 100) / 100,
  z: Math.round((FEN.z + z) * 100) / 100,
});
/** The ground of its isles. */
export const FEN_GROUND = 0.6;
/** Where Lally is, if she is. */
export const LALLY_AT = onFen(30, -13);

export const FEN_TOWNSFOLK: readonly Townsperson[] = [
  {
    id: 'osbert',
    travels: true,
    name: 'Osbert Quagg',
    role: 'Postman',
    area: 'lanternquay',
    // By the mailbox, where his punt would be if it had not gone out.
    ...onFen(28.4, 27),
    y: FEN_GROUND,
    turn: 50,
    reach: 1.9,
    greeting: 'Not gone away. Only down.',
    lines: [
      'I do the post here, by punt. Half of the street is under water. That is no reason not to call.',
      'What is sent to you waits in this box, or in the box of any large town. A flag goes up when it has come.',
      'Some write "gone away" on a letter and send it back. I call that giving up on people.',
    ],
    says: [
      {
        when: { post: 'waits' },
        greet: 'One for you. It is dry.',
        line: 'There is something in the box for you. I had it under my hat the whole way. The hat is the wet one.',
      },
      {
        when: { sent: 'words' },
        line: 'Only words, in that last one of yours? Those are the light ones. I always feel them going by.',
      },
      {
        when: { sent: 'fish' },
        line: 'Somebody posted you a fish, in Mistmere. I took it twice round by punt, so that it could see.',
      },
      {
        when: { weather: ['fog'] },
        line: 'In a fog I go by the numbers. I knock with the pole. If it says "ow", it is Number Four.',
      },
      {
        when: { time: ['dusk'] },
        line: 'At this hour the windows come on down there. I lift my hat to each. It would be odd not to.',
      },
      {
        when: { done: 'return-to-sender', days: 1 },
        line: 'Number Nine has written BACK. The ink has run. But there is a stamp on it, and it is on straight.',
      },
    ],
  },
  {
    id: 'philomena',
    name: 'Philomena Bracken',
    role: 'Knows it all',
    area: 'lanternquay',
    // Under the elder, where one has a view of everybody, up here and down there.
    ...onFen(2.2, 23.6),
    y: FEN_GROUND,
    turn: 45,
    reach: 2.2,
    greeting: 'Oh! I thought you had died.',
    lines: [
      'I know all about everybody here who is dead. It is a gift. It is the others I cannot tell apart.',
      'Ask me what is dangerous, what is left to do, or what a fish would fetch. I have that from my late uncle.',
      'You have a look of the Sedges about the ears. Drowned, most of them. You are looking well on it.',
    ],
    says: [
      {
        when: { met: 'long' },
        greet: 'Such a nice funeral.',
        line: 'You were gone so long that I went to your funeral. There was cake. Well, somebody was in there.',
      },
      {
        when: { time: ['night'] },
        line: 'At night I talk to the reflections. They listen, and they do not interrupt me to be alive.',
      },
      {
        when: { weather: ['fog'] },
        line: 'In a fog one may as well greet everybody. Good evening, Mr Toll. ... No? Then good evening, post.',
      },
      {
        when: { been: 'coral-steps' },
        line: 'You know Theodora Plumb? She is alive, they tell me. I had her down as a very good statue.',
      },
      {
        when: { done: 'the-one-who-is-not-there', days: 1 },
        line: 'I have begun a new page, for people who are not from here YET. There is one name on it.',
      },
      {
        when: { time: ['day'] },
        line: 'Now, do not tell me. You are the one who fell off the ferry.',
        replies: [
          {
            say: 'I am alive.',
            answer: 'Yes, that is what he always said, too. A very stubborn family.',
          },
          { say: 'Yes, that was me.', answer: 'I KNEW it. And you have dried so beautifully.' },
          {
            say: 'What ferry?',
            answer: 'There. That is exactly what they said at the inquest.',
          },
        ],
        off: 'My best to your widow!',
      },
    ],
  },
  {
    id: 'dunstan',
    name: 'Dunstan Mire',
    role: 'Eel catcher',
    area: 'lanternquay',
    // Behind the net rack on the quay, with the foreman on a barrel beside him.
    ...onFen(38.2, 24.6),
    y: FEN_GROUND,
    turn: 35,
    reach: 2,
    pose: 'works',
    greeting: 'Ssh. He is counting.',
    lines: [
      'I catch the eels. He sees to it that I do. No, not him. Lower. On the barrel.',
      'He is a frog. He was here when I came, so he is the foreman. That is only right.',
      'One croak is "carry on". Two is "what do you call that?" I have never heard three. Nobody has.',
    ],
    says: [
      {
        when: { weather: ['rain', 'storm'] },
        greet: 'He is in a good mood.',
        line: 'Rain. He has shut his eyes. That is as near as he comes to saying "well done".',
      },
      {
        when: { time: ['night'] },
        line: 'We do nights as well. He does the talking then, and I do the being spoken to.',
      },
      {
        when: { carrying: { area: 'mistmere-fen' } },
        line: 'Is that one of ours in your bag? Do not show him. He will want to know why it was not me.',
      },
      {
        when: { done: 'the-foreman', days: 1 },
        line: 'I had my day off. I spent it here. He looked so small, with nobody to look down on.',
      },
      {
        when: { been: 'lashings' },
        line: 'You have been to Lashings. They have captains there. Tell me, do any of theirs blink?',
      },
    ],
  },
  {
    id: 'lally',
    name: 'Lally',
    role: 'With a lamp out',
    area: 'lanternquay',
    // Behind the kiln, where nobody has anything to do.
    ...LALLY_AT,
    y: FEN_GROUND,
    turn: 45,
    reach: 2.4,
    comes: { time: ['dusk'], weather: ['fog'], alone: 12 },
    neck: 1.02,
    greeting: 'Oh. You poor thing.',
    lines: [
      'Do not be frightened. It is quite usual not to notice, at first. You are not there, you know.',
      'I live here. You only go through. I have seen you go through, and nobody holds a door for you.',
      'My lamp is out. I leave it out, so as not to shine through you. It seemed rude.',
    ],
    says: [
      {
        when: { weather: ['fog'] },
        line: 'You are easier to see in the fog. There is an edge to you. You must have been very tidy, once.',
      },
      {
        when: { done: 'the-one-who-is-not-there', days: 1 },
        greet: 'Good evening. Do not try.',
        line: 'I told them at home about you. They could not see you either. They said that I was to be kind.',
      },
      {
        when: { number: { of: 'landed', least: 500 } },
        line: 'You have pulled {n} fish out of the water. Is that what holds you here? You may let go of it.',
      },
      {
        when: { time: ['dusk'] },
        line: 'Does it hurt, when somebody walks through you?',
        replies: [
          {
            say: 'Nobody ever has.',
            answer: 'No. They step round. People do, and they do not know why.',
          },
          { say: 'I am not a ghost.', answer: 'That is all right. You need not be, today.' },
          {
            say: 'Does it hurt YOU?',
            answer: 'Me? What a funny thing to ask somebody who is there.',
          },
        ],
        off: 'You see? Gone. Just like that.',
      },
    ],
  },
];

/** What she says when she is asked. Every word of it has to be true of the game as it is. */
export const FEN_KNOWER: Knower = {
  town: 'mistmere-fen',
  person: 'philomena',
  dangers: [
    {
      line: 'Here? The mist. It turns people round and sends them home, unless they carry the right light.',
    },
    {
      line: 'What the bell wakes in the ring is as large as a hill. Take company, and all the Strength you have.',
      until: { number: { of: 'level', least: 60 } },
    },
    {
      line: 'Far to the east there is a giant with lava in his mouth. It burns a line. Take a heat-proof rod.',
      until: { been: 'emberjaw-caldera' },
    },
    {
      line: 'In the north the cold puts you to sleep standing. They sell a coat for it, at the foot. My cousin laughed.',
      until: { been: 'frostspire-reach' },
    },
  ],
  left: {
    some: 'What you left undone? I keep that for everybody. Usually I read it out over them.',
    none: 'Nothing is left undone. That is so rare. You would be astonished what people leave.',
  },
  price:
    '{fish}. {coins} at any stall. My uncle would have said the same, and he has said nothing for years.',
  empty: 'You have nothing with you. No. They say that one cannot take it along.',
};
