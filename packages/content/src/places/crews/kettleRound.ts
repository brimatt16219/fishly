import type { Crew, CrewJobPlan } from '../../crewTypes.ts';
import type { QuestSpot, QuestStep } from '../../types.ts';
import { LEVEL, onReach } from '../frostspireReach/at.ts';
import { at, land, parts, see, some, tell, word } from './steps.ts';

/**
 * The Kettle Round of Frostspire Reach (task 5.118.3): whoever goes from door to door with
 * something hot, so that no hut goes cold. By the rules of the crews of Lashings: ranks only
 * grow, nothing is bought with trust, and what they give is a title, a hat, a flag and a
 * kettle, none of any power. All their work can be done without a coat.
 */
export const KETTLE_ROUND: Crew = {
  id: 'kettle-round',
  name: 'The Kettle Round',
  note: 'They bring it hot. What it is comes second.',
  captain: 'wenke',
  ranks: [
    {
      title: 'Cold',
      trust: 1,
      words: 'You are Cold. No shame in it. Everybody is, to begin with.',
    },
    {
      title: 'Tepid',
      trust: 10,
      gift: { is: 'look', style: 'cosy' },
      words: 'Tepid! Put this on. It is a cosy. What works for a pot works for a head.',
    },
    {
      title: 'Warm',
      trust: 24,
      gift: { is: 'flag' },
      words: 'Warm. One notices when you come in. Fly this, and they will put the cups out.',
    },
    {
      title: 'Hot',
      trust: 44,
      gift: { is: 'tool', emote: 'brew' },
      words:
        'Hot. So you get a kettle of your own. It has never been empty. I have never looked, either.',
    },
    {
      title: 'Whistling',
      trust: 68,
      words:
        'Listen. No, that is you. You are Whistling. There were five of us once who could do that.',
    },
  ],
  board: { ...onReach(65.6, 13.4), reach: 1.9, label: 'The kettle list' },
  flag: {
    field: 0xb83e3a,
    mark: 0xfff8e2,
    rows: ['..#.#..', '...#.#.', '..###..', '#.####.', '.######', '..####.', '..####.'],
  },
};

const { top: TOP, shelf: SHELF } = LEVEL;
const by = (id: string, x: number, z: number, y: number = SHELF): QuestSpot => ({
  id,
  ...onReach(x, z),
  y,
});
const LAMPS = [
  by('gate-lamp', 59.2, 21.6, TOP),
  by('north-lamp', 60.6, 38.6, TOP),
  by('coat-lamp', 122.1, 69.4),
  by('shrine-lamp', 131.2, 73.6),
  by('post-lamp', 134.8, 70),
  by('dock-lamp', 135.6, 87.2),
];
const DOGS = [
  by('first-kennel', 98.1, 70.3),
  by('second-kennel', 100.5, 72.1),
  by('sledge-end', 124.8, 84),
];
const WOOD = [
  by('needle-pile', 119.3, 40.7),
  by('bench-pile', 102.5, 56.6),
  by('hut-pile', 67.8, 8.6, TOP),
];
const EYES = [
  by('east-eyelet', 116.7, 57.6),
  by('bench-eyelet', 119.6, 54.7),
  by('west-eyelet', 106.2, 61.5),
  by('north-eyelet', 101.7, 49.1),
  by('lace-eyelet', 106.2, 54.4),
  by('last-eyelet', 116.9, 44.1),
];
const area = 'frostspire-reach';
const sit = (
  goal: string,
  spot: { x: number; z: number },
  seconds: number,
  read: string,
): QuestStep => ({
  goal,
  task: { by: 'still', ...at(spot), reach: 2.2, seconds, reads: [read] },
});

