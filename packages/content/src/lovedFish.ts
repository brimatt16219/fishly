import { onSwelter } from './places/swelter/at.ts';
import { LEVEL } from './places/swelter/shape.ts';
import type { Bait, Quest, Rod } from './types.ts';

/**
 * What somebody gives away for love (task 5.61). Three people in three towns each love one
 * fish, and each has an errand that ends in a tin of twenty of the bait that only this fish
 * wants (`Bait.only`): for the last gap in a page. And Fennimore Tilth has a rod for whoever
 * brings him a cutting of the vine at the Night Bed: it takes the flowers of Cinderbloom, and
 * with each it is another rod (`GearGives.heads`). Names are placeholders.
 */

const TIN = 20;

export const LOVED_BAITS: readonly Bait[] = [
  {
    id: 'round-pebble',
    name: 'Round Pebble',
    description: 'Smooth, grey and just the size. Only a mason would want it. There is one.',
    soldIn: null,
    price: 30,
    level: 16,
    only: 'loosestone-octopus',
  },
  {
    id: 'road-crumb',
    name: 'Crumb for the Road',
    description: 'Hard as a tile, and good for a year. Made for somebody who walks slowly.',
    soldIn: null,
    price: 30,
    level: 34,
    only: 'pilgrim-snail',
  },
  {
    id: 'end-of-wool',
    name: 'End of Wool',
    description: 'Red, two hands long, and a little chewed. Somebody would like it back.',
    soldIn: null,
    price: 40,
    level: 82,
    only: 'muffler-shark',
  },
];

export const CUTTING_ROD: Rod = {
  id: 'cutting-rod',
  name: 'Cinder Cutting',
  description: 'All buds, until you give it a flower. Then it is quite sure who it is.',
  path: 'quest',
  soldIn: null,
  price: 0,
  worth: 560_000,
  level: 92,
  stats: { lure: 54, luck: 184, control: 24, calm: 24, strength: 34_000 },
  gives: {
    heads: [
      {
        flower: 'sootpoppy',
        name: 'Sootpoppy',
        fish: 'pollen-dory',
        gives: { stats: { lure: 14 }, nap: 1.5 },
      },
      {
        flower: 'wickbell',
        name: 'Wickbell',
        fish: 'cinder-petticoat',
        gives: { stats: { control: 4 }, lends: { time: 'night' } },
      },
      {
        flower: 'cinderposy',
        name: 'Cinderposy',
        fish: 'posy-axolotl',
        gives: { stats: { calm: 4 }, second: 0.06 },
      },
      {
        flower: 'kindlecrown',
        name: 'Kindlecrown',
        fish: 'everember',
        gives: { stats: { luck: 22 }, heavier: 1.4 },
      },
    ],
  },
  effect: { kind: 'embers', colors: [0xfff0c0, 0xf08a3c, 0x8a3a30], rate: 1.4, burst: 12 },
};

