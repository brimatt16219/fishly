import { LAWN, SAND } from '../maps/rows.ts';
import type { Bobber, HiddenPlace, Quest, Rod } from '../types.ts';
import { QUARTERHOLM_AT } from './quarterholm.ts';

const at = (x: number, z: number) => ({
  x: Math.round((QUARTERHOLM_AT.x + x) * 100) / 100,
  z: Math.round((QUARTERHOLM_AT.z + z) * 100) / 100,
});
const spot = (id: string, x: number, z: number) => ({ id, ...at(x, z), y: LAWN });
const far = 'far-isles';

/** What is asked for on Quarterholm, by the rules of `quests.ts`. */
export const QUARTERHOLM_QUESTS: readonly Quest[] = [
  {
    // Teaches the round. Whoever does it in one go has the basin open at its last step.
    id: 'once-round',
    name: 'Once Round',
    kind: 'errand',
    giver: 'hesper',
    ask: [
      'I have had this garden forty years, which makes a hundred and sixty springs. I would like a day off.',
      'There is one, too. It is in the basin, under the lid. Take a fish from each pond, spring first, and it opens.',
      'Stand in the season you fish in, mind. Reaching over the line does not count.',
    ],
    steps: [
      {
        goal: 'Land a fish in the Blossom Pond',
        waiting:
          'Spring, over on the far side with the pink trees. It is as good a place to begin as any.',
        task: { by: 'catch', count: 1, area: far, habitat: 'blossom-pond' },
      },
      {
        goal: 'Land a fish in Midsummer Pool',
        waiting: 'Summer next. Straight over the line and into the wheat.',
        task: { by: 'catch', count: 1, area: far, habitat: 'midsummer-pool' },
      },
      {
        goal: 'Land a fish in Leaffall Tarn',
        waiting: 'Autumn. Behind me. Mind the heap, I have only just made it.',
        task: { by: 'catch', count: 1, area: far, habitat: 'leaffall-tarn' },
      },
      {
        goal: 'Land a fish from the Ice Hole',
        waiting: 'Winter to finish. Tobit is there. He will want to buy it.',
        task: { by: 'catch', count: 1, area: far, habitat: 'ice-hole' },
      },
      {
        goal: 'Fish in the Odd Day while the lid is open',
        waiting:
          'The lid shuts again after three minutes. Go round once more, one from each pond in turn, and it opens.',
        task: { by: 'catch', count: 1, area: far, habitat: 'odd-day' },
      },
      {
        goal: 'Tell Hesper about her day off',
        task: {
          by: 'talk',
          person: 'hesper',
          lines: [
            'And? Was it warm? Did it rain? No, do not tell me. I shall have it as a surprise.',
            'Take this. Somebody made it of me, and I cannot be raking that one as well.',
          ],
        },
      },
    ],
    prize: { coins: 900, xp: 1400, bait: { id: 'silver-minnow', count: 8 } },
  },
  {
    id: 'five-good-questions',
    name: 'Five Good Questions',
    kind: 'chain',
    giver: 'odd-gate',
    needs: { level: 20 },
    soon: 'I have five good questions. I keep them for level 20. One must draw a line somewhere, and I am a gate.',
    ask: [
      'I ask four questions of whoever wishes to pass. That is what a gate is for.',
      'Nobody has ever wished to pass. You are standing beside me. But I have the questions ready, so.',
      'The answers are all on this island, one to a season. Do not tell me. Go and touch it.',
    ],
    steps: [
      {
        goal: 'Built with a mouth, and one is not theirs',
        waiting: 'Built with a mouth. No hands were used. It is not far up, and it is spring.',
        hidden: true,
        task: {
          by: 'find',
          label: 'Look into the nest',
          reach: 1.9,
          spots: [spot('odd-nest', 15.2, -2.8)],
          reads: ['Two blue eggs and an orange one. Something in the orange one is knocking.'],
        },
      },
      {
        goal: 'A thousand live here. Knock, and all answer',
        waiting: 'They are at home. They are always at home, in summer. You need only knock.',
        hidden: true,
        task: {
          by: 'find',
          label: 'Knock on the hive',
          reach: 1.9,
          spots: [spot('odd-hive', 16.6, 7.6)],
          reads: [
            'A pause. Then a hum, on one long note, which means either "come in" or "do not".',
          ],
        },
      },
      {
        goal: 'One leg, a hat, and up in a single night',
        waiting: 'One leg. One hat. Dreadful manners: it keeps it on indoors. Autumn.',
        hidden: true,
        task: {
          by: 'find',
          label: 'Lift its hat',
          reach: 2,
          spots: [spot('odd-hat', -12.0, 5.4)],
          reads: ['It does not come off. You both pretend that you were only being polite.'],
        },
      },
      {
        goal: 'Children made it. The ground will drink it',
        waiting:
          'It has a better hat than the last one. It will be there all winter, and here that is a long time.',
        hidden: true,
        task: {
          by: 'find',
          label: 'Shake its hand',
          reach: 1.9,
          spots: [spot('odd-hand', -4.8, -12.0)],
          reads: ['The twig is cold, and the grip is surprisingly firm.'],
        },
      },
      {
        goal: 'Tell the gate that you have all four',
        task: {
          by: 'talk',
          person: 'odd-gate',
          lines: [
            'The nest, the hive, the toadstool and the snowman. I could see you from here. I am in the middle.',
            'You may pass. ... You see? Nothing. It is always the same. So I have thought of a fifth.',
            'What goes only the way it has been? It swims in the day left over. Land me one.',
          ],
        },
      },
      {
        goal: 'Land what goes only the way it has been',
        waiting:
          'It has its eyes at the back, and swims in the basin, once you have fished your way round the year.',
        hidden: true,
        task: { by: 'catch', count: 1, fish: 'yesterfin' },
      },
      {
        goal: 'Give the gate your answer',
        task: {
          by: 'talk',
          person: 'odd-gate',
          lines: [
            'A Yesterfin. Yes. I had begun to think that I had made it up.',
            'This has been leaning on me since before the paint. It does everything at the wrong time. You will get on.',
          ],
        },
      },
    ],
    prize: { coins: 1200, xp: 2200, rod: 'contrary-rod' },
  },
];

