import { FERRY_WAIT } from './deeds.ts';
import { placeNamed } from './districts.ts';
import { KITCHEN_FOLK } from './insides/fenTale.ts';
import { MOSS, onMoss } from './maps/highMoss.ts';
import { MOUND } from './maps/mistmereFen.ts';
import { SEA as OPEN_SEA } from './sea.ts';
import type { Townsperson } from './types.ts';

/**
 * Mistmere Fen as it was, second by second while the spirit bell rings: who
 * walks where, what they say, and which house puts out its windows when. The
 * page alone shows it. Where anybody is follows from the seconds since the
 * stroke, so nothing of it is sent and everybody sees the same.
 *
 * Places are round the island's own middle.
 */

/** A spot on somebody's way, and the second they are there. */
export type Mark = readonly [x: number, y: number, z: number, second: number];

export interface Ghost {
  /** Which figure of `ghost-villager`, or another model by name. */
  as: 'man' | 'woman' | 'child' | 'old' | 'masked' | 'guest';
  /** Where they stand, or the way they go. They are there from its first second to its last, or all the time if they stand. */
  way: readonly Mark[];
  /** The way they face, in degrees, where they stand still. */
  turn?: number;
  /** What they say to whoever comes near, one line after another. */
  lines?: readonly string[];
  /** They are there for whoever has not finished this quest yet, and for nobody else. */
  until?: string;
  /** They go beside somebody who is about today (`fenWalkers.ts`), and nod to them, with no way of their own. */
  beside?: string;
  /** They fade over this many seconds at the end of their way, instead of staying there. */
  fades?: number;
}

/** Heights of the streets, the floors and the water, for feet. */
const STREET = 0.75;
const FLOOR = 0.55;
const SEA = 0.06;

/** The three with white faces, in step, each this many seconds behind the last. */
const BEHIND = 1;
const toTheGate = (after: number): Mark[] =>
  (
    [
      [23.6, FLOOR, 4.7, 18],
      [18, STREET, 10.3, 26.5],
      [14.5, STREET, 9.7, 29],
      [9.8, STREET, 14.4, 34.5],
      [4.4, STREET + 0.2, 9.2, 41.5],
      [-5.1 + after * 0.9, MOUND, -4.2 - after * 0.9, 57],
    ] as const
  ).map(([x, y, z, second]): Mark => [x, y, z, second + after * BEHIND]);

/** Those who left by the reeds went up the High Moss, step by step, to its top (`maps/highMoss.ts`). */
const UP_THE_MOSS: readonly Mark[] = (
  [
    [-36.4, 13.4, MOSS.foot, 28],
    [-37.5, 11.8, MOSS.foot, 30],
    [-37.5, 9.4, MOSS.low, 34],
    [-45, 5.4, MOSS.low, 43],
    [-54, 5.4, MOSS.low, 53],
    [-54, 2.2, MOSS.middle, 58],
    [-47.6, 2.2, MOSS.middle, 65],
    [-39, 0.2, MOSS.middle, 75],
    [-38.5, -3.2, MOSS.top, 80],
    [-41.6, -12, MOSS.top, 92],
  ] as const
).map(([x, z, y, second]): Mark => {
  const spot = onMoss(x, z);
  return [spot.x, y, spot.z, second];
});

const LAMPS_LINE = 'Only up the hill and back, they said. I put on my good shoes.';
const REEDS_LINE = 'We left the door open. It seemed rude to shut it on the water.';

