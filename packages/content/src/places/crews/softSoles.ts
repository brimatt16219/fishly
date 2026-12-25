import type { Crew, CrewJobPlan } from '../../crewTypes.ts';
import type { QuestSpot } from '../../types.ts';
import { onSoundings } from '../godsdeep/at.ts';
import { BOOK, CAGE, SLATE, SOUNDINGS } from '../godsdeep/index.ts';
import { land, parts, see, some, tell, word } from './steps.ts';

/**
 * The Soft Soles of Soundings: the ones in felt slippers, who see to it at every hour that
 * nothing in the town bangs, drips, squeaks or hangs crooked. By the rules of the crews of
 * Lashings: ranks only grow, nothing is bought with trust, and what they give is a title, a
 * cap, a flag and an ear trumpet, none of any power. All their work is up on deck and over
 * the hole, so nobody needs a suit for it.
 */
export const SOFT_SOLES: Crew = {
  id: 'soft-soles',
  name: 'The Soft Soles',
  note: 'They see to it that nothing here bangs.',
  captain: 'bight',
  ranks: [
    {
      title: 'Stocking',
      trust: 1,
      words: 'You are a Stocking. The slippers come later. Until then, mind the third plank.',
    },
    {
      title: 'Slipper',
      trust: 10,
      gift: { is: 'look', style: 'felt' },
      words: 'A Slipper. We have run out of slippers, so it is a cap. It is the same felt.',
    },
    {
      title: 'Tiptoe',
      trust: 24,
      gift: { is: 'flag' },
      words: 'That is a Tiptoe. Fly this. It has been washed so often that it does not flap.',
    },
    {
      title: 'Hush',
      trust: 44,
      gift: { is: 'tool', emote: 'listen' },
      words:
        'You are a Hush. Take the trumpet. One holds it to the deck, and there he is. Go on. Listen.',
    },
    {
      title: 'Nobody',
      trust: 68,
      words:
        '(He turns round, and jumps.) I never heard you. NOBODY has ever... That is it. That is what you are.',
    },
  ],
  board: { ...onSoundings(SLATE.x + 1.4, SLATE.z), reach: 1.9, label: 'The slate' },
  flag: {
    field: 0xb8b0a0,
    mark: 0x2f3a52,
    rows: ['.......', '..##...', '..##...', '..###..', '..#####', '.######', '.......'],
  },
};

const on = (id: string, x: number, z: number, y: number = SOUNDINGS.deck): QuestSpot => ({
  id,
  ...onSoundings(x, z),
  y,
});
/** The four spars, and the ropes at them. */
const ROPES = [
  on('north-west', -8.2, -8.2),
  on('south-east', 8.4, 10.6),
  on('by-the-winch', -9.2, 3.6),
  on('south-west', -8, 9.4),
  on('north-east', 8, -8.2),
  on('by-the-cage', CAGE.x + 1.6, CAGE.z - 1.8),
];
/** The lamps, and a step before each. */
const LAMPS = [
  on('lamp-gangway', 1.4, 18.2),
  on('lamp-west', -9.4, 11.6),
  on('lamp-east', 10.4, 8.4),
  on('lamp-north-east', 10, -10),
  on('lamp-north-west', -9.4, -10.2),
  on('lamp-cabin', -3.8, -17.8, SOUNDINGS.step),
];
/** Whatever could knock against something. */
const LOOSE = [
  on('the-anchor', -7.6, 15.4),
  on('the-crates', 18, -3.4),
  on('the-barrels', -17.8, -1.4),
  on('the-tub', -11.6, 13.2),
  on('the-bucket', 5.4, -13.4, SOUNDINGS.step),
];
const area = 'godsdeep';

