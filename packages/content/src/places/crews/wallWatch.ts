import type { Crew, CrewJobPlan, CrewRank } from '../../crewTypes.ts';
import type { QuestSpot } from '../../types.ts';
import { onCrown } from '../stormcrown/at.ts';
import { LEVEL } from '../stormcrown/shape.ts';
import { at, land, parts, see, some, tell, word } from './steps.ts';

/**
 * The Wall Watch of Lee Harbour (task 5.22): whoever stands on the breakwater so that
 * nobody else has to. By the rules of the crews of Lashings: ranks only grow, nothing is
 * bought with trust, and what they give is a title, a hat, a flag and a bell with no
 * clapper, none of any power.
 */
export const WALL_WATCH: Crew = {
  id: 'wall-watch',
  name: 'The Wall Watch',
  note: 'They stand on the wall, so that nobody else has to.',
  captain: 'hepzibah',
  ranks: [
    { title: 'Splashed', trust: 1, words: 'You are Splashed. It is a beginning. One. Two.' },
    {
      title: 'Wet',
      trust: 10,
      gift: { is: 'look', style: 'watch' },
      words:
        'Wet. I am pleased for you. Here is the hat. It keeps nothing off, but we see who you are.',
    },
    {
      title: 'Soaked',
      trust: 24,
      gift: { is: 'flag' },
      words: 'Soaked, and still here. Fly this. Seven waves, and one of them is the great one.',
    },
    {
      title: 'Standing',
      trust: 44,
      gift: { is: 'tool', emote: 'ring' },
      words:
        'You stood. So this was my first bell. My mother took the clapper out. We needed the sleep.',
    },
    {
      title: 'Dry',
      trust: 68,
      words:
        'Nobody has been Dry since my grandfather. It only means that you have stopped noticing. Six. Seven.',
    },
  ],
  board: { ...onCrown(-9, 183), reach: 1.9, label: 'The watch book' },
  flag: {
    field: 0x2f3a52,
    mark: 0xf2c230,
    rows: ['...#...', '..###..', '..###..', '.#####.', '.#####.', '#######', '...#...'],
  },
};

const wall = (id: string, x: number, z: number, y: number = LEVEL.town): QuestSpot => ({
  id,
  ...onCrown(x, z),
  y,
});
const HOOKS = [
  wall('shrine-hook', -19, 129),
  wall('rod-hook', 10.6, 118.8),
  wall('sail-hook', 29.9, 140.2),
];
const LAMPS = [
  wall('west-lamp', -23.2, 144.8),
  wall('stair-lamp', 11, 144.8),
  wall('street-lamp', -3.4, 125.7),
  wall('row-lamp', 21.6, 122.7),
  wall('end-lamp', -30, 109),
  wall('quay-lamp', 17.4, 156.8, LEVEL.quay),
];
const STONES = [
  wall('bell-stone', -6, 183.2),
  wall('west-stone', -22, 182.2),
  wall('east-stone', 18.6, 181.8),
  wall('corner-stone', -44.2, 165.4),
  wall('door-stone', -40.4, 155.6, LEVEL.quay),
];
const area = 'stormcrown-isles';
const storm = (goal: string, what: 'toll' | 'wave' | 'glass' | 'fork', count: number) => ({
  goal,
  task: { by: 'storm', what, count } as const,
});