export const GHOSTS: readonly Ghost[] = [
  // The supper: the cook, and seven round the table. The eighth chair is pulled out, and empty.
  {
    as: 'woman',
    way: [[23.9, FLOOR, 3.5, 0]],
    turn: 45,
    lines: ['Wipe your feet. Or do not. It hardly matters today.'],
  },
  // Three with white faces walk to the gate, bow, and stay.
  ...[0, 1, 2].map(
    (after): Ghost => ({
      as: 'masked',
      way: toTheGate(after),
      turn: -135,
      lines: ['Walk with us if you like. Bow when we bow. It is only manners.'],
    }),
  ),
  {
    as: 'man',
    way: [[18.5, STREET, 13.9, 0]],
    turn: 100,
    lines: ['I only know the one tune. Nobody has ever stayed long enough to notice.'],
  },
  {
    as: 'guest',
    way: [[21.9, 0.56, 20.9, 0]],
    turn: 225,
    lines: ['Is it over?', 'Nobody said it was over.'],
  },
  // Somebody's grandmother, with a box, to the tree and back.
  {
    as: 'old',
    way: [
      [4.9, STREET, 19.7, 18],
      [5.9, STREET, 22.3, 21],
      [3.3, STREET, 25, 25],
      [-0.8, 0.6, 28.9, 31],
      [-4.1, 0.6, 30.7, 35],
      [-4.1, 0.6, 30.7, 48],
      [-0.8, 0.6, 28.9, 52],
      [3.3, STREET, 25, 58],
      [5.9, STREET, 22.3, 62],
      [4.9, STREET, 19.7, 65],
    ],
    fades: 2,
    lines: ['I am not hiding anything, dear. Look the other way.'],
  },
  // Whoever was to go with the last boat, at the end of the pier (`the-last-crossing` in deeds.ts).
  {
    as: 'woman',
    way: [[FERRY_WAIT.x, 0.7, FERRY_WAIT.z, 0]],
    turn: 60,
    until: 'the-last-crossing',
    lines: ['He said that he would be back for me. It must be the current.'],
  },
  // Four who go along with the four of today, each on the street that was there.
  ...(
    [
      ['man', 'reed-cutter', 'You cut them too short. So did I. They grow.'],
      ['woman', 'raft', 'Dry peat on top. Somebody has taught you well.'],
      ['old', 'raft-fore', 'We had a road here. It was no quicker.'],
      ['child', 'lamp-less', 'That is eight. There are NINE.'],
    ] as const
  ).map(([as, beside, line]): Ghost => ({ as, way: [], beside, lines: [line] })),
  // The bell-wright, up and down his yard.
  {
    as: 'man',
    way: [0, 1, 2, 3, 4, 5].flatMap((turn): Mark[] => [
      [11.9, FLOOR, -20.2, turn * 20],
      [11.9, FLOOR, -20.2, turn * 20 + 4],
      [13.4, FLOOR, -23, turn * 20 + 8],
      [13.4, FLOOR, -23, turn * 20 + 14],
    ]),
    lines: [
      'One bell is for people. The other tells the water when to lie down.',
      'I have lost a piece of the other. Do not tell anyone who looks thirsty.',
    ],
  },
  {
    as: 'old',
    way: [[-6.5, STREET, 54.9, 0]],
    turn: 100,
    lines: [
      'You are early. The water is not expected until tonight.',
      'Take a lamp in with you. We have plenty, and it is only a step down.',
    ],
  },
  {
    as: 'child',
    way: [[11.5, 0.95, -4.1, 0]],
    turn: 20,
    lines: ['Is it still Thursday where you are?'],
  },
  // Five with lamps go down the High Street over the water, and four leave through the reeds.
  ...[0, 1, 2, 3, 4].map(
    (after): Ghost => ({
      as: after % 2 ? 'woman' : 'man',
      way: [
        [23.6 + (after % 2) * 1.3, SEA, 27.9 - (after % 2) * 1.3, 4 + after * 2.2],
        [43.1 + (after % 2) * 1.3, SEA, 47.4 - (after % 2) * 1.3, 44 + after * 2.2],
      ],
      fades: 5,
      lines: [LAMPS_LINE],
    }),
  ),
  ...(['woman', 'child', 'old', 'child'] as const).map(
    (as, after): Ghost => ({
      as,
      way: [
        [-2.1, SEA, 38.2 + (after % 2) * 0.9, 6 + after * 1.6],
        ...UP_THE_MOSS.map(
          ([x, y, z, second]): Mark => [x + (after % 2) * 0.4, y, z, second + after * 1.6],
        ),
      ],
      fades: 5,
      lines: [
        REEDS_LINE,
        'Up on the Moss it is dry. It always was. We shall look back from there.',
      ],
    }),
  ),
];

/** The houses that say good night, in the order they do, each by the mark on its roof. The rest stay lit to the end. */
export const GOOD_NIGHTS: readonly { house: string; second: number; mark: string }[] = [
  { house: 'eelers', second: 18, mark: 'eel baskets' },
  { house: 'potters', second: 36, mark: 'blue tiles' },
  { house: 'reedcutters', second: 54, mark: 'boat on it' },
  { house: 'ferrymens', second: 72, mark: 'oar' },
  { house: 'grandmothers', second: 90, mark: 'flower pot' },
];

/** Seconds before the end at which the bell tolls low, and the quick strokes that end it. */
export const TOLLS: readonly number[] = [20, 10];
export const LAST_STROKES: readonly number[] = [3, 2, 1];