export const QUARTERHOLM_BOBBERS: readonly Bobber[] = [
  {
    id: 'shaken-globe',
    name: 'Shaken Globe',
    description: 'A very small island in very small weather. At a bite it snows on all of it.',
    soldIn: null,
    price: 0,
    earn: { by: 'quest', quest: 'once-round' },
  },
];

/**
 * The gate's. Middling at everything, and the only rod that fish out of their hour, their
 * weather or their season hardly mind: the best company for a page with gaps in it.
 */
export const QUARTERHOLM_RODS: readonly Rod[] = [
  {
    id: 'contrary-rod',
    name: 'Contrary Rod',
    description: 'In leaf in the snow and bare in June. Fish forget what time it is.',
    path: 'quest',
    soldIn: null,
    price: 0,
    worth: 22_000,
    level: 20,
    stats: { lure: 34, luck: 48, control: 15, calm: 16, strength: 2_400 },
    gives: { outOfHours: 1.5 },
    effect: {
      kind: 'petals',
      colors: [0xf7aebf, 0xf0b43c, 0xd2492c, 0xffffff],
      rate: 0.7,
      burst: 8,
    },
  },
];

/** What nobody points to, by the rules of `hidden.ts`. */
export const QUARTERHOLM_HIDDEN: readonly HiddenPlace[] = [
  {
    id: 'week-of-mud',
    island: 'quarterholm',
    name: 'The week of mud',
    hint: 'Between winter and spring there is a week nobody mentions.',
    label: 'Pull out the boot',
    ...at(0.9, -19.9),
    y: SAND,
    reach: 1.8,
    lines: [
      'It comes out with a noise that carries as far as the summer.',
      'There is a sock in it, and in the sock what somebody was saving for better weather.',
      'You put the boot back. Somebody may yet come for it.',
    ],
    prize: { coins: 600, xp: 500, bait: { id: 'silver-minnow', count: 10 } },
    leaves: { model: 'mud-boot', variant: 1, ...at(1.0, -21.0), y: SAND + 0.005, turn: 20 },
  },
];
