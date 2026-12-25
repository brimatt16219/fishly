import type { Crew, CrewJobPlan } from '../../crewTypes.ts';
import { CRADLES, HIGH, LOW } from '../../insides/choirInsides.ts';
import { inRoom } from '../../insides/index.ts';
import type { QuestSpot, QuestStep } from '../../types.ts';
import { at, land, parts, see, some, tell, word } from './steps.ts';

/**
 * The Second Row of the Sunken Choir (task 5.25): whoever sings under their breath, so that
 * the first row has something to stand on. By the rules of the crews of Lashings: ranks
 * only grow, nothing is bought with trust, and what they give is a title, a cap, a flag and
 * a tuning fork, none of any power. All their work can be done in canvas.
 */
export const SECOND_ROW: Crew = {
  id: 'second-row',
  name: 'The Second Row',
  note: 'They sing under their breath. It holds up the others.',
  captain: 'cyril',
  ranks: [
    { title: 'Hum', trust: 1, words: 'You are a Hum. Do not open your mouth yet. ... That is it.' },
    {
      title: 'Murmur',
      trust: 10,
      gift: { is: 'look', style: 'row' },
      words:
        'A Murmur. Take the cap. There is a candle on it, for the page. We have no page. Still.',
    },
    {
      title: 'Verse',
      trust: 24,
      gift: { is: 'flag' },
      words: 'A whole Verse! Fly this. It says nothing at all, very quietly.',
    },
    {
      title: 'Chorus',
      trust: 44,
      gift: { is: 'tool', emote: 'hum' },
      words:
        'You are Chorus. This is the fork that I was given. I have never needed it. I have her.',
    },
    {
      title: 'Solo',
      trust: 68,
      words:
        'Solo. Nobody in the Second Row has ever wanted it. That is how we know whom to give it to.',
    },
  ],
  board: { ...inRoom('choir-nave', 7.4, -15.6), reach: 1.9, label: 'The row book' },
  flag: {
    field: 0x2c5c94,
    mark: 0xffcf58,
    rows: ['....#..', '....##.', '....#.#', '....#..', '..###..', '.####..', '..##...'],
  },
};

const in_ = (room: string, id: string, x: number, z: number, y: number): QuestSpot => ({
  id,
  ...inRoom(room, x, z),
  y,
});
/** Along the aisle, where it is dry whatever is sung. */
const MOUTHS = [
  in_('choir-nave', 'west-first', -9.9, -4.1, HIGH),
  in_('choir-nave', 'east-first', 9.9, -4.1, HIGH),
  in_('choir-nave', 'west-third', -9.9, 5.2, HIGH),
  in_('choir-nave', 'west-fourth', -9.9, 9.8, HIGH),
  in_('choir-nave', 'east-last', 9.9, 14.4, HIGH),
  in_('choir-nave', 'west-last', -9.9, 14.4, HIGH),
];
const HULLS = CRADLES.map(({ x, z }, i) =>
  in_('choir-dock', `cradle-${i + 1}`, x + (x < 0 ? 2.6 : -2.6), z, LOW),
);
const BELLS = [
  in_('choir-foundry', 'by-the-fire', 1.8, -9.9, LOW),
  in_('choir-foundry', 'by-the-wall', -2, -10, LOW),
  in_('choir-foundry', 'by-the-lamp', 5, 9.1, LOW),
];
const area = 'sunken-choir';
const song = (goal: string, room: string, count: number): QuestStep => ({
  goal,
  task: { by: 'song', room, count },
});

