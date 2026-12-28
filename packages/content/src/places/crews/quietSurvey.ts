import type { Crew, CrewJobPlan } from '../../crewTypes.ts';
import type { QuestSpot } from '../../types.ts';
import { onDaylight } from '../oldDaylight/at.ts';
import { LEVEL } from '../oldDaylight/shape.ts';
import { at, land, parts, see, some, tell, word } from './steps.ts';

/**
 * The Quiet Survey of Old Daylight (task 5.118.3): whoever measures the great beasts without
 * their looking up. By the rules of the crews of Lashings: ranks only grow, nothing is bought
 * with trust, and what they give is a title, a hat, a flag and a smaller flag, none of any power.
 */
export const QUIET_SURVEY: Crew = {
  id: 'quiet-survey',
  name: 'The Quiet Survey',
  note: 'They write down everything here, and do not press hard.',
  captain: 'hannibal',
  ranks: [
    { title: 'Rustle', trust: 1, words: 'You are a Rustle. One of them looked up. Put that down.' },
    {
      title: 'Tiptoe',
      trust: 10,
      gift: { is: 'look', style: 'ferns' },
      words: 'Tiptoe. Here is the hat. Under it you are a fern. Kindly do not wave, ferns do not.',
    },
    {
      title: 'Whisper',
      trust: 24,
      gift: { is: 'flag' },
      words:
        'Whisper. I had to ask twice whether you were there. Fly this. It does not flap. I tried it.',
    },
    {
      title: 'Breath',
      trust: 44,
      gift: { is: 'tool', emote: 'mark' },
      words:
        'A Breath, no more. This was the first flag of the survey. We have never agreed where it goes.',
    },
    {
      title: 'Not a Sound',
      trust: 68,
      words:
        '(He writes on a slip and holds it out.) "Not a Sound." (He takes it back, for the rustling.)',
    },
  ],
  board: { ...onDaylight(8.2, 51.6), reach: 1.9, label: 'The field book' },
  flag: {
    field: 0x55692e,
    mark: 0xffe3a0,
    rows: ['.......', '.#...#.', '.......', '.......', '.#####.', '.......', '...#...'],
  },
};

const { ground: Y } = LEVEL;
const here = (id: string, x: number, z: number): QuestSpot => ({ id, ...onDaylight(x, z), y: Y });
const FLAGS = [
  here('near-flag', 4.4, 43.9),
  here('bench-flag', -7.4, 47.6),
  here('east-flag', 20.8, 48.4),
  here('west-flag', -31.2, 52.2),
  here('bay-flag', 34.6, 64),
  here('lake-flag', 6.4, 26.6),
];
const LOGS = [
  here('west-log', -43.6, 4.3),
  here('pit-log', -52.4, 46.6),
  here('east-log', 49.9, -0.2),
];
const FERNS = onDaylight(-21.6, 51.4);
const FAR_BENCH = onDaylight(-88.6, 42.4);
const BY_THE_LAKE = onDaylight(10, 28.6);
const area = 'old-daylight';

