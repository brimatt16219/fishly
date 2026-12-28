import type { Crew, CrewJobPlan } from '../../crewTypes.ts';
import type { QuestSpot } from '../../types.ts';
import { onSwelter } from '../swelter/at.ts';
import { LEVEL } from '../swelter/shape.ts';
import { at, land, parts, see, some, tell, word } from './steps.ts';

/**
 * The gardeners of the Night Bed in Swelter (task 5.118.3): whoever looks after the flower
 * people, who for their part believe that they are looking after the gardeners. By the rules
 * of the crews of Lashings: ranks only grow, nothing is bought with trust, and what they give
 * is a title, a hat, a flag and a watering can, none of any power.
 */
export const NIGHT_GARDENERS: Crew = {
  id: 'night-gardeners',
  name: 'The Night Gardeners',
  note: 'They water the flowers. The flowers say it is the reverse.',
  captain: 'corolla',
  ranks: [
    {
      title: 'Seed',
      trust: 1,
      words: 'We shall call you Seed, dear. One must begin somewhere, and lower is not possible.',
    },
    {
      title: 'Sprout',
      trust: 10,
      gift: { is: 'look', style: 'flowerpot' },
      words:
        'A Sprout! Put your head in this. There. Now you have been potted, and look like somebody.',
    },
    {
      title: 'Leaf',
      trust: 24,
      gift: { is: 'flag' },
      words:
        'That is a Leaf, no doubt about it. Hang this up, so that the wind knows whom to bother.',
    },
    {
      title: 'Stalk',
      trust: 44,
      gift: { is: 'tool', emote: 'sprinkle' },
      words:
        'You hold yourself so well now, Stalk. Take the can. You may water anybody you are fond of.',
    },
    {
      title: 'In Full Bloom',
      trust: 68,
      words:
        'Bud, look! Mr Sepal, stop talking and LOOK. In Full Bloom. And in a proper colour, too.',
    },
  ],
  board: { ...onSwelter(-66.6, 17.4), reach: 1.9, label: 'The bed book' },
  flag: {
    field: 0x3a2a6c,
    mark: 0xf7aebf,
    rows: ['..#.#..', '.##.##.', '...#...', '.##.##.', '..#.#..', '...#...', '...#...'],
  },
};

const { low: LOW } = LEVEL;
const bed = (id: string, x: number, z: number): QuestSpot => ({ id, ...onSwelter(x, z), y: LOW });
const THIRSTY = [
  bed('south-bloom', -73.6, 19.4),
  bed('east-bloom', -57.1, 5.7),
  bed('hedge-bloom', -64.4, 25.8),
  bed('west-bloom', -76, 22.2),
  bed('far-bloom', -61.9, 25),
  bed('vine-bloom', -71.7, 5.4),
];
const WEEDS = [
  bed('by-the-bench', -66, 12),
  bed('on-the-path', -69, 21),
  bed('at-the-posts', -53.4, 16),
  bed('by-the-hedge', -62.4, 6.4),
  bed('by-the-keeper', -72.4, 15.4),
];
const NOD = [
  bed('north-nod', -63.9, 7.2),
  bed('west-nod', -74.4, 14.6),
  bed('south-nod', -63.8, 18.8),
];
const area = 'swelter';
const MIDDLE = onSwelter(-67.2, 14.2);
const BESIDE_BUD = onSwelter(-69.4, 12);

