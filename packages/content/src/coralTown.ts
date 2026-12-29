import { placeNamed } from './districts.ts';
import { STEPS } from './maps/coralSteps.ts';
import { SAND } from './maps/rows.ts';
import { SEA } from './sea.ts';
import type { Knower } from './townTypes.ts';
import type { Townsperson } from './types.ts';

/**
 * Who came to Coral Steps as it was filled (task 5.115.2), besides the keeper of
 * its inn (`innFolk.ts`): the postman, the one who knows it all, and a man who
 * runs after a marble. Whoever goes about their day there without a word is in
 * `coralWalkers.ts`, and what these ask for in `townErrands.ts`.
 */

const CORAL = placeNamed(SEA, 'coral-steps') ?? { x: 0, z: 0 };
/** A spot by its place round the island's own middle. */
export const onCoral = (x: number, z: number): { x: number; z: number } => ({
  x: Math.round((CORAL.x + x) * 100) / 100,
  z: Math.round((CORAL.z + z) * 100) / 100,
});

export const CORAL_TOWNSFOLK: readonly Townsperson[] = [
  {
    id: 'hilarion',
    name: 'Hilarion Stagg',
    role: 'Postman',
    area: 'lanternquay',
    // By the mailbox of the village, getting his breath back.
    ...onCoral(-1.5, 10.4),
    y: STEPS.step1,
    turn: 20,
    reach: 1.9,
    pose: 'leans',
    greeting: 'Nearly there.',
    lines: [
      'I am the postman here. Five stairs, and I climb every one of them, each day, as far as the first.',
      'What is sent to you waits in this box, or in the box of any large town. A flag goes up when it has come.',
      'Post for the top I leave on the bottom step, with a note on it. "Nearly," it says. They know what I mean.',
    ],
    says: [
      {
        when: { post: 'waits' },
        greet: 'There is one for you!',
        line: 'It is in the box. I carried it the last yard myself, and only sat down on it once.',
      },
      {
        when: { sent: 'fish' },
        line: 'Somebody posted you a fish. It passed me on the stairs. We did not speak.',
      },
      {
        when: { sent: 'coins' },
        line: 'There was money in that one of yours. I had it in my left boot, for balance.',
      },
      {
        when: { weather: ['rain', 'storm'] },
        line: 'A stair is longer in the wet. Theodora says that it is not. She has never carried a parcel up it.',
      },
      {
        when: { time: ['dusk'] },
        line: 'I can see the top from here. I often look. It is a comfort to know that it is there without me.',
      },
      {
        when: { done: 'a-card-for-linus', days: 1 },
        line: 'Linus Dockett has had six cards, I hear. I have had none. But then, I have never mentioned it.',
      },
      {
        when: { done: 'nearly', days: 2 },
        line: 'I went up again on Sunday. Seven steps. I left the post there, with a new note. "Further," it says.',
      },
    ],
  },
  {
    id: 'theodora',
    name: 'Theodora Plumb',
    role: 'Knows it all',
    area: 'lanternquay',
    // On the beach, before the foot of the stairs, holding her line up against the sea.
    ...onCoral(-27.8, 17.8),
    y: SAND,
    turn: 25,
    reach: 2.2,
    greeting: 'That is the sea. Look at it.',
    lines: [
      'I have hung this line on every step of the stair, and the stair is straight. It is the sea that is crooked.',
      'I know the rest as well. Ask what is dangerous here, what is left to do, or what a fish would fetch.',
      'People come and tell me that their soup leans. Soup is mostly water. There you have it.',
    ],
    says: [
      {
        when: { weather: ['storm', 'wind'] },
        greet: 'Look at it NOW.',
        line: 'It is not even trying. I have written down the time, in case anybody should ask.',
      },
      {
        when: { time: ['night'] },
        line: 'At night I hold the line up to the moon. The moon hangs straight. So that is two of us.',
      },
      {
        when: { been: 'skyglass-flats' },
        line: 'You have been out to the Skyglass. They say it lies level there. So it CAN. When it wants to.',
      },
      {
        when: { been: 'mistmere-fen' },
        line: 'In Mistmere the houses lean, and they all blame the mud. Nobody has thought to ask the water.',
      },
      {
        when: { number: { of: 'kinds', least: 40 } },
        line: 'You know {n} kinds of fish. Octavia Bunting knows more. But did she warn you about the sea? No.',
      },
      {
        when: { done: 'a-short-leg', days: 2 },
        line: 'I went to that table and hung my line beside it. Then I put my line away, and watched them play.',
      },
      {
        when: { time: ['day'] },
        line: 'Put your head on one side. No, the other. There. Now the sea is right. Do you see the trouble?',
        replies: [
          {
            say: 'Perhaps my head is crooked.',
            answer: 'That is just what it wants you to think.',
          },
          {
            say: 'The sea looks flat to me.',
            answer: 'I never said that it was not FLAT. A wall is flat. You would not sail on one.',
          },
          {
            say: 'Now my neck hurts.',
            answer: 'So does mine, and has for thirty years. That is what it costs to be level.',
          },
        ],
        off: 'It is still crooked!',
      },
    ],
  },
  {
    id: 'corby',
    name: 'Corby Tull',
    role: 'Marble runner',
    area: 'lanternquay',
    // On the third step, near the head of the stairs, sitting a yard behind it.
    ...onCoral(-6, -13.4),
    y: STEPS.step3,
    turn: 40,
    reach: 2,
    pose: 'sits',
    neck: 0.86,
    greeting: 'Ssh. It has stopped.',
    lines: [
      'I have been after this marble since I was six. Along the beach, round the back, and up. Do not ask me how.',
      'It is having a rest, so I am having one. We have always been fair to each other about that.',
      'I could pick it up. It is just there. And then what would I do on Tuesdays?',
    ],
    after: {
      quest: 'it-rolls-to-the-left',
      line: 'It lay still all Tuesday, so I had the day off. We both sat here. I think that it enjoyed it.',
    },
    says: [
      {
        when: { weather: ['wind', 'storm'] },
        greet: 'Nobody sneeze.',
        line: 'One good gust, and it is off. I have had my shoes on since I was six. Not always the same ones.',
      },
      {
        when: { time: ['night'] },
        line: 'It does not care to roll in the dark. I hum a little, so that it knows there is somebody.',
      },
      {
        when: { met: 'long' },
        greet: 'We have been round twice.',
        line: 'Twice round the island since I saw you. By the pools it let me get quite close. I slowed down.',
      },
      {
        when: { done: 'uphill', days: 1 },
        line: 'Ondine asked for the loan of my marble. I said that it was working.',
      },
      {
        when: { time: ['day'] },
        line: 'People have offered to stop it with a foot. They mean well.',
        replies: [
          {
            say: 'Shall I?',
            answer: 'NO. ... I am sorry. I do not know where that came from.',
          },
          {
            say: 'What if you caught it?',
            answer: 'I would put it in a box, and look at the box. You see? That is the trouble.',
          },
          {
            say: 'I would have given up.',
            answer: 'I did, once. I was nine. It waited for me at the corner.',
          },
        ],
        off: 'Did it move? It moved!',
      },
    ],
  },
];

