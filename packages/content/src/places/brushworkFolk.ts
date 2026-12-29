import { LAWN } from '../maps/rows.ts';
import type { HiddenPlace, Quest, Townsperson } from '../types.ts';
import { BRUSHWORK_AT } from './brushworkCove.ts';

/**
 * Who is at Brushwork Cove: a scholar who has never been sure of anything, which is why he is
 * so careful, and his great-niece, who is sure of everything.
 */
const at = (x: number, z: number) => ({
  area: 'lanternquay' as const,
  x: Math.round((BRUSHWORK_AT.x + x) * 100) / 100,
  z: Math.round((BRUSHWORK_AT.z + z) * 100) / 100,
});
const THINK = 'as-you-think-they-went';
const ONE = 'all-of-one-animal';

export const BRUSHWORK_FOLK: readonly Townsperson[] = [
  {
    id: 'sedgewick-thrimble',
    name: 'Sedgewick Thrimble',
    role: 'Scholar of bones',
    ...at(6.6, 8.2),
    y: LAWN,
    turn: -30,
    // To Old Daylight, for one evening (`of-this-year` in `daylightTale.ts`).
    travels: true,
    reach: 2.4,
    greeting: 'Softly! There is a rib here.',
    lines: [
      'Three strokes with the brush, no more. The fourth is always the one that one is sorry for.',
      'Four animals lay here, one on top of the other. They have got mixed. So have I.',
      'Lay them as you think they went. I do not say "wrong". I say "bold".',
      'At dusk they get up from the table and swim. I had put a leg on a neck once. It waved.',
    ],
    after: {
      quest: ONE,
      line: 'I had the tail on the front for eleven years. One is so glad to have been wrong, afterwards.',
    },
    says: [
      {
        when: { time: ['night'] },
        line: 'There! There it goes. Do not write anything down. One can write in the daytime.',
      },
      {
        when: { weather: ['rain'] },
        line: 'Rain is the oldest brush there is. It is only not very careful.',
      },
    ],
  },
  {
    id: 'tilda-thrimble',
    name: 'Tilda Thrimble',
    role: 'His great-niece',
    ...at(-6.4, 7.6),
    y: LAWN,
    turn: 30,
    reach: 2.3,
    greeting: 'I found a KNEE!',
    lines: [
      'Uncle wants them right. I want them with the tail of the one and the head of the other. Those DANCE.',
      'There are four heads and four of everything. That makes two hundred and fifty-six. I did it on my fingers.',
      'If you put the bones on at night, it goes under, and comes up new. It does not mind. I asked it.',
      'Other fish come for the wrong ones. They have never seen anything like it either.',
    ],
    after: {
      quest: THINK,
      line: 'Yours waved at me! I think. It was the leg, or the neck. One of them waved.',
    },
    says: [
      {
        when: { time: ['night'] },
        line: 'I am allowed to stay up. It is for SCIENCE. Look, look, it is coming round!',
      },
      {
        when: { weather: ['rain'] },
        line: 'When it rains the chalk goes to porridge. I have made a tooth out of it. Do not tell Uncle.',
      },
    ],
  },
];