/** What the bed asks for: water, weeds, and somebody to lean on. */
export const NIGHT_GARDENER_JOBS: readonly CrewJobPlan[] = [
  {
    id: 'water',
    ranks: [1, 5],
    name: 'It Rains Here Anyway',
    by: 'corolla',
    ask: 'Would you water them, dear? Yes, it rains. But the rain does it for everybody. You do it for US.',
    steps: (rank) => [
      see('Water the small flowers round the bed', 'Water it', some(THIRSTY, 2, rank), {
        reads: [
          'It was wet already. It turns its face to you all the same, and stands up a little.',
        ],
      }),
    ],
    away: 3,
  },
  {
    id: 'weeds',
    ranks: [1, 5],
    name: 'Not One of Ours',
    by: 'sepal',
    ask: 'There are weeds. One knows them by their having come by themselves. Ask them to leave. By the root.',
    steps: (rank) => [
      see('Pull the weeds out of the bed', 'Pull it up', some(WEEDS, 1, rank), {
        reads: [
          'It is quite polite about it. You plant it again behind the hedge, where nobody will count it.',
        ],
      }),
      tell(
        'Tell Mr Sepal that they have left',
        'sepal',
        'Good. One of them was yellow, I am told? Fetch THAT one back. It was a misunderstanding.',
      ),
    ],
    away: 4,
  },
  {
    id: 'stake',
    ranks: [1, 5],
    name: 'Something Upright',
    by: 'bud',
    ask: 'I need somebody to grow along! Only for a bit! Stand in the middle and be a stick. A GOOD stick.',
    steps: (rank) => [
      {
        goal: 'Be a stick in the middle of the Night Bed',
        task: {
          by: 'still',
          ...at(MIDDLE),
          reach: 3,
          seconds: 40 + rank * 8,
          reads: [
            'Something takes hold of your sleeve, very carefully, and goes round it once. Then it lets go.',
          ],
        },
      },
    ],
    away: 3,
  },
  {
    id: 'feet',
    ranks: [1, 5],
    name: 'With the Feet',
    by: 'bud',
    ask: 'Do it again! Where I can see it! The thing with the feet. The others say that it is only wind.',
    steps: () => [
      {
        goal: 'Dance beside Bud',
        task: {
          by: 'emote',
          emote: 'dance',
          ...at(BESIDE_BUD),
          reach: 3,
          reads: [
            'All round the bed something taps along, by a leaf. When you look, nobody has moved at all.',
          ],
        },
      },
      tell(
        'Ask Bud whether it was any good',
        'bud',
        'You left the ground TWICE. And it took you back, both times! We are never so lucky with a pot.',
      ),
    ],
    away: 3,
  },
  {
    id: 'river',
    ranks: [1, 5],
    name: 'What Goes By Below',
    by: 'placid',
    ask: 'I have been thinking about the river. It goes on so. Take some fish out, and see if it notices.',
    steps: (rank) => [
      land('Land fish in the brown river', 4 + rank * 2, { area, habitat: 'steeped-river' }),
    ],
    away: 2,
  },
  {
    id: 'shade',
    ranks: [1, 5],
    name: 'Under the Pads',
    by: 'hortensia',
    ask: 'The ones in the shade of the pads never see a flower. Bring a few up, and tell them about ours.',
    steps: (rank) => [
      land('Land fish in the shade of the pads', 3 + rank * 2, { area, habitat: 'pad-shade' }),
    ],
    away: 2,
  },
  {
    id: 'open',
    ranks: [1, 5],
    name: 'While We Are Open',
    by: 'corolla',
    ask: 'By day we see nothing of what you do, dear. Do it at night for once, so that there is light on it.',
    steps: (rank) => [
      land('Land fish in Swelter at night', 3 + rank * 2, { area, time: ['night'] }),
    ],
    away: 2,
  },
  {
    id: 'clean',
    ranks: [1, 5],
    name: 'Without Bruising',
    by: 'placid',
    ask: 'Pick them as one picks fruit. If you have to tug, it was not ripe. I read that with my eyes shut.',
    steps: (rank) => [land('Land fish cleanly here', 3 + rank * 2, { area, clean: true })],
    away: 1,
  },
  {
    id: 'shown',
    ranks: [1, 5],
    name: 'One That Got Loose',
    by: 'bud',
    ask: 'Show me a Rare one! I want to see what else one could be. I was told that there are only flowers.',
    steps: () => [
      {
        goal: 'Show Bud a Rare fish or rarer',
        task: {
          by: 'show',
          person: 'bud',
          wants: { rarity: 'rare' },
          lines: [
            'It has petals all the way ROUND! And it can go where it likes? I shall put it on my list.',
          ],
          wrong: 'I have seen that one. It is a leaf. It thinks that it is not, but one can tell.',
        },
      },
    ],
    away: 2,
  },
  {
    id: 'nod',
    ranks: [1, 5],
    name: 'Count the Nodding',
    by: 'placid',
    ask: 'The sweet-nod nods. Somebody ought to know how often. I began, and found that I was joining in.',
    steps: () => [
      see('Count along with the sweet-nod', 'Count along', NOD, {
        reads: ['Eleven. Twelve. ... You wake up standing. It was twelve, or a good deal more.'],
      }),
      tell(
        'Tell Keeper Placid how often it nods',
        'placid',
        'Twelve? I had twelve, too. (She has shut her eyes.) Then it is settled. Let us check it again.',
      ),
    ],
    away: 4,
  },
  {
    id: 'colour',
    ranks: [1, 5],
    name: 'A Matter of Record',
    by: 'sepal',
    ask: 'Ask in the town which is the first of colours. Do not say who wants to know. Say it with a nod.',
    steps: (rank) => [
      parts('Ask in the town which colour came first', [
        word(
          'hortensia',
          'Hortensia Brew, at her pots',
          'Brown. It is where all the others end up, if one stirs.',
        ),
        word(
          'calliope',
          'Calliope Rattan, at her rods',
          'Is wet not a colour? Then I do not know.',
        ),
        ...(rank > 2
          ? [word('tuck', 'Tuck, on the landing', 'GREEN! No, wait. Frog. No, wait. Green.')]
          : []),
        ...(rank > 3
          ? [
              word(
                'basil',
                'Basil Frond, under his leaf',
                'Leaf. Cyprian will say something else. It will also be leaf.',
              ),
            ]
          : []),
      ]),
      tell(
        'Tell Mr Sepal what they said',
        'sepal',
        'Nobody said rose? NOBODY? I shall not mention it to her. I shall mention that I am not mentioning it.',
      ),
    ],
    away: 7,
  },
  {
    id: 'visit',
    ranks: [1, 5],
    name: 'A Word From the Roots',
    by: 'corolla',
    ask: 'We cannot call on anybody, you see. Say good evening for us in the town. It is only a few roots off.',
    steps: () => [
      parts('Say good evening from the flowers', [
        word(
          'henna',
          'Henna Gusset, at the landing',
          'From the FLOWERS? I must mend them something at once.',
        ),
        word(
          'tuppence',
          'Mayor Tuppence',
          'Do they vote? No? What a pity. They sound very well brought up.',
        ),
      ]),
      tell(
        'Tell Madam Corolla that they were pleased',
        'corolla',
        'Of course they were. It must be dreadful for them, dear, all that going about. Did they look dry?',
      ),
    ],
    away: 8,
  },
];