/** What the watch is asked for: to stand, to count, and to see that nothing has blown off that was there. */
export const WALL_WATCH_JOBS: readonly CrewJobPlan[] = [
  {
    id: 'bell',
    ranks: [1, 5],
    name: 'My Other Arm',
    by: 'hepzibah',
    ask: 'Ring some of them in for me. WITH the seventh. I shall stand beside you and say nothing. I shall count.',
    steps: (rank) => [storm('Ring the bell with the seventh wave', 'toll', 1 + rank)],
    away: 6,
  },
  {
    id: 'hooks',
    ranks: [1, 5],
    name: 'Something to Hold',
    by: 'hepzibah',
    ask: 'Pull at each hook along the street. If one comes off in your hand, tell nobody, and stand there instead.',
    steps: () => [
      see('Pull at the hooks along the street', 'Pull at the hook', HOOKS, {
        reads: [
          'You hang from it with your whole weight. It does not so much as sigh.',
          'It holds. Somebody has scratched into it: "So did you."',
        ],
      }),
      tell(
        'Tell Hepzibah that they hold',
        'hepzibah',
        'All of them? Then nobody has lost anybody since breakfast. I shall write that down. Five.',
      ),
    ],
    away: 3,
  },
  {
    id: 'lamps',
    ranks: [1, 5],
    name: 'The Hard Yellow',
    by: 'constance-ells',
    ask: 'Look in at the lamps after dark. One of them leans, and I should like to know by how many degrees.',
    steps: (rank) => [
      see('After dark, look at the lamps', 'Look at the lamp', some(LAMPS, 2, rank), {
        time: ['dusk', 'night', 'dawn'],
        reads: [
          'It burns quite straight in there, and looks out at you as if you were the weather.',
          'It leans a little. So do you, by now. Between you it comes out even.',
        ],
      }),
    ],
    away: 4,
  },
  {
    id: 'stones',
    ranks: [1, 5],
    name: 'All Present',
    by: 'hepzibah',
    ask: 'Walk the wall, and see that it is all there. It always has been. That is because somebody looks.',
    steps: (rank) => [
      see('Look for loose stones along the wall', 'Look for loose stones', some(STONES, 2, rank), {
        reads: [
          'You push. It does not move. You have the feeling that it pushed back.',
          'There is one that is loose. You say something kind to it, and it sits down again.',
        ],
      }),
      tell(
        'Tell Hepzibah that the wall is there',
        'hepzibah',
        'I thought so. I was standing on it. But one does like to hear it from somebody.',
      ),
    ],
    away: 4,
  },
  {
    id: 'still',
    ranks: [1, 5],
    name: 'The Dog Watch',
    by: 'hepzibah',
    ask: 'Stand by the bell for a while, and look at the sea. It behaves better when it knows that it is watched.',
    steps: (rank) => [
      {
        goal: 'Keep still by the bell on the wall',
        task: {
          by: 'still',
          ...at(onCrown(-6, 183.4)),
          reach: 3,
          seconds: 40 + rank * 8,
          reads: [
            'Four. Five. A gull goes by backwards. Six. It is a very long moment. Seven, and you are still there.',
          ],
        },
      },
    ],
    away: 3,
  },
  {
    id: 'tea',
    ranks: [1, 5],
    name: 'Has Anybody Blown Away',
    by: 'hepzibah',
    ask: 'Go and ask whether they are all still there. If somebody does not answer, ask Rolf. He will have them.',
    steps: (rank) => [
      parts('Ask whether they are still there', [
        word(
          'tabitha',
          'Tabitha, by her window',
          'I am. I sewed myself to the counter in the spring.',
        ),
        word('magnus', 'Magnus, under his awning', 'HERE! Sorry. Yes. Here. Did it carry?'),
        ...(rank > 2
          ? [
              word(
                'alaric',
                'Alaric, at his rods',
                'So far. (He knocks on wood, and lets go of it at once.)',
              ),
            ]
          : []),
        ...(rank > 3
          ? [word('ferdinand', 'Ferdinand, in the street', 'I was yesterday. I could swear to it.')]
          : []),
      ]),
    ],
    away: 3,
  },
  {
    id: 'lee',
    ranks: [1, 5],
    name: 'What the Wall Is For',
    by: 'hepzibah',
    ask: 'Land some fish in the lee. That is what we keep the sea out of it for. Somebody ought to use it.',
    steps: (rank) => [
      land('Land fish in the lee of the wall', 5 + rank * 2, { area, habitat: 'lee-water' }),
    ],
    away: 1,
  },
  {
    id: 'night',
    ranks: [1, 5],
    name: 'Not to Wake Anybody',
    by: 'hugh',
    ask: 'My guests hear every splash. At night, land some cleanly. They only turn over once, and then it squeaks.',
    steps: (rank) => [
      land('At night, land fish cleanly here', 2 + rank * 2, {
        area,
        time: ['night'],
        clean: true,
      }),
    ],
    away: 2,
  },
  {
    id: 'shown',
    ranks: [1, 5],
    name: 'Something for the Book',
    by: 'hepzibah',
    ask: 'Show me one that is Rare. I write down what goes by, and it has been "wave" for forty years.',
    steps: () => [
      {
        goal: 'Show Hepzibah a Rare fish or rarer',
        task: {
          by: 'show',
          person: 'hepzibah',
          wants: { rarity: 'rare' },
          lines: [
            '(She writes for a long time.) "Not a wave." There. My mother would have framed that.',
          ],
          wrong: 'That is very nice. But I have a page of those, between the waves.',
        },
      },
    ],
    away: 2,
  },
  {
    id: 'fork',
    ranks: [1, 5],
    name: 'Light to Count By',
    by: 'constance-ells',
    ask: 'Set your copper fork at one of the posts. The wall is easier to hold when one can see it.',
    steps: () => [storm('Set a copper fork at any post', 'fork', 1)],
    away: 3,
  },
  {
    id: 'waves',
    ranks: [1, 5],
    name: 'The Other Side of It',
    by: 'hepzibah',
    ask: 'Go up on the Terraces in your oilskins, and stand there when it comes. One should have been introduced.',
    steps: (rank) => [
      storm('Ride out the seventh on the Terraces', 'wave', 1 + Math.ceil(rank / 2)),
    ],
    away: 7,
    needs: { level: 135 },
  },
  {
    id: 'glass',
    ranks: [1, 5],
    name: 'Mended With Sky',
    by: 'orla',
    ask: 'The lamps on your wall are my glass, and they do get hit. Bring in a few splinters, while they glow.',
    steps: (rank) => [storm('Pick up splinters after a strike', 'glass', 1 + Math.ceil(rank / 2))],
    away: 7,
    needs: { boat: true },
  },
];

/** Whoever has stood on the wall says so, and is told so. */
export const watchRank = (least: CrewRank) => ({ rank: { crew: 'wall-watch', least } }) as const;