export const BRUSHWORK_QUESTS: readonly Quest[] = [
  {
    id: THINK,
    name: 'As You Think They Went',
    kind: 'errand',
    giver: 'sedgewick-thrimble',
    ask: [
      'You have steady hands. No, do not look at them. They were steady before you looked.',
      'I laid one out on the table, with a bone from each of four animals. I was tired. It swims like that.',
      'Would you try? Brush some more free, and lay it as you think it went. You cannot do worse.',
    ],
    replies: [
      { say: 'What if I get it wrong?', answer: 'Then we shall be the first who ever saw one.' },
      {
        say: 'They swim?',
        answer: 'At night. I have not told the others. They would want a paper.',
      },
    ],
    no: 'Quite right. One should think about bones for a while first. I took nine years.',
    steps: [
      {
        goal: 'Brush three bones out of the squares',
        waiting: 'The squares with string round them. Three strokes each. Softly, softly.',
        hints: [
          'There are five squares, on both arms of the beach. Stand beside one and brush.',
          'After its bone a square rests for a little while. Go on to the next one.',
          'Brush together with somebody, and the bone counts for you both.',
        ],
        task: { by: 'act', act: 'bone', count: 3 },
      },
      {
        goal: 'Lay a bone, and see at night what swims',
        waiting:
          'Any place at the table, any bone. Then wait for the lamps. It comes up by itself.',
        hints: [
          'Stand before a part of the animal on the long table, and lay the next bone there.',
          'It comes up in the evening, a little after half past seven. You have to be here.',
          'If it is night already, lay another bone: it goes under, and comes up as you have it.',
        ],
        task: { by: 'act', act: 'beast', count: 1 },
      },
      {
        goal: 'Land two fish while a wrong one swims',
        waiting: 'Wrong? Bold! See what has come to look at it. I have never seen some of them.',
        hints: [
          'Fish in the cove at night, while an animal of mixed bones swims in it.',
          'If all four bones are of one animal it is right, and others come. Change one.',
          'As it lies in the morning it is always wrong. The poor man lays it out himself.',
        ],
        task: { by: 'catch', count: 2, area: 'far-isles', habitat: 'wrong-beast' },
      },
      {
        goal: 'Tell Sedgewick Thrimble what you saw',
        task: {
          by: 'talk',
          person: 'sedgewick-thrimble',
          lines: [
            'It turned round to look at its own legs? Mine did that as well. The first night.',
            'I was so ashamed of it. And then it swam over, and put its head on the beach, there, by my boots.',
            'It did not know that it was wrong, you see. I have been a good deal happier since.',
          ],
        },
      },
    ],
    prize: { coins: 2600, xp: 2600, bait: { id: 'silver-minnow', count: 10 } },
  },
  {
    id: ONE,
    name: 'All of One Animal',
    kind: 'errand',
    giver: 'sedgewick-thrimble',
    needs: { quests: [THINK] },
    ask: [
      'I should like to see one of them whole. Once. As it was.',
      'Four bones of the same animal. We have them all, or nearly. I only cannot see which belong together.',
      'You have been looking at them with fresh eyes. Mine have chalk in them.',
    ],
    no: 'No hurry. They have waited rather longer than either of us.',
    steps: [
      {
        goal: 'Land two fish while a right one swims',
        waiting: 'All four of one animal. Look at the colour of the bone, and at how thick it is.',
        hints: [
          'Each animal has bones of its own colour: cream, rust, blue and green.',
          'Brush until you have four of one colour, lay them, and wait for the night, or lay them then.',
          'In the morning everything is mixed again. Lay it and fish in the same night.',
        ],
        task: { by: 'catch', count: 2, area: 'far-isles', habitat: 'right-beast' },
      },
      {
        goal: 'Keep still by the cove at night',
        waiting:
          'It comes to the beach before my table when nobody stirs. Do go. I have had my turn.',
        task: {
          by: 'still',
          ...at(0, 3.2),
          reach: 1.8,
          seconds: 20,
          time: ['night'],
          reads: [
            'It comes in quite slowly, and lies in the shallow water with its chin on the chalk.',
            'It breathes out. It smells of very old rain. Then it goes back, and round, and round.',
          ],
        },
      },
      {
        goal: 'Go back to Sedgewick Thrimble',
        task: {
          by: 'talk',
          person: 'sedgewick-thrimble',
          lines: [
            'So that is how it went. Yes. Of course. One can see it, once one has seen it.',
            'Tomorrow it will lie there mixed again. I could write down which is which. I have the pencil here.',
            '(He puts it away.) No. Somebody else should have the pleasure of it. Would you like some tea?',
          ],
        },
      },
    ],
    prize: { coins: 3000, xp: 3000, bait: { id: 'glow-grub', count: 14 } },
  },
];

export const BRUSHWORK_HIDDEN: readonly HiddenPlace[] = [
  {
    id: 'the-spoon-that-bent',
    island: 'brushwork-cove',
    name: 'The bent spoon',
    hint: 'Eleven spoons in a row in the chalk. One of them is bent.',
    label: 'Pull at the bent spoon',
    ...at(-8.8, 11),
    y: LAWN,
    reach: 1.2,
    lines: [
      'It does not come. Under it is something as large as a table, and it has bent every spoon so far.',
      'Beside it a small flag has been stuck in the chalk. There is a face on it, with its eyes shut.',
    ],
    prize: { coins: 900, xp: 900, bait: { id: 'silver-minnow', count: 6 } },
  },
  {
    id: 'the-eleven-years',
    island: 'brushwork-cove',
    name: 'Behind the shed',
    hint: 'A careful man keeps his mistakes behind a shed of chalk.',
    label: 'Look behind the shed',
    ...at(14.6, 8.6),
    y: LAWN,
    reach: 1.3,
    lines: [
      'Drawings, pinned to the back wall, year by year. In every one of them the tail is on the front.',
      'In the last one it is not. Somebody small has drawn a hat on it, and he has kept it like that.',
    ],
    prize: { coins: 900, xp: 900, bait: { id: 'eel-strip', count: 8 } },
  },
];