/** What the row is asked for: to breathe in with the others, to listen, and to dust. */
export const SECOND_ROW_JOBS: readonly CrewJobPlan[] = [
  {
    id: 'breath',
    ranks: [1, 5],
    name: 'All Together, In',
    by: 'cyril',
    ask: 'Stand with us as the song changes. We breathe in, all four hundred. It wants one more, for luck.',
    steps: (rank) => [
      song('Be in the Nave as the song changes', 'choir-nave', rank < 3 ? 1 : rank < 5 ? 2 : 3),
    ],
    away: 6,
  },
  {
    id: 'mouths',
    ranks: [1, 5],
    name: 'Dust on the Vowels',
    by: 'mopp',
    ask: 'Four hundred years with their mouths open. You would not believe what flies in. Take a cloth.',
    steps: (rank) => [
      see('Dust the mouths of the stone singers', 'Dust its mouth', some(MOUTHS, 2, rank), {
        reads: [
          'A little sand, and a very small crab, who was in the middle of something. You put it back.',
          'It does not stop for you. But the note comes out a shade rounder than it went in.',
        ],
      }),
      tell(
        'Tell Eustace Mopp that they are clean',
        'mopp',
        'I heard it from here. The As are much better. (He looks at the floor.) And where did the sand go?',
      ),
    ],
    away: 4,
  },
  {
    id: 'low',
    ranks: [1, 5],
    name: 'From the Third Stroke',
    by: 'cyril',
    ask: 'Land some of the tenors. They have been holding the same rest since Tuesday, and I think they like it.',
    steps: (rank) => [
      land("Land fish in the tenors' pool", 4 + rank * 2, { area, habitat: 'tenor-pool' }),
    ],
    away: 2,
  },
  {
    id: 'high',
    ranks: [1, 5],
    name: 'Nearly the Top',
    by: 'avis',
    ask: 'The altos think that nobody comes for them. Go and be somebody. Two strokes, on the east side.',
    steps: (rank) => [
      land("Land fish in the altos' pool", 4 + rank * 2, { area, habitat: 'alto-pool' }),
    ],
    away: 2,
  },
  {
    id: 'flat',
    ranks: [1, 5],
    name: 'Who Was Flat',
    by: 'cyril',
    ask: 'Somebody was flat in the fifth verse. We do not mind. But they will be lying awake. Go and ask, kindly.',
    steps: (rank) => [
      parts('Ask who was flat in the fifth verse', [
        word(
          'mopp',
          'Eustace Mopp, on his step',
          'I? I was mopping. I mop in C. (He goes and checks.)',
        ),
        word('avis', 'Avis, by the pool', 'Not flat. LOW. It was on purpose. It was for a fish.'),
        ...(rank > 2
          ? [
              word(
                'stopp',
                'Ludovic Stopp, at his rods',
                'It was the third rod from the left. I have spoken to it.',
              ),
            ]
          : []),
        ...(rank > 3
          ? [
              word(
                'peregrine',
                'Peregrine Stave, in the Dock',
                'The fifth IS flat. It is about Holland. I keep telling them.',
              ),
            ]
          : []),
      ]),
    ],
    away: 4,
  },
  {
    id: 'lean',
    ranks: [1, 5],
    name: 'Something to Lean On',
    by: 'cecily',
    ask: 'Go and stand by the Third Voice for a bit. You need not sing. It is only so that there are two of you.',
    steps: (rank) => [
      {
        goal: 'Keep still beside the Third Voice',
        task: {
          by: 'still',
          ...at(inRoom('choir-nave', 9.4, 9.8)),
          reach: 2.4,
          seconds: 40 + rank * 8,
          reads: [
            'You breathe out, and find that you have been humming, and that something hummed along.',
          ],
        },
      },
    ],
    away: 3,
  },
  {
    id: 'hulls',
    ranks: [1, 5],
    name: 'Read Out the Names',
    by: 'keel',
    ask: 'They forget what they are called, once they have dried. Read each its name. Slowly, and then once more.',
    steps: (rank) => [
      see('Read the boats in the Dry Dock their names', 'Read out its name', some(HULLS, 1, rank), {
        reads: [
          'There is a knock from inside the planks. It may only be the wood.',
          'It stops dripping while you read. When you have done it begins again, a good deal more cheerfully.',
        ],
      }),
      tell(
        'Tell Drusilla Keel that they know',
        'keel',
        'Did any of them answer? No. They never do. But one of them has stopped sulking, and I know which.',
      ),
    ],
    away: 4,
  },
  {
    id: 'clean',
    ranks: [1, 5],
    name: 'Not One Wrong Note',
    by: 'cyril',
    ask: 'Land some without a slip. When a line jerks, the whole first row looks round, and there go the altos.',
    steps: (rank) => [land('Land fish cleanly here', 3 + rank * 2, { area, clean: true })],
    away: 1,
  },
  {
    id: 'shown',
    ranks: [1, 5],
    name: 'A Voice Worth Hearing',
    by: 'avis',
    ask: 'Show me a Rare one. I shall not touch it. I only want to hear how it says goodbye.',
    steps: () => [
      {
        goal: 'Show Avis Treble a Rare fish or rarer',
        task: {
          by: 'show',
          person: 'avis',
          wants: { rarity: 'rare' },
          lines: [
            '(She holds her ear to it for a long time.) It says "Oh well". In F. How sensible of it.',
          ],
          wrong: 'That one only knows the chorus. Everybody knows the chorus.',
        },
      },
    ],
    away: 2,
  },
  {
    id: 'bells',
    ranks: [1, 5],
    name: 'Three That Do Not Agree',
    by: 'gervase',
    ask: 'Knock on the small bells for me, one after another, and say which is right. Hm, hm. I cannot hear it any more.',
    steps: () => [
      see('Knock on the small bells of the Foundry', 'Knock on the bell', BELLS, {
        reads: [
          'One is sure of itself. One is sure of something else. The third asks whether it might go last.',
        ],
      }),
      tell(
        'Tell Gervase Clapp which of them is right',
        'gervase',
        'The third? The THIRD? It was meant to be a bucket. (He takes off his hat to it.) Hm. HM.',
      ),
    ],
    away: 5,
  },
  {
    id: 'verse-up',
    ranks: [1, 5],
    name: 'As It Sounds From Under',
    by: 'cecily',
    ask: 'They only ever hear the top of it, up on the Spire. Go up, and hum them the bottom. The bell takes you.',
    steps: (rank) => [
      parts('Hum the low part to those on the Spire', [
        word(
          'compline',
          'Keeper Compline, at the shrine',
          'Oh, so THAT is what it stands on. Again? Softly.',
        ),
        word(
          'margery',
          'Margery, on the quay',
          'I ought to go. (She sits down on her bag.) How does it go on?',
        ),
        ...(rank > 2
          ? [
              word(
                'lambert',
                'Lambert, by the mailbox',
                'I know that one! It is on the label of the rum.',
              ),
            ]
          : []),
      ]),
    ],
    away: 5,
  },
  {
    id: 'pour',
    ranks: [1, 5],
    name: 'With the Breath',
    by: 'gervase',
    ask: 'I pour as the water moves, or it sets with a hiccup. Stand by the mould, and breathe OUT when I nod.',
    steps: (rank) => [
      song('Be in the Foundry as the song changes', 'choir-foundry', rank < 4 ? 1 : 2),
    ],
    away: 6,
  },
];