/** What she says when she is asked. Every word of it has to be true of the game as it is. */
export const CORAL_KNOWER: Knower = {
  town: 'coral-steps',
  person: 'theodora',
  dangers: [
    {
      line: 'Here? Nothing. One cannot even fall off a step. I have leaned. The stair is very well made.',
    },
    {
      line: 'Where it breaks off, the water is nearly black, and heavy fish live there. Mind the Strength of your rod.',
      until: { page: { area: 'coral-steps', share: 0.7 } },
    },
    {
      line: 'West there is a mist that turns a boat about. Morwen Hale on Lanternquay knows how one gets through.',
      until: { been: 'mistmere-fen' },
    },
    {
      line: 'Far to the north-east there is lava. That leans too, and it burns a line. Take a heat-proof rod.',
      until: { been: 'emberjaw-caldera' },
    },
    {
      line: 'Up north the cold puts you to sleep where you stand. They sell a coat for it, at the foot.',
      until: { been: 'frostspire-reach' },
    },
  ],
  left: {
    some: 'What is left for you on this stair? I have it in a list. The list is straight.',
    none: 'Nothing is left. You have been all the way up it, and down. Now you might look at the sea.',
  },
  price:
    '{fish}. {coins} at any stall. I had it on the line, and it hung just so. Not a coin to either side.',
  empty: 'You have nothing on you to weigh. You are the most level person I have seen all week.',
};
