import { LAWN } from '../maps/rows.ts';
import type { HiddenPlace, Quest, Townsperson } from '../types.ts';
import { UNMOVED_AT, UNMOVED_LAST, UNMOVED_SHAPE } from './theUnmoved.ts';

/**
 * Who is at the Unmoved: a head gardener who is certain that nothing moves there, and a
 * night watchman who has seen that nothing moves there for thirty years, by looking away.
 */
const at = (x: number, z: number) => ({
  area: 'lanternquay' as const,
  x: Math.round((UNMOVED_AT.x + x) * 100) / 100,
  z: Math.round((UNMOVED_AT.z + z) * 100) / 100,
});
const WALK = 'after-you-madam';
const LAST = 'the-thirteenth-plinth';
const plinth = (i: number) => {
  const [x = 0, z = 0] = UNMOVED_SHAPE.day[i] ?? [];
  return { ...at(x, z), y: LAWN, turn: 0 };
};

export const UNMOVED_FOLK: readonly Townsperson[] = [
  {
    id: 'rosamund-box',
    name: 'Rosamund Box',
    role: 'Head gardener',
    ...at(3.6, 12),
    y: LAWN,
    turn: -15,
    reach: 2.3,
    greeting: 'Keep off nothing.',
    lines: [
      'Twelve statues, each on its plinth. They stand still. That is what one pays for, in a statue.',
      'I have a chart of where they do not go at night. It has seven pages, and I am proud of it.',
      'The hedges I clip by day. By night I do not look at them, and they do as they like. It is give and take.',
      'The long water is open at all hours. It is a formal water. One might wear a clean shirt.',
    ],
    after: {
      quest: WALK,
      line: 'So there is water behind that hedge. I have watered that hedge for twenty years. WATERED it.',
    },
    says: [
      {
        when: { time: ['night'] },
        greet: 'I am not here.',
        line: 'I go home at six. If I am seen here at night, then I have also moved, and where would that end?',
      },
      {
        when: { friend: true },
        line: 'Two of you is better. One can look at one thing, and one can kindly not look at another.',
      },
    ],
  },
  {
    id: 'edgar-nodd',
    name: 'Edgar Nodd',
    role: 'Night watchman',
    ...at(-3.4, 11.6),
    y: LAWN,
    turn: 165,
    reach: 2.3,
    greeting: 'All quiet. All thirteen.',
    lines: [
      'From nine in the evening until five. A statue walks while nobody looks at it, and stands as soon as somebody does.',
      'The lady has a lantern, and she knows a pool. She will not go alone, so walk near her, with your back turned.',
      'The gentleman has a snuffer. He follows her. If he comes near enough, click, and she is back at her last rest. So him you look at.',
      'Alone, you look over your shoulder and take turns. With two it goes quicker: one of you admires the gentleman.',
      'They mean no harm, not even he. He was carved tidy, and it is long past bedtime.',
    ],
    after: {
      quest: LAST,
      line: 'All thirteen, I used to say, and they would laugh at me, at the office. I never miscounted. I was early.',
    },
    says: [
      {
        when: { time: ['dawn', 'day', 'dusk'] },
        greet: 'Mm? All quiet.',
      },
      {
        when: { done: WALK },
        line: 'Whoever has been there once may go again. She likes the company, and he likes to be looked at. I think that he always did.',
      },
      {
        when: { weather: ['fog'] },
        line: 'Fog is no good for this. One does not know whether one is looking.',
      },
    ],
  },
];