export const LOVED_QUESTS: readonly Quest[] = [
  {
    id: 'what-a-mason-wants',
    name: 'What a Mason Wants',
    kind: 'errand',
    giver: 'marisol',
    needs: { level: 16, visited: 'coral-steps' },
    ask: [
      'There is one fish I would never put a price on. The Loosestone Octopus. It mends the pools at night.',
      'I keep round pebbles for it, but they must smell of the pools. Three Clingcaps would see to that.',
    ],
    no: 'Then it mends without us. It always has.',
    steps: [
      {
        goal: 'Bring Marisol Quill three Clingcaps',
        waiting: 'The pools on the steps. They sit on the stones, looking like hats.',
        task: {
          by: 'bring',
          person: 'marisol',
          fish: 'clingcap',
          count: 3,
          lines: [
            'One night with these in the bucket, and a pebble smells like home. Here is a tin that is ready.',
            'Nobody else in the sea wants a pebble. So if something great takes it, you will know who it is.',
          ],
        },
      },
    ],
    prize: { coins: 160, xp: 260, bait: { id: 'round-pebble', count: TIN } },
  },
  {
    id: 'slow-company',
    name: 'Slow Company',
    kind: 'errand',
    giver: 'linnet',
    needs: { level: 34, visited: 'mistmere-fen' },
    ask: [
      'There is a snail that has been on its way to Mistmere since my grandmother. I mended its shell once.',
      'I bake for its road. But I never know if it is near. Sit by the drowned lanes and tell me what goes by.',
    ],
    no: 'It is in no hurry either.',
    steps: [
      {
        goal: 'Land four fish out of the drowned lanes',
        waiting: 'Four will do. If it is on its way, the others always know.',
        task: { by: 'catch', count: 4, area: 'mistmere-fen', habitat: 'drowned-lanes' },
      },
      {
        goal: 'Tell Linnet Kilner what went by',
        task: {
          by: 'talk',
          person: 'linnet',
          lines: [
            'All of them going the same way? Then it is near. It holds up the traffic, you see.',
            'Take the crumbs. Nothing else has the patience for them. And if you meet it, look for the gold in its shell.',
          ],
        },
      },
    ],
    prize: { coins: 420, xp: 700, bait: { id: 'road-crumb', count: TIN } },
  },
  {
    id: 'one-end-of-it',
    name: 'One End of It',
    kind: 'errand',
    giver: 'sunniva',
    needs: { level: 82, visited: 'frostspire-reach' },
    ask: [
      'I knitted that scarf. The one on the shark. I was hot, it was cold, and I threw it in. I told nobody.',
      'It will be coming undone by now. Bring me two Lone Mittens, and I will unpick them. It is the same wool.',
    ],
    no: 'Then it will have to be brave about the draught.',
    steps: [
      {
        goal: 'Bring Sunniva Prill two Lone Mittens',
        waiting: 'By the floes. They are never in pairs. That is what makes them so easy to catch.',
        task: {
          by: 'bring',
          person: 'sunniva',
          fish: 'lone-mitten',
          count: 2,
          lines: [
            'There. Twenty ends, all of them red. It will follow one of these across the whole sea.',
            'If it comes up, look whether it still has it on. And tell nobody that I asked. I am NOT cold.',
          ],
        },
      },
    ],
    prize: { coins: 3_000, xp: 5_000, bait: { id: 'end-of-wool', count: TIN } },
  },
  {
    id: 'wants-ashes',
    name: 'Wants Ashes',
    kind: 'errand',
    giver: 'fennimore',
    needs: { level: 92, quests: ['three-callers'], visited: 'swelter' },
    soon: 'I had a letter from Swelter, about a vine that will not flower. I need somebody who has been about a bit.',
    ask: [
      'They have a vine in Swelter, on the wall of the Night Bed. All buds, and not one of them has ever opened.',
      'It wants ashes. It told the gardener, and the gardener told me. Bring me a cutting, and it shall have some.',
    ],
    replies: [
      {
        say: 'A vine told him?',
        answer: 'They all talk. Most of them only say "water". One learns to listen for the rest.',
      },
      {
        say: 'Why ashes?',
        answer: 'Most things flower out of spite. Some want to be warm first. I never ask twice.',
      },
    ],
    no: 'It has waited all this time. It will hardly notice.',
    steps: [
      {
        goal: 'Cut a stem of the vine at the Night Bed',
        waiting:
          'The big garden low down in Swelter, that is shut by day. The vine is on its north wall. Cut below a bud.',
        task: {
          by: 'find',
          label: 'Take a cutting',
          reach: 2,
          spots: [{ id: 'low-bud', ...onSwelter(-71.6, 6.2), y: LEVEL.low }],
          reads: [
            'You cut one stem, as long as you are, below a bud. It does not mind. If anything, it leans towards you.',
          ],
        },
      },
      {
        goal: 'Bring Fennimore Tilth the cutting',
        task: {
          by: 'talk',
          person: 'fennimore',
          lines: [
            'Oh, LOOK at you. All that way, and not a leaf out of place. Into the warm ash with it.',
            'It will want an hour of somebody fishing beside it. They like to see what they are going to be.',
          ],
        },
      },
      {
        goal: 'Land five fish in the Ember Isles',
        waiting:
          'Five from the pool here, or any pool or fire of the Ember Isles. It is watching. Do not look round.',
        task: { by: 'catch', count: 5, area: 'ember-isles' },
      },
      {
        goal: 'See what Fennimore Tilth has made of it',
        task: {
          by: 'talk',
          person: 'fennimore',
          lines: [
            'It never opened, and it never will. It was waiting to be given one. Some of us are like that.',
            'I tied a line to it. Every flower whose caller you have met will sit on it, and it is another rod with each.',
          ],
        },
      },
    ],
    prize: { coins: 5_000, xp: 9_000, rod: 'cutting-rod' },
  },
];
