import type { HiddenPlace, Quest, Rod, Townsperson } from '../types.ts';
import { CHEST, inChest } from './bellows.ts';

/** Who works in the Bellows. Every line must be true of the game, as in `townsfolk.ts`. */
export const BELLOWS_FOLK: readonly Townsperson[] = [
  {
    id: 'phyllida',
    name: 'Phyllida Rales',
    role: 'Chest doctor',
    area: 'lanternquay',
    ...inChest(-14.2, 8.1),
    y: CHEST.floor,
    turn: 70,
    reach: 2.2,
    greeting: 'Hush. He is about to breathe.',
    lines: [
      'Up there he only snores. Down here he breathes, once every three minutes, and he means it.',
      'In, and the lava sinks, and there are ledges to walk on. Out, and there are none.',
      'A deep sound comes first, always. You then have a quarter of a minute to be off the ledges.',
      'His breastbone never goes under, nor the shelf by his heart. You can sit a breath out on either.',
      'The big ones come up with the fire. The biggest keeps to the far side, under his heart.',
      'If he catches you, you are blown back to the door, and I say that I told you so.',
    ],
    after: {
      quest: 'say-ninety-nine',
      line: 'I read him my notes. He slept through all of them. An excellent patient.',
    },
    says: [
      {
        when: { done: 'something-to-hold', days: 1 },
        line: 'He has breathed more slowly ever since somebody gave him a whale. I have written it down. "Whale."',
      },
      {
        when: { weather: ['storm'] },
        line: 'They tell me that there is a storm up there. Down here we would call that a sigh.',
      },
      {
        when: { met: 'long' },
        greet: 'Back again? Breathe in.',
        line: 'And out. ... Yes. You have been somewhere damp, and you have not been going to bed.',
      },
      {
        when: { friend: true },
        line: 'Two visitors at once. If you must run, do not run in step. He has felt that before, and he laughed.',
      },
    ],
  },
];

/** What is asked for in the Bellows, by the rules of `quests.ts`. */
export const BELLOWS_QUESTS: readonly Quest[] = [
  {
    id: 'say-ninety-nine',
    name: 'Say Ninety-Nine',
    kind: 'errand',
    giver: 'phyllida',
    needs: { level: 52 },
    soon: 'I want somebody to listen to him from the front. At level 52, I should say. He is very loud.',
    ask: [
      'Eleven years I have looked after this chest, and I have never heard it from the front. My knees.',
      'Take my trumpet. Listen at his breastbone, and then out on the shelf, under the heart.',
      'Go while he breathes in. The ledges are quite dry then, and hardly warm.',
    ],
    steps: [
      {
        goal: 'Listen at the breastbone, over the ledges',
        waiting: 'Wait for him to breathe in. Then walk, and do not dawdle.',
        task: {
          by: 'find',
          label: 'Listen',
          reach: 1.9,
          spots: [{ id: 'breastbone', ...inChest(-2.6, -2), y: CHEST.bone }],
          reads: [
            'A long way down, something like the sea in a shell. In, and hold, and out.',
            'There is a whistle at the top of it. Somebody small may be living there.',
          ],
        },
      },
      {
        goal: 'Listen under his heart, on the far shelf',
        waiting: 'On from the breastbone, to the right. You will feel it before you hear it.',
        task: {
          by: 'find',
          label: 'Listen',
          reach: 1.9,
          spots: [{ id: 'heart', ...inChest(12, -7), y: CHEST.bone }],
          reads: [
            'One beat. You count to nine. Then another.',
            'It is not a worried sound. It is the sound of somebody with nowhere to be.',
          ],
        },
      },
      {
        goal: 'Land fish from the risen fire',
        waiting: 'As he breathes out it rises, and they rise with it. What do they look like?',
        task: { by: 'catch', count: 2, area: 'ember-isles', habitat: 'risen-fire' },
      },
      {
        goal: 'Tell Phyllida Rales how his chest is',
        task: {
          by: 'talk',
          person: 'phyllida',
          lines: [
            'Nine? He was at eight when I came. He is getting better at it. So few people do.',
            'This is what I had for poking the fire. It holds its breath so nicely that I never dared.',
          ],
        },
      },
    ],
    prize: { coins: 2500, xp: 4500, rod: 'held-breath-rod' },
  },
];

/**
 * The rod of the Bellows, born heat-proof. A fish that is let slip gets away
 * from it only slowly, which no other rod does. In everything else it stays
 * behind what coins buy at its level.
 */
export const BELLOWS_RODS: readonly Rod[] = [
  {
    id: 'held-breath-rod',
    name: 'Held Breath',
    description: 'It breathes in as you hook a fish, and does not breathe out until you have it.',
    path: 'quest',
    soldIn: null,
    price: 0,
    worth: 70_000,
    level: 52,
    stats: { lure: 28, luck: 86, control: 20, calm: 22, strength: 6000 },
    heatproof: true,
    gives: { reel: { drain: 0.6 }, breathes: { wide: 1.3, narrows: 1.5, swells: 2.5 } },
    effect: { kind: 'embers', colors: [0xfff2b0, 0xf79a3e, 0xc24a3e], rate: 0.9, burst: 9 },
  },
];

/** What nobody points to in the Bellows, by the rules of `hidden.ts`. Its hatch is the first of them. */
export const BELLOWS_HIDDEN = (hatch: { x: number; z: number; reach: number }, y: number) =>
  [
    {
      id: 'the-bellows',
      island: 'emberjaw-caldera',
      name: 'The Bellows',
      hint: 'The smith lights nothing. She opens the back door.',
      label: 'Open the hatch',
      ...hatch,
      y,
      lines: [
        'The wheel turns by itself, as if it had been waiting. Warm air comes up, and stops, and goes down.',
        'Iron rungs, a red light, and the sound of somebody very large with nothing on their mind.',
      ],
      prize: { coins: 1500, xp: 2000 },
    },
    {
      id: 'swallowed-boat',
      island: 'emberjaw-caldera',
      name: 'What he swallowed',
      hint: 'He ate a boat once. It is by his heart still.',
      label: 'Look in the boat',
      ...inChest(12.9, -7.2),
      y: CHEST.bone,
      reach: 1.7,
      lines: [
        'A rowing boat, quite whole, with the oars shipped and a tea towel folded on the seat.',
        'Burnt into the stern in a careful hand: "PATIENCE". Under that, smaller: "went in. Came to no harm."',
        'There is a tin under the seat, with a note on it: "I shall not need this where I am going, which is out."',
      ],
      prize: { coins: 2500, xp: 2500, bait: { id: 'goldleaf-minnow', count: 6 } },
    },
  ] satisfies HiddenPlace[];
