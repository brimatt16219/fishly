import type { HiddenPlace, Quest, Townsperson } from '../types.ts';
import { CLOAK_FLOOR, COUNTER } from './cloakroom.ts';
import { inRoom } from './index.ts';

/** Who minds the Cloakroom, what she asks, and what is in the pocket of a coat there. */
const TALE = 'nothing-to-collect';

export const CLOAKROOM_FOLK: readonly Townsperson[] = [
  {
    id: 'leonie',
    name: 'Leonie Peg',
    role: 'Minds what is left',
    area: 'lanternquay',
    ...inRoom('cloakroom', COUNTER.x - 1.2, COUNTER.z),
    y: CLOAK_FLOOR,
    turn: 90,
    // Everywhere from where the bell can be rung, too.
    reach: 3.4,
    greeting: 'Ticket? No? Few have.',
    lines: [
      'A rod has room for one whisper. The old one has to go somewhere. It goes here.',
      'They are not cross with you. They hang about, and talk of the fish they had. It is a cloakroom.',
      'Ring, and they go for a swim. Yours are for you alone: nobody else sees them.',
      'No, you cannot have one back. You may say hello.',
    ],
    after: {
      quest: TALE,
      line: 'Whenever you pass. They do not ask for you. But they all hang on this side, when you are due.',
    },
    says: [
      {
        when: { time: ['night'] },
        line: 'The altar is awake. I have put a peg free. I always put a peg free.',
      },
      {
        when: { carrying: { fish: 'slip-of-the-tongue' } },
        line: 'What did it say to you? No. I had better not know. It is never what one meant.',
      },
    ],
  },
];

export const CLOAKROOM_QUESTS: readonly Quest[] = [
  {
    id: TALE,
    name: 'Nothing to Collect',
    kind: 'errand',
    giver: 'leonie',
    needs: { level: 30 },
    ask: [
      'One coat has hung here since before my time. Nobody has the ticket for it.',
      'What it lost went into the pool, piece by piece. I cannot swim, and it is cold without a glove.',
    ],
    replies: [
      {
        say: 'Whose coat is it?',
        answer:
          'That is on the ticket. And the ticket is in the pocket, and the pocket is sewn up.',
      },
      {
        say: 'Why not give it away?',
        answer: 'It is a CLOAKROOM. If one gives things away it is a shop.',
      },
    ],
    no: 'It has waited this long. It is very good at it.',
    steps: [
      {
        goal: 'Bring Leonie a Lost Glove',
        waiting: 'The left one, I think. One does not lose the right one.',
        task: {
          by: 'show',
          person: 'leonie',
          wants: { fish: 'lost-glove' },
          wrong: 'That is very nice, and it is not a glove.',
          lines: [
            'That is it. Five fingers, and a cuff. (She holds it to the sleeve. It gives a little wriggle.)',
            'It would rather be a fish now. Well. One cannot hang THAT on a peg. Let it go when you like.',
          ],
        },
      },
      {
        goal: 'Tell Leonie what to do with the coat',
        task: {
          by: 'talk',
          person: 'leonie',
          lines: [
            '"Leave it on its peg." Yes. That is what I should have said. I only wanted to hear somebody say it.',
            'Have a ticket. It has no number. It is good for whatever you leave here next, and it floats.',
          ],
        },
      },
    ],
    prize: { coins: 900, xp: 1100, bait: { id: 'glow-grub', count: 12 } },
  },
];

export const CLOAKROOM_HIDDEN: readonly HiddenPlace[] = [
  {
    id: 'an-inside-pocket',
    island: 'tidelight-knoll',
    name: 'An inside pocket',
    hint: 'A coat nobody called for has one pocket sewn shut.',
    label: 'Feel along the lining',
    ...inRoom('cloakroom', -2.6, -1.7),
    y: CLOAK_FLOOR,
    reach: 1.5,
    lines: [
      'Through the lining you can feel a ticket. It is warm. You can read the number with your thumb: 1.',
      'Behind it is a second one, smaller. That one says: "The keeper. Back in five minutes."',
    ],
    prize: { coins: 500, xp: 600 },
  },
];