/** Where somebody is this many seconds after the stroke, which way they go, and how much of them there is. */
export function ghostAt(
  { way, turn = 0, fades = 0 }: Ghost,
  second: number,
): { x: number; y: number; z: number; facing: number; there: number; walks: boolean } | undefined {
  const [first] = way;
  const last = way.at(-1);
  if (!first || !last || second < first[3]) return undefined;
  const facing = (turn * Math.PI) / 180;
  const gone = second - last[3];
  if (way.length === 1 || gone >= 0) {
    const there = fades > 0 && way.length > 1 ? 1 - gone / fades : 1;
    if (there <= 0) return undefined;
    const [bx, , bz] = way.at(-2) ?? first;
    const went = Math.atan2(last[0] - bx, last[2] - bz);
    const [x, y, z] = last;
    return { x, y, z, facing: fades > 0 ? went : facing, there, walks: false };
  }
  const next = way.findIndex((mark) => mark[3] > second);
  const [from, to] = [way[next - 1] ?? first, way[next] ?? last];
  const t = (second - from[3]) / Math.max(0.01, to[3] - from[3]);
  const mix = (i: 0 | 1 | 2): number => from[i] + (to[i] - from[i]) * t;
  const walks = from[0] !== to[0] || from[2] !== to[2];
  // Standing on the way, they still look where they came from going.
  const [ax, az, bx, bz] = walks
    ? [from[0], from[2], to[0], to[2]]
    : [way[next - 2]?.[0] ?? 0, way[next - 2]?.[2] ?? 0, from[0], from[2]];
  const there = Math.min(1, (second - first[3]) / 1.5);
  return { x: mix(0), y: mix(1), z: mix(2), facing: Math.atan2(bx - ax, bz - az), there, walks };
}

/**
 * Five stone lamps that have sunk and twisted, in the order in which each
 * looked at the next. `turn` is the eighth of a turn each has come to, and
 * `shone` the spot its light once fell on: that it draws again while the bell rings.
 */
export const SUNK_LAMPS: readonly {
  id: string;
  x: number;
  z: number;
  turn: number;
  shone: { x: number; z: number };
}[] = [
  { id: 'quay', x: 24.5, z: 20.3, turn: 4, shone: { x: 9.8, z: 35.1 } },
  { id: 'reedbank', x: 9.8, z: 35.1, turn: 4, shone: { x: -0.8, z: 35.1 } },
  { id: 'reedwalk', x: -0.8, z: 35.1, turn: 1, shone: { x: -1, z: 10.6 } },
  { id: 'mound', x: -1, z: 10.6, turn: 1, shone: { x: 11.2, z: -1.6 } },
  { id: 'wall', x: 11.2, z: -1.6, turn: 2, shone: { x: 11.2, z: -21.4 } },
];

const fen = placeNamed(OPEN_SEA, 'mistmere-fen') ?? { x: 0, z: 0 };

/** Folk of the past who can be talked to, while the bell rings and no longer. */
export const PAST_FOLK: readonly Townsperson[] = [
  {
    id: 'supper-cook',
    name: 'The cook',
    role: 'At supper',
    area: 'lanternquay',
    x: fen.x + 23.9,
    y: FLOOR,
    z: fen.z + 3.5,
    turn: 45,
    reach: 1.4,
    greeting: 'Wipe your feet. Or do not.',
    lines: [
      'Eight at the table and seven to eat. I always lay for eight. One does not like to ask.',
      'Mind the soup. It has been hot for longer than I care to say.',
    ],
    says: [
      {
        when: { done: 'one-fish-short' },
        line: 'Eight at the table, and somebody in every chair. Eat. It is because of you that I have stopped counting.',
      },
      {
        when: { friend: true },
        line: 'There are two of you, and I have laid for one. Sit close. We have all had to learn that.',
      },
    ],
  },
  ...KITCHEN_FOLK,
];

/** What is said at supper, a line at each ring, for whoever has a chair there. */
export const SUPPER_TALK: readonly string[] = [
  'Pass the salt. No, the other salt.',
  'Who laid eight places? There are seven of us.',
  'Is it me, or is the floor a little damp?',
  'Nobody make a speech. Remember the last speech.',
  'He only knows the one tune, but he knows it very well.',
  'I said I would only stay a minute.',
  'Somebody has hushed the other bell. It is so quiet without it.',
  'Leave that chair. Somebody always comes late.',
  'My boots are by the door. I hope they are still by the door.',
  'More soup? There is always more soup. That is the trouble with soup.',
  'We should ask the neighbour more often. It never says much.',
  'Look up there. Somebody is fishing off our roof.',
];
