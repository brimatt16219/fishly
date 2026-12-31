import type { HiddenPlace, Quest, Townsperson } from '../types.ts';
import { COPPER_GROUND, COPPERWOOD_AT, COPPERWOOD_SHAPE } from './copperwood.ts';

/**
 * Who is in Copperwood: a piano tuner who came to tune one tree, and a careful man who sits
 * where lightning has struck already, since it never strikes the same place twice.
 */
const at = (x: number, z: number) => ({
  area: 'lanternquay' as const,
  x: Math.round((COPPERWOOD_AT.x + x) * 100) / 100,
  z: Math.round((COPPERWOOD_AT.z + z) * 100) / 100,
});
const TUNE = 'a-note-ahead';
const TWICE = 'never-twice';
const [, , , fourth = { x: 0, z: 0 }] = COPPERWOOD_SHAPE.trees;

export const COPPERWOOD_FOLK: readonly Townsperson[] = [
  {
    id: 'ottoline-pitch',
    name: 'Ottoline Pitch',
    role: 'Piano tuner',
    ...at(1.6, 2.6),
    y: COPPER_GROUND,
    turn: 10,
    reach: 2.3,
    greeting: 'Shh. Hear that? A shade flat.',
    lines: [
      'I came to tune one tree. That was nine years ago. When one is right, the next is wrong.',
      'High means soon, low means late. Go round them all with an ear, and you have the round.',
      'Say which one is next, out loud, at its trunk. If you are right, the pool knows that it was you.',
      'The round is the same all day. At midnight it changes, and I start again. I would not have it otherwise.',
      'If you cannot hear it, count the lit fruit: three for soon, two for later, one for go and have lunch.',
    ],
    after: {
      quest: TUNE,
      line: 'You hear it now, do you not? You cannot stop hearing it. I did try to warn you. No, I did not.',
    },
    says: [
      {
        when: { weather: ['storm'] },
        line: 'A storm as well! Everybody playing at once, and nobody has looked at the notes.',
      },
      {
        when: { time: ['night'] },
        line: 'Midnight is the best of it. A quarter of a minute in which nobody knows anything, not even the trees.',
      },
    ],
  },
  {
    id: 'humphrey-stook',
    name: 'Humphrey Stook',
    role: 'Very careful',
    ...at(-3.2, -2.6),
    y: COPPER_GROUND,
    turn: 40,
    reach: 2.3,
    greeting: 'Mind your head. And the rest.',
    lines: [
      'Lightning never strikes the same place twice. So I live in a wood where it has struck everywhere.',
      'Rubber boots, rubber hat, rubber umbrella. I squeak a little. I find it a comfort.',
      'It has struck that tree again since breakfast, you say? Then that was a different place. They look alike.',
      'I moved here from the coast. A gull looked at me.',
    ],
    after: {
      quest: TWICE,
      line: 'I have counted since you left. Eighteen a day. I have decided to call them all the first.',
    },
    says: [
      {
        when: { weather: ['rain', 'storm'] },
        greet: 'Rain! Under the umbrella, quick.',
        line: 'Water and copper. Two of my least favourite things, and now they have met.',
      },
      {
        when: { time: ['night'] },
        line: 'I sleep standing up, on one foot. Less of me touches the ground.',
      },
    ],
  },
];