/** What the survey is asked for: lines, lids, and not to be there. */
export const QUIET_SURVEY_JOBS: readonly CrewJobPlan[] = [
  {
    id: 'flags',
    ranks: [1, 5],
    name: 'Leaning Slightly',
    by: 'hannibal',
    ask: 'They step over my flags. They are very good about it. But the wind of it! Would you set them straight?',
    steps: (rank) => [
      see('Straighten the flags of the survey', 'Straighten the flag', some(FLAGS, 2, rank), {
        reads: [
          'It is straight. Behind you something large breathes out, and it leans the other way.',
        ],
      }),
    ],
    away: 4,
  },
  {
    id: 'fern',
    ranks: [1, 5],
    name: 'As a Fern Would',
    by: 'hannibal',
    ask: 'Stand among the ferns by the hats and be one. I want to know whether they notice. The ferns, I mean.',
    steps: (rank) => [
      {
        goal: 'Be a fern, west of the camp',
        task: {
          by: 'still',
          ...at(FERNS),
          reach: 2.6,
          seconds: 40 + rank * 8,
          reads: [
            'Nobody notices. After a while a small beetle sits down on you, looks about, and is quite at home.',
          ],
        },
      },
    ],
    away: 3,
  },
  {
    id: 'lake',
    ranks: [1, 5],
    name: 'By the Bank Will Do',
    by: 'faith',
    ask: 'Land some at the lake. The fish have to be in the survey, too. Under "other", but they ARE in it.',
    steps: (rank) => [
      land('Land fish in the lake', 4 + rank * 2, { area, habitat: 'daylight-lake' }),
    ],
    away: 2,
  },
  {
    id: 'pools',
    ranks: [1, 5],
    name: 'Among the Ferns',
    by: 'gwendolen',
    ask: 'The egg likes it if it splashes a little, a long way off. Fish the fern pools for me. Not too near.',
    steps: (rank) => [
      land('Land fish in the fern pools', 3 + rank * 2, { area, habitat: 'fern-pools' }),
    ],
    away: 2,
  },
  {
    id: 'clean',
    ranks: [1, 5],
    name: 'Without a Splash',
    by: 'honor',
    ask: 'They were here before splashing was. Bring some in without a slip, and I shall not have heard you.',
    steps: (rank) => [land('Land fish cleanly here', 3 + rank * 2, { area, clean: true })],
    away: 1,
  },
  {
    id: 'dark',
    ranks: [1, 5],
    name: 'After the Ring',
    by: 'honor',
    ask: 'At night nobody writes anything down. It is the best part. Be there for it, with a line in the water.',
    steps: (rank) => [land('Land fish here at night', 3 + rank * 2, { area, time: ['night'] })],
    away: 2,
  },
  {
    id: 'loud',
    ranks: [1, 5],
    name: 'How Loud Was It',
    by: 'hannibal',
    ask: 'I dropped a pencil this morning. Ask how far it was heard. Be gentle. Some may have been asleep.',
    steps: (rank) => [
      parts('Ask who heard the pencil', [
        word(
          'mabel',
          'Mabel Canvas, at the big tent',
          'THAT was a pencil? I have moved the crockery.',
        ),
        word(
          'faith',
          'Faith Quillon, at her stall',
          'I wrote it down. "Thud." I had no idea what of, so I put a six.',
        ),
        ...(rank > 2
          ? [
              word(
                'osgood',
                'Osgood Brimley, with the hats',
                'Two hats went up. I caught them. Nobody was in them at the time.',
              ),
            ]
          : []),
        ...(rank > 3
          ? [
              word(
                'lavinia',
                'Lavinia Shin, at her easel',
                'So THAT is the line in the sky. I had painted round it.',
              ),
            ]
          : []),
      ]),
      tell(
        'Tell Hannibal Chayne how loud it was',
        'hannibal',
        'As far as that. (He ties the pencil to his sleeve with a thread, and the thread to a second thread.)',
      ),
    ],
    away: 5,
  },
  {
    id: 'logs',
    ranks: [1, 5],
    name: 'Knock, and Wait',
    by: 'cornelius',
    ask: 'There are three great logs. Knock on each, and say whether anybody is in. They hate to be first.',
    steps: () => [
      see('Knock on the three great logs', 'Knock on the log', LOGS, {
        reads: [
          'A knock comes back. It is your own, you think. But it has one more in it than you gave.',
        ],
      }),
      tell(
        'Tell Cornelius Setting who was in',
        'cornelius',
        'One MORE knock? Then they are at home, and it is the one that says "not today". Quite right, too.',
      ),
    ],
    away: 8,
  },
  {
    id: 'shown',
    ranks: [1, 5],
    name: 'Measured, Both Ways',
    by: 'hannibal',
    ask: 'Show me a Rare one. I want to measure it, and then from the other end, to see if it is the same.',
    steps: () => [
      {
        goal: 'Show Hannibal Chayne a Rare fish or rarer',
        task: {
          by: 'show',
          person: 'hannibal',
          wants: { rarity: 'rare' },
          lines: [
            'It is longer from the tail. They often are. I put down the average, and an apology.',
          ],
          wrong: 'That I have, in triplicate. The third one has begun to smell.',
        },
      },
    ],
    away: 2,
  },
  {
    id: 'bow',
    ranks: [1, 5],
    name: 'It Was Our Turn',
    by: 'honor',
    ask: 'Somebody bowed to us yesterday, across the lake, and nobody bowed back. It has kept me awake.',
    steps: () => [
      {
        goal: 'Bow at the edge of the lake',
        task: {
          by: 'emote',
          emote: 'bow',
          ...at(BY_THE_LAKE),
          reach: 3.4,
          reads: [
            'Nothing happens. Then, far over on the other bank, what you took for a hill puts its head down.',
          ],
        },
      },
      tell(
        'Tell Honor Hush that you are even',
        'honor',
        'Even? Oh dear, no. It bowed BACK, so now it is our turn again. It has been going on for forty years.',
      ),
    ],
    away: 4,
  },
  {
    id: 'line',
    ranks: [1, 5],
    name: 'Where It Leaves Off',
    by: 'hannibal',
    ask: 'Go to the far bench in the west toward evening, and watch how far the light gets. In steps, please.',
    steps: () => [
      {
        goal: 'Be at the far bench at dusk',
        task: {
          by: 'visit',
          ...at(FAR_BENCH),
          reach: 3,
          time: ['dusk'],
          reads: [
            'It gets as far as your boots. It stays there a moment, as if it were reading the size.',
          ],
        },
      },
      tell(
        'Tell Hannibal Chayne how far it came',
        'hannibal',
        'A boot. I shall put down a boot. Last year it was the bench. (He does not say anything for a moment.)',
      ),
    ],
    away: 8,
  },
  {
    id: 'mug',
    ranks: [1, 5],
    name: 'Rings in the Tea',
    by: 'mabel',
    ask: 'When they walk, there are rings in the tea. Ask round what everybody had this morning. I had four.',
    steps: () => [
      parts('Ask who had rings in their tea', [
        word(
          'gwendolen',
          'Gwendolen Down, by the egg',
          'One, from inside the EGG. I have not told anybody. Four?',
        ),
        word(
          'cornelius',
          'Cornelius Setting, at his amber',
          'Mine has set. There is a ring in it for good. Look.',
        ),
      ]),
      tell(
        'Tell Mabel Canvas how many there were',
        'mabel',
        'Then it was the small one, walking on tiptoe. Bless it. It does that when somebody is asleep.',
      ),
    ],
    away: 5,
  },
];