/** What the round is asked for: oil, wood, soup, and to wait until it boils. */
export const KETTLE_ROUND_JOBS: readonly CrewJobPlan[] = [
  {
    id: 'oil',
    ranks: [1, 5],
    name: 'A Drop in Each',
    by: 'torvald',
    ask: 'The lamps want oil. Only a drop. They are not hungry, they only like to be asked.',
    steps: (rank) => [
      see('Put a drop of oil in the lamps', 'Oil the lamp', some(LAMPS, 2, rank), {
        reads: ['It burns no brighter than before. It leans towards you a little, though.'],
      }),
      tell(
        'Tell Torvald Skein that they are full',
        'torvald',
        'I saw it from the sledge. One by one. The dogs thought that it was somebody blinking.',
      ),
    ],
    away: 4,
  },
  {
    id: 'soup',
    ranks: [1, 5],
    name: 'Before It Sets',
    by: 'ingrith',
    ask: 'Soup, for those who will not come in for it. Walk quickly. In a minute it is a brick with peas in.',
    steps: (rank) => [
      parts('Take soup round while it is soup', [
        word(
          'sunniva',
          'Sunniva Prill, among her coats',
          'Is it hot? Oh. It is WARM. I shall be brave.',
        ),
        word(
          'halvard',
          'Halvard Brim, at his rods',
          'Set it down. No, on the rod. Now it is a warm rod.',
        ),
        ...(rank > 2
          ? [
              word(
                'ulla',
                'Ulla Rime, with her snowflake',
                'Not NEAR it! Hold it over there, and tell me how it is.',
              ),
            ]
          : []),
        ...(rank > 3
          ? [
              word(
                'eskil',
                'Eskil, who is seven',
                'I am not cold. I am blue on PURPOSE. Is there more?',
              ),
            ]
          : []),
      ]),
    ],
    away: 4,
  },
  {
    id: 'whistle',
    ranks: [1, 5],
    name: 'Until It Whistles',
    by: 'wenke',
    ask: 'Somebody has to sit by it. If you look at it, it takes longer. If nobody does, it takes offence.',
    steps: (rank) => [
      sit(
        'Sit by the fire at the first hut, still',
        onReach(64.6, 19.4),
        40 + rank * 8,
        'You do not look at it. It does not look at you. Then, all at once, it is very pleased about something.',
      ),
    ],
    away: 3,
  },
  {
    id: 'floes',
    ranks: [1, 5],
    name: 'Something for the Pot',
    by: 'ingrith',
    ask: 'It has been the same soup since the autumn. Fish me something from between the floes. It wants news.',
    steps: (rank) => [
      land('Land fish between the floes', 4 + rank * 2, { area, habitat: 'floe-water' }),
    ],
    away: 2,
  },
  {
    id: 'green',
    ranks: [1, 5],
    name: 'From Lower Down',
    by: 'runa',
    ask: 'What comes up from the green is colder, so it is glad of a kettle. I call that a match.',
    steps: (rank) => [
      land('Land fish in the green deep', 3 + rank * 2, { area, habitat: 'green-deep' }),
    ],
    away: 2,
  },
  {
    id: 'clean',
    ranks: [1, 5],
    name: 'Do Not Spill',
    by: 'wenke',
    ask: 'A steady hand is half of a round. Land some without a slip, and I will let you carry the full one.',
    steps: (rank) => [land('Land fish cleanly here', 3 + rank * 2, { area, clean: true })],
    away: 1,
  },
  {
    id: 'late',
    ranks: [1, 5],
    name: 'Last Cup of the Day',
    by: 'signe',
    ask: 'At night I should like to hear another line go in. With a hook, if it must be. I shall look away.',
    steps: (rank) => [land('Land fish here at night', 3 + rank * 2, { area, time: ['night'] })],
    away: 2,
  },
  {
    id: 'panes',
    ranks: [1, 5],
    name: 'A Hole to Look Through',
    by: 'halvard',
    ask: 'The eyelets freeze over. Breathe on them, and rub a hole. They like to see who is not coming.',
    steps: (rank) => [
      see('Rub a hole in the frost of the eyelets', 'Rub the eyelet', some(EYES, 2, rank), {
        reads: [
          'An eye is there already, on the other side. It has been rubbing too. You both nod.',
        ],
      }),
    ],
    away: 4,
  },
  {
    id: 'milk',
    ranks: [1, 5],
    name: 'Three Bowls, Warm',
    by: 'torvald',
    ask: 'Warm milk for the dogs. Do not say who it is from. They will only write back.',
    steps: () => [
      see('Put down a bowl for each of the dogs', 'Put down a bowl', DOGS, {
        reads: [
          'It is gone before it has touched the snow. Somebody behind you laughs. It is only the dogs.',
        ],
      }),
      tell(
        'Tell Torvald Skein that they drank it',
        'torvald',
        'All of it? Then they know something. They never finish before bad weather, or before good.',
      ),
    ],
    away: 5,
  },
  {
    id: 'wood',
    ranks: [1, 5],
    name: 'The Dry Ones Are Inside',
    by: 'wenke',
    ask: 'Turn the wood over for me. What is on top is wet, and knows it. What is below has given up hope.',
    steps: () => [
      see('Turn the wood in the three piles', 'Turn the wood', WOOD, {
        reads: ['The lowest log is quite dry, and has a mitten on. You put it back as it was.'],
      }),
      tell(
        'Tell Wenke Strand that the wood is turned',
        'wenke',
        'And the one with the mitten? Good. That one we do not burn. That one is a friend.',
      ),
    ],
    away: 6,
  },
  {
    id: 'shown',
    ranks: [1, 5],
    name: 'It Need Not Be Eaten',
    by: 'ingrith',
    ask: 'Show me a Rare one. I shall not cook it. I shall describe it to the soup, and see whether that helps.',
    steps: () => [
      {
        goal: 'Show Ingrith Eider a Rare fish or rarer',
        task: {
          by: 'show',
          person: 'ingrith',
          wants: { rarity: 'rare' },
          lines: [
            'Oh, that IS one. (She goes in, and one hears her talking to a pot.) It bubbled!',
          ],
          wrong: 'That one is in there already. It has been since Tuesday.',
        },
      },
    ],
    away: 2,
  },
  {
    id: 'upright',
    ranks: [1, 5],
    name: 'Nothing Hot for Him',
    by: 'eskil',
    ask: 'Bolt never gets any. It would be the END of him. Go and tell him what kind it was. He likes the kind.',
    steps: () => [
      tell(
        'Tell Bolt Upright which soup it was',
        'bolt',
        'Pea? PEA. Say it again. No, that will do. I have to lie here a moment and think of that.',
      ),
      tell(
        'Tell Eskil what he said',
        'eskil',
        'I KNEW it. It is his favourite. He has never had any. That is why it has stayed his favourite.',
      ),
    ],
    away: 4,
  },
];
