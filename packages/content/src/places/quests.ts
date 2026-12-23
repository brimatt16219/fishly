import type { Quest } from '../types.ts';

/** What the people of the small places ask for (`quests.ts`). */
export const ISLES_QUESTS: readonly Quest[] = [
  {
    id: 'what-fell-today',
    name: 'What Fell Today',
    kind: 'errand',
    giver: 'damaris',
    ask: [
      'I keep a book of who came up for what. It is the only honest way to know which trees are happy.',
      'Shake down one of each and see who comes. A Rudd for the apples, and I will tell you the next.',
    ],
    steps: [
      {
        goal: 'Land a Russet Rudd among red apples',
        waiting: 'Red apples for a Russet Rudd. Cast where they float, not where they fell from.',
        hidden: true,
        task: { by: 'catch', count: 1, fish: 'russet-rudd' },
      },
      {
        goal: 'Land a Pearbelly among yellow pears',
        waiting: 'Pears, for a Pearbelly. It is mostly behind itself. You will know it.',
        hidden: true,
        task: { by: 'catch', count: 1, fish: 'pearbelly' },
      },
      {
        goal: 'Land a Damson Loach among plums',
        waiting: 'Plums, for a Damson Loach. It likes the evening best, as we all do.',
        hidden: true,
        task: { by: 'catch', count: 1, fish: 'damson-loach' },
      },
      {
        goal: 'Tell Damaris who came up',
        task: {
          by: 'talk',
          person: 'damaris',
          lines: [
            'All three, and on speaking terms. I shall write that down before one of them changes its mind.',
            "Here is an apple for your line. The first bite was the stream's.",
          ],
        },
      },
    ],
    prize: { coins: 420, xp: 450, bait: { id: 'glow-grub', count: 10 } },
  },
];