export const UNMOVED_QUESTS: readonly Quest[] = [
  {
    id: WALK,
    name: 'After You, Madam',
    kind: 'errand',
    giver: 'rosamund-box',
    ask: [
      'There are footprints in my gravel every morning. Large, square, and no toes. I have spoken to the watchman, and he says that he saw nothing.',
      'He says it as if it were his job to see nothing. I would like somebody to see SOMETHING, and to tell me that it is not a statue.',
    ],
    replies: [
      {
        say: 'And if it is a statue?',
        answer: 'Then I would like to know what it wants, and whether it could keep to the edge.',
      },
    ],
    no: 'Then I shall rake it again. I rake it every day. It is very soothing, and it does not help.',
    steps: [
      {
        goal: 'Read four of the plinths before the long water',
        waiting:
          'The three at the front, and one by the water. The names are cut in. They were cut in to last.',
        task: {
          by: 'find',
          label: 'Read the plinth',
          reach: 1.7,
          spots: [
            { id: 'lantern', ...plinth(0) },
            { id: 'snuffer', ...plinth(1) },
            { id: 'umbrella', ...plinth(2) },
            { id: 'book', ...plinth(3) },
          ],
          reads: [
            'LADY WITH A LANTERN. She knows the way. GENTLEMAN WITH A SNUFFER. He knows the hour.',
            'LADY WITH AN UMBRELLA. It has not rained on her yet. SCHOLAR WITH A BOOK. He has read as far as you see.',
            'And small, under each of the four, where moss had grown over it: "Kindly look away."',
          ],
        },
      },
      {
        goal: 'Go beside the lantern at night, until she is where she wants to be',
        waiting:
          'Edgar says from nine in the evening. Near her, and your back to her. And keep an eye on the gentleman. I do not believe a word of it.',
        hints: [
          'If she stands still, then either you are looking at her or you are too far away. Six metres, Edgar says.',
          'Let her go past you, and look back at him. When she is well ahead, walk after her. Then again.',
          'She rests every dozen metres, and never goes back behind a rest. If nothing helps, bring a friend, and have them stare at the gentleman.',
        ],
        task: {
          by: 'visit',
          ...at(0, -17.2),
          reach: 1.6,
          time: ['night'],
          reads: [
            'She has set her lantern down on the rim of a basin, and the basin has water in it, as if it had always had.',
            'The gentleman has taken off his hat. Neither of them has moved, naturally. You did not see a thing.',
          ],
        },
      },
      {
        goal: 'Land two fish in the pool of the lantern',
        waiting:
          'It is there until five in the morning, if she has come to it. On another night she will gladly go again.',
        task: { by: 'catch', count: 2, area: 'far-isles', habitat: 'lantern-pool' },
      },
      {
        goal: 'Tell Rosamund Box what goes about in her garden',
        task: {
          by: 'talk',
          person: 'rosamund-box',
          lines: [
            'A pool. In my court. And it was she who wanted to look at it, every night, and nobody would go with her.',
            '(She looks at the lady for a while. The lady looks past her, very politely.) One might have said something, madam.',
            'I shall leave the rake out. If they are going to walk, they might do the corners.',
          ],
        },
      },
    ],
    prize: { coins: 6000, xp: 6200, bait: { id: 'silver-minnow', count: 16 } },
  },
  {
    id: LAST,
    name: 'The Thirteenth Plinth',
    kind: 'errand',
    giver: 'edgar-nodd',
    needs: { quests: [WALK] },
    soon: 'I count thirteen. Ask me about it when you have been in the court with the lady. You will have to have seen it.',
    ask: [
      'Twelve statues, she says. But there is a plinth in that court with nobody on it, and I have always counted thirteen.',
      'It is somebody who has not come yet. I should like to know what they feel, the others, when they stand. Would you stand there, a while?',
      'Quite still, mind. They notice. But go round and be civil first. One does not simply stand among people.',
    ],
    no: 'It has been empty for so long that it is nearly a habit.',
    steps: [
      {
        goal: 'Bow to three of the statues, by day',
        waiting:
          'The scholar, the one with the harp across the water from him, and the one at the very end on the right.',
        task: {
          by: 'gather',
          parts: [3, 4, 8].map((i, n) => ({
            id: ['scholar', 'harp', 'corner'][n] ?? '',
            goal:
              [
                'Bow to the scholar',
                'Bow to the one with the harp',
                'Bow to the one in the corner',
              ][n] ?? '',
            task: {
              by: 'emote' as const,
              emote: 'bow',
              ...at(UNMOVED_SHAPE.day[i]?.[0] ?? 0, UNMOVED_SHAPE.day[i]?.[1] ?? 0),
              reach: 2.4,
              time: ['dawn', 'day', 'dusk'] as const,
            },
          })),
        },
      },
      {
        goal: 'Stand quite still by the empty plinth in the court, at night',
        waiting:
          'Behind the hedge, with the lady. The plinth is at the left end of the pool. Half a minute. Do not scratch your nose.',
        task: {
          by: 'still',
          ...at(UNMOVED_LAST.x + 0.2, UNMOVED_LAST.z + 1.4),
          reach: 1.1,
          seconds: 30,
          time: ['night'],
          reads: [
            'You stand. After a while your nose itches, and after a while longer it does not matter.',
            'Then you feel it: twelve people who look at you, very kindly, and only now, because you do not move.',
            'On the plinth is a name after all, on the side that one sees from here. It says: "Whoever keeps us company."',
          ],
        },
      },
      {
        goal: 'Tell Edgar Nodd who the thirteenth is',
        task: {
          by: 'talk',
          person: 'edgar-nodd',
          lines: [
            'Whoever keeps them company. (He takes off his cap.) Thirty years I have stood here with my back to them.',
            'And I thought that I was being tactful. I WAS the thirteenth. I had only not turned up at the plinth.',
            'Take this. It was for whoever caught me asleep. Nobody ever did, though I gave them every chance.',
          ],
        },
      },
    ],
    prize: { coins: 7000, xp: 7000, bait: { id: 'glow-grub', count: 18 } },
  },
];

export const UNMOVED_HIDDEN: readonly HiddenPlace[] = [
  {
    id: 'the-shed-chart',
    island: 'the-unmoved',
    name: 'Seven pages of nowhere',
    hint: 'She keeps a chart of where they do not go. She keeps it with the spades.',
    label: 'Look behind the spades',
    ...at(-14.6, 13.6),
    y: LAWN,
    reach: 1.5,
    lines: [
      'Seven plans of the garden, each with a dotted line and "NOT HERE" beside it, in red, underlined.',
      'On the back of the last she has written: "If it were so, it would be seven ways, one to a night, and she would always end at the court."',
      'And under that: "It is not so." It has been rubbed out, and written again.',
    ],
    prize: { coins: 2200, xp: 2200, bait: { id: 'silver-minnow', count: 10 } },
  },
  {
    id: 'the-stone-glove',
    island: 'the-unmoved',
    name: 'A glove',
    hint: 'Somebody of stone has been sitting on a bench at the far left, and has left something.',
    label: 'Pick up the glove',
    ...at(-15.6, -8.5),
    y: LAWN,
    reach: 1.4,
    lines: [
      'It is a glove, and it is granite, and it is still a little warm.',
      'You put it back where it was. In the hollow of its palm somebody has left you something for that.',
    ],
    prize: { coins: 2200, xp: 2200, bait: { id: 'glow-grub', count: 12 } },
  },
];