export const COPPERWOOD_QUESTS: readonly Quest[] = [
  {
    id: TUNE,
    name: 'A Note Ahead',
    kind: 'errand',
    giver: 'ottoline-pitch',
    ask: [
      'You have ears. Two, and level. Do you know how rare that is, on fishermen?',
      'The lightning plays a tune on these trees, the same six notes all day. I know it backwards.',
      'I want to know whether somebody else can hear it, or whether I have been alone in a wood for too long.',
    ],
    replies: [
      {
        say: 'Is it not dangerous?',
        answer: 'It has never hit anybody. It is not playing US.',
      },
      {
        say: 'How does the tune go?',
        answer: 'That is what I am asking you. If I hum it, you will hear me, and not the trees.',
      },
    ],
    no: 'Then walk softly on your way out. That one there is thinking.',
    steps: [
      {
        goal: 'Put an ear to four of the great trees',
        waiting: 'Right up against the trunk. It tickles. High is soon, and low is late.',
        task: { by: 'act', act: 'listen', count: 4 },
      },
      {
        goal: 'Say rightly which tree is struck next',
        waiting: 'Twice, so that I know that it was not luck. Wrong ones do not count, nor cost.',
        hints: [
          'Six trees, and each is struck once before any is struck again. So it is never the last one.',
          'Two trees hum high at any time. When one of them is struck, the other is the next.',
          'Watch one whole round, eight minutes, and write it down. It is the same until midnight.',
        ],
        task: { by: 'act', act: 'guess', count: 2 },
      },
      {
        goal: 'Land two fish in a pool that you said',
        waiting: 'It stays awake for whoever said so, from that strike to the next one.',
        task: { by: 'catch', count: 2, area: 'far-isles', habitat: 'called-pool' },
      },
      {
        goal: 'Tell Ottoline Pitch that you hear it too',
        task: {
          by: 'talk',
          person: 'ottoline-pitch',
          lines: [
            'You said so before it struck. Twice. (She sits down on the bench, rather suddenly.)',
            'Nine years I have thought: Ottoline, there is no tune. There is weather, and there is you.',
            'It IS a little flat, though. The fourth note. You heard that as well. Tell me that you heard that.',
          ],
        },
      },
    ],
    prize: { coins: 8500, xp: 9000, bait: { id: 'silver-minnow', count: 18 } },
  },
  {
    id: TWICE,
    name: 'Never Twice',
    kind: 'errand',
    giver: 'humphrey-stook',
    needs: { quests: [TUNE] },
    soon: 'A person who knows where it will strike? Talk to Ottoline first. I need to be sure of you.',
    ask: [
      'I have a principle. It never strikes the same place twice. I have built a whole life on it, and a shelter.',
      'But I have begun to hear counting. At night, in my own voice. I must know, and I will not go near.',
      'You seem expendable. I mean dependable.',
    ],
    no: 'Quite right. I would not go either. I did not, in fact, for eleven years.',
    steps: [
      {
        goal: 'Stand by a great tree as it is struck',
        waiting:
          'Three times. Within six metres. Hold your hat. If your hair stands up, that is only interest.',
        task: { by: 'act', act: 'struck', count: 3 },
      },
      {
        goal: 'Stand still at the tree at the back left',
        waiting:
          'Twenty seconds. That is where I stood once. Listen to whether it bears me a grudge.',
        task: {
          by: 'still',
          x: at(fourth.x, fourth.z).x,
          z: at(fourth.x, fourth.z + 1.4).z,
          reach: 1.8,
          seconds: 20,
          reads: [
            'The bark is warm. There are marks in it, one over the other, as many as leaves.',
            'At the height of a tall man with an umbrella there is one place without any. It went round him.',
          ],
        },
      },
      {
        goal: 'Tell Humphrey Stook what the tree remembers',
        task: {
          by: 'talk',
          person: 'humphrey-stook',
          lines: [
            'Again and again. The same place. All of them. (He closes the umbrella. He opens it again.)',
            'And it went ROUND me. It could have. Eighteen times a day it could have, and it looked where it was going.',
            'So it is not that it never strikes twice. It is that it is careful. Well! We have that in common.',
          ],
        },
      },
    ],
    prize: { coins: 9000, xp: 9500, bait: { id: 'glow-grub', count: 20 } },
  },
];

export const COPPERWOOD_HIDDEN: readonly HiddenPlace[] = [
  {
    id: 'the-tuning-stump',
    island: 'copperwood',
    name: 'The first tree she tuned',
    hint: 'One tree in Copperwood is only a stump, and hums anyway.',
    label: 'Lay a hand on the stump',
    ...at(1.4, -5),
    y: COPPER_GROUND,
    reach: 1.5,
    lines: [
      'It hums under your hand, very low, and it is perfectly in tune.',
      'Cut into the rim with a small file: "Done. Do not touch." And under it: "O.P., year one."',
      'She has never told anybody that one of them is finished.',
    ],
    prize: { coins: 2800, xp: 2800, bait: { id: 'silver-minnow', count: 12 } },
  },
  {
    id: 'the-rubber-gull',
    island: 'copperwood',
    name: 'A gull of rubber',
    hint: 'A careful man in Copperwood keeps an enemy behind him.',
    label: 'Look behind the shelter',
    ...at(-6.2, -4.9),
    y: COPPER_GROUND,
    reach: 1.5,
    lines: [
      'A rubber gull on a stick. It has been set down so that it looks the other way.',
      'Round its neck hangs a note: "PRACTICE. Two minutes a day. Do not give in."',
    ],
    prize: { coins: 2800, xp: 2800, bait: { id: 'peeler-crab', count: 12 } },
  },
];
