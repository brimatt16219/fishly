import { LAWN } from '../maps/rows.ts';
import type { HiddenPlace, Quest, Townsperson } from '../types.ts';
import { FORTS_AT, FORTS_CHAIR } from './fortPretend.ts';

/**
 * Who is at Fort Pretend: two cousins, each in command of a fort, and their grandmother, who
 * is on nobody's side and whose kettle it is.
 */
const at = (x: number, z: number) => ({
  area: 'lanternquay' as const,
  x: Math.round((FORTS_AT.x + x) * 100) / 100,
  z: Math.round((FORTS_AT.z + z) * 100) / 100,
});
const WAR = 'the-kettle-war';
const TEA = 'nobody-won';
/** Children are shorter, with the same size of head. */
const NECK = 0.84;

export const FORT_FOLK: readonly Townsperson[] = [
  {
    id: 'marnie-pinnock',
    name: 'Marnie Pinnock',
    role: 'Admiral of the west fort',
    ...at(-10.8, 7.2),
    y: LAWN,
    turn: 30,
    reach: 2.4,
    neck: NECK,
    greeting: 'Halt! Friend or cousin?',
    lines: [
      'That is OUR kettle. We saw it first. He says that he saw it first, but he had his eyes shut, I checked.',
      'The mark goes round by itself. Fire a bit before it is over a ring, because the ball takes a moment.',
      'The gunpowder is water. We tried sand. We are not to try sand again.',
      'If they hit one and then we hit one, it gets hot twice as quickly. It is the only thing we do together.',
    ],
    after: {
      quest: WAR,
      line: 'You are a Rear Admiral now. That means that you stand at the back.',
    },
    says: [
      {
        when: { time: ['night'] },
        line: 'I am not tired. Admirals sleep standing up. I shall only shut my eyes to listen better.',
      },
      {
        when: { weather: ['rain'] },
        line: 'Rain is just the sky joining in. We have not worked out on whose side.',
      },
    ],
  },
  {
    id: 'bram-pinnock',
    name: 'Bram Pinnock',
    role: 'General of the east fort',
    ...at(10.4, 7.6),
    y: LAWN,
    turn: -30,
    reach: 2.4,
    neck: NECK,
    greeting: 'Password! It is "password".',
    lines: [
      'She has the better flag. I have the better colander. So it is about even.',
      'My spies say that they have a biscuit. My spy is a crab. He is on both sides, like Gran.',
      'Fish go all dizzy where a ball comes down. You have half a minute before they remember who they are.',
      'When it boils we stop. That is the rule. Nobody shoots at tea, not even Marnie.',
    ],
    after: {
      quest: TEA,
      line: 'We won! They won as well. Gran says that this is allowed.',
    },
    says: [
      {
        when: { weather: ['wind'] },
        line: 'In a wind the trousers fly very well. They are the flag. Grandpa has others.',
      },
      {
        when: { done: WAR },
        line: 'You shot for HER. It is all right. I have written it down, and then I dropped it in the sea.',
      },
    ],
  },
  {
    id: 'hetty-pinnock',
    name: 'Hetty Pinnock',
    role: 'Grandmother, neutral',
    ...at(FORTS_CHAIR.x, FORTS_CHAIR.z),
    y: LAWN,
    turn: 0,
    reach: 2.6,
    pose: 'sits',
    neck: 1.02,
    greeting: 'Mind the balls. It is just wet.',
    lines: [
      'I put the kettle down for one minute in June. It has been to war ever since.',
      'I asked them for a cup of tea. They held a council. The council is still sitting.',
      'I knit for both sides. This is a sleeve. They do not know yet whose.',
      'It boils when they forget to be cross and both hit at once. I have not told them. They would stop.',
    ],
    after: {
      quest: TEA,
      line: 'Two sugars, and somebody on either side of me. That was the whole of my plan, dear.',
    },
    says: [
      {
        when: { time: ['dusk'] },
        line: 'Nearly bedtime. Watch: I shall say it aloud, and both forts will go perfectly quiet.',
      },
      {
        when: { weather: ['rain'] },
        line: 'Rain! They think that the sky has joined the other side. Both of them think so.',
      },
    ],
  },
];