export const SOFT_SOLE_JOBS: readonly CrewJobPlan[] = [
  {
    id: 'ropes',
    ranks: [1, 5],
    name: 'Feel the Lines',
    by: 'bight',
    ask: 'Put a finger on each of these. If one of them hums, press until it has stopped. As with a bell, or a child.',
    steps: (rank) => [
      see('Feel the lines at the spars', 'Feel the line', some(ROPES, 2, rank), {
        reads: [
          'It gives a little under your finger, up and down, as slowly as a boat at anchor. Then it is quiet.',
        ],
      }),
      tell(
        'Tell Ezra Bight what they did',
        'bight',
        'Up and down? Then that is all right. It is when they go sideways that I put my boots on.',
      ),
    ],
    away: 4,
  },
  {
    id: 'lamps',
    ranks: [1, 5],
    name: 'One Notch Down',
    by: 'sotto',
    ask: 'THE LAMPS ARE TOO LOUD. (He covers his mouth.) The flames. They flutter. Turn each down by one notch?',
    steps: (rank) => [
      see('Turn the lamps down by a notch', 'Turn it down', some(LAMPS, 2, rank), {
        reads: [
          'It stops fluttering. You had not heard it until now, and now you hear that it is gone.',
        ],
      }),
    ],
    away: 3,
  },
  {
    id: 'loose',
    ranks: [1, 5],
    name: 'Whatever Knocks',
    by: 'thomasina',
    ask: 'Something knocked last night, at ten past three. Go round with a bit of felt, and put it under everything.',
    steps: (rank) => [
      see('Put felt under whatever could knock', 'Put felt under it', some(LOOSE, 1, rank), {
        reads: [
          'You push it with one foot. It says "tuff". That is the right thing for it to say.',
        ],
      }),
      tell(
        'Tell Thomasina Berth that nothing knocks',
        'thomasina',
        'Nothing at all? Then it was a dream. How dreadful. Somebody in here is dreaming LOUDLY.',
      ),
    ],
    away: 4,
  },
  {
    id: 'day',
    ranks: [1, 5],
    name: 'As Far as the Daylight',
    by: 'nought',
    ask: 'Some from forty metres, please. I am still on the first column, and it has begun to look at me.',
    steps: (rank) => [
      land('Land fish at the Day mark', 5 + rank * 2, { area, habitat: 'first-rope' }),
    ],
    away: 2,
  },
  {
    id: 'dusk',
    ranks: [1, 5],
    name: 'A Mark Further',
    by: 'nought',
    ask: 'And some from a hundred. Let it run past the first mark, and stop at the second. Do not slam it.',
    steps: (rank) => [
      land('Land fish at the Dusk mark', 4 + rank * 2, { area, habitat: 'last-daylight' }),
    ],
    away: 2,
  },
  {
    id: 'clean',
    ranks: [1, 5],
    name: 'Without a Splash',
    by: 'caspar',
    ask: '(He whispers.) Some that never knew. Clean, from the lip to the basket. You will see it in their faces.',
    steps: (rank) => [land('Land fish cleanly here', 3 + rank * 2, { area, clean: true })],
    away: 1,
  },
  {
    id: 'night',
    ranks: [1, 5],
    name: 'While They Sleep',
    by: 'caspar',
    ask: 'At night they come up by themselves, nearly, and do not even turn over. Take a few. Leave the lamp.',
    steps: (rank) => [land('Land fish here at night', 3 + rank * 2, { area, time: ['night'] })],
    away: 4,
  },
  {
    id: 'still',
    ranks: [1, 5],
    name: 'Nothing, for a While',
    by: 'sotto',
    ask: 'WOULD SOMEBODY PLEASE JUST stand by the shrine and do nothing? I should like to see how it is done.',
    steps: (rank) => [
      {
        goal: 'Keep still beside the shrine',
        task: {
          by: 'still',
          ...onSoundings(9, -14.4),
          reach: 2.4,
          seconds: 40 + rank * 8,
          reads: [
            'You do nothing. Behind you somebody very quietly tries to do it as well, and drops something.',
          ],
        },
      },
    ],
    away: 3,
  },
  {
    id: 'slippers',
    ranks: [1, 5],
    name: 'Who Has My Other One',
    by: 'bight',
    ask: 'There is one left slipper too many. Go and ask, but do not say slipper. They all look at their feet.',
    steps: (rank) => [
      parts('Ask who has lost a left slipper', [
        word(
          'nought',
          'Clement Nought, at his book',
          'Left? I have two rights. I took it for a rounding error.',
        ),
        word(
          'weigh',
          'Griselda Weigh, at her scales',
          '(She whispers a size. It is not the size.)',
        ),
        ...(rank > 2
          ? [
              word(
                'plumb',
                'Selwyn Plumb, at his rods',
                'Mine are both perfectly straight. That is why I do not wear them.',
              ),
            ]
          : []),
        ...(rank > 3
          ? [
              word(
                'jot',
                'Jot, at the edge',
                'It fell in on Tuesday. That is why I had to start again from one hundred and six.',
              ),
            ]
          : []),
      ]),
    ],
    away: 3,
  },
  {
    id: 'good-night',
    ranks: [1, 5],
    name: 'All Round, Good Night',
    by: 'thomasina',
    ask: 'Would you say it for me? To each of them. Low, and with the voice going down at the end. Down. Like that.',
    steps: (rank) => [
      parts('Wish them a good night, quietly', [
        word(
          'wilhelmina',
          'Wilhelmina, by the mailbox',
          '(She mouths it back. She has a stamp on her tongue.)',
        ),
        word(
          'rivett',
          'Dorothea Rivett, by the suits',
          'And you, dear. I shall just count these once more.',
        ),
        ...(rank > 2
          ? [
              word(
                'caspar',
                'Caspar Lull, at the edge',
                '(One finger. It means: you too, and mind the lamp.)',
              ),
            ]
          : []),
        ...(rank > 3
          ? [
              word(
                'sotto',
                'Keeper Sotto, at the shrine',
                'GOOD NIGHT! ... (From four bunks at once: "Sh!") Good night.',
              ),
            ]
          : []),
      ]),
    ],
    away: 4,
  },
  {
    id: 'shown',
    ranks: [1, 5],
    name: 'Sound Asleep',
    by: 'caspar',
    ask: 'Show me a Rare one, if you have it. I should like to hear how it breathes. I shall give it back.',
    steps: () => [
      {
        goal: 'Show Caspar Lull a Rare fish or rarer',
        task: {
          by: 'show',
          person: 'caspar',
          wants: { rarity: 'rare' },
          lines: [
            '(He bends down to it, and stays there for some time.) That one is dreaming. Of a smaller fish.',
          ],
          wrong: 'That one is only pretending. Look at the eyelid. It has none.',
        },
      },
    ],
    away: 2,
  },
  {
    id: 'pencil',
    ranks: [1, 5],
    name: 'The Loudest Pencil',
    by: 'wilhelmina',
    ask: 'He crosses out so HARD. Would you put a sheet of felt under the book? Lift it as one lifts a cat.',
    steps: () => [
      see(
        'Lay felt under the great book',
        'Lift the book',
        [on('under-the-book', BOOK.x - 2, BOOK.z + 0.6, SOUNDINGS.step)],
        {
          reads: [
            'Under it lies a sheet of felt already, and under that another. The third has a name on it, and it is yours.',
          ],
        },
      ),
      tell(
        'Tell Clement Nought about the felt',
        'nought',
        'I had wondered why the page was getting nearer. (He crosses something out. Tuff.) Oh, I say.',
      ),
    ],
    away: 3,
  },
];