export const FORT_QUESTS: readonly Quest[] = [
  {
    id: WAR,
    name: 'The Kettle War',
    kind: 'errand',
    giver: 'marnie-pinnock',
    ask: [
      'You! Can you see over the wall without a box? Then you are a gunner.',
      'We have a cannon, and we have a war. What we have not got is anybody who can aim.',
      'Three rings. Any rings. The other fort is only to be splashed, not hit. Gran has a rule about it.',
    ],
    replies: [
      { say: 'What is the war about?', answer: 'The kettle. And his FACE. But mainly the kettle.' },
      {
        say: 'Who is winning?',
        answer: 'We are. He thinks that he is, which is the sort of thing he would think.',
      },
    ],
    no: 'Then you are a civilian. Civilians have to stand over there and be impressed.',
    steps: [
      {
        goal: 'Hit three rings with a splash cannon',
        waiting: 'Stand by the cannon and look at the mark. Fire when it goes over a ring.',
        hints: [
          'The mark goes round by itself. Wait for it, and press as it comes to a ring.',
          'A ball is in the air for a moment, and the rings drift. Fire a little early.',
          'A ring that was hit goes under for a while. Try for one of the others.',
        ],
        task: { by: 'act', act: 'ring-hit', count: 3 },
      },
      {
        goal: 'Land two fish that are seeing stars',
        waiting: 'Where the ring went under! Quickly, before they remember which way is up.',
        hints: [
          'Hit a ring, then walk to the edge and cast to where it was. They are dazed for half a minute.',
          'The water there goes pale, with stars over it. Cast right into the pale part.',
          'Gone too soon? Hit another ring. There are three, and the children hit one now and then as well.',
        ],
        task: { by: 'catch', count: 2, area: 'near-isles', habitat: 'dazed-water' },
      },
      {
        goal: 'Report to Admiral Marnie',
        task: {
          by: 'talk',
          person: 'marnie-pinnock',
          lines: [
            'Three rings and two prisoners! (She salutes, and her saucepan comes down over her eyes.)',
            'I hereby make you Rear Admiral. Here is your pay. It was going to be for sweets, so spend it well.',
            'Between us: if we won, I should have to give the kettle to Gran, and then it would be over.',
          ],
        },
      },
    ],
    prize: { coins: 140, xp: 220, bait: { id: 'lugworm', count: 10 } },
  },
  {
    id: TEA,
    name: 'Nobody Won',
    kind: 'errand',
    giver: 'hetty-pinnock',
    needs: { quests: [WAR] },
    soon: 'I have something to ask, dear. But go and be a gunner first. She has been hoping for one since June.',
    ask: [
      'I should like a cup of tea. I have liked one since June.',
      'It takes both forts to get that kettle hot. They have never once noticed.',
      'You could be on both sides for a while. I always am. One sees more.',
    ],
    no: 'Never mind, dear. It has kept since June. It will not go stronger.',
    steps: [
      {
        goal: 'Be there when the kettle boils',
        waiting:
          'Eight good splashes, or fewer if both sides take turns. The little lights on it say how many.',
        hints: [
          'Every ring that is hit warms the kettle. One from the west and one from the east count double.',
          'The children shoot by themselves now and then. Hit a ring from the other side just after they do.',
          'Take a friend along, one at each cannon. And keep at it: it cools after two minutes without a hit.',
        ],
        task: { by: 'act', act: 'tea', count: 1 },
      },
      {
        goal: 'Land two fish while there is tea',
        waiting:
          'While the kettle steams they come from all over. There is a minute of it, each time.',
        hints: [
          'While it steams, any spot between the forts will do. Cast at once.',
          'Too late for this pot? Warm it again: ring by ring, from both sides in turn.',
          'Two people at the cannons, and then two lines in the water. It is quicker than knitting.',
        ],
        task: { by: 'catch', count: 2, area: 'near-isles', habitat: 'truce-water' },
      },
      {
        goal: 'Take a cup of tea to General Bram',
        waiting: 'He takes three sugars, and says that he takes none.',
        task: {
          by: 'talk',
          person: 'bram-pinnock',
          lines: [
            'Is that tea? From the kettle? The ENEMY kettle? ...Has it got sugar in it?',
            'We could have a war about the biscuits instead. After this cup.',
            'Tell Gran that we never minded about the kettle. It is only that Marnie goes home in September.',
          ],
        },
      },
      {
        goal: 'Tell Hetty Pinnock what the war was about',
        task: {
          by: 'talk',
          person: 'hetty-pinnock',
          lines: [
            'In September. Yes. I had wondered what they were so careful not to win.',
            '(She unravels the sleeve a little.) Then it is a long sleeve. It will take me until next June.',
            'Here, dear, for the gunner. And drink up. They are both looking at the kettle again.',
          ],
        },
      },
    ],
    prize: { coins: 260, xp: 420, bait: { id: 'glow-grub', count: 10 } },
  },
];

export const FORT_HIDDEN: readonly HiddenPlace[] = [
  {
    id: 'the-war-room',
    island: 'fort-pretend',
    name: 'Under the war table',
    hint: 'An admiral at Fort Pretend keeps her plans under a table.',
    label: 'Look under the blanket',
    ...at(-11, 5.4),
    y: LAWN,
    reach: 1.3,
    lines: [
      'A map of the other fort, in chalk, and very exact. There is a cross on it, and a biscuit on the cross.',
      'It is not a target. It is where she leaves one for him, every evening, before the attack.',
    ],
    prize: { coins: 60, xp: 90, bait: { id: 'shore-shrimp', count: 8 } },
  },
  {
    id: 'the-second-kettle',
    island: 'fort-pretend',
    name: 'In the knitting basket',
    hint: 'Somebody neutral at Fort Pretend hides it under her wool.',
    label: 'Look under the wool',
    ...at(6.5, 10.9),
    y: LAWN,
    reach: 1.2,
    lines: [
      'Red wool, blue wool, and right at the bottom another kettle. It is quite new, and it is full.',
      '"Oh, that," says Hetty, without looking up. "I could have had tea at any time. That was never it."',
    ],
    prize: { coins: 60, xp: 90, bait: { id: 'peeler-crab', count: 5 } },
  },
];
