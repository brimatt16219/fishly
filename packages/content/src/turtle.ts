import type { TurtleRules } from './caveTypes.ts';
import { SAND } from './maps/rows.ts';
import {
  BENCHES,
  HULL,
  HULL_INSIDE,
  KEEL,
  OARS,
  TURNTURTLE_AT,
  WELL,
} from './places/turnturtle.ts';
import type { Corner, HiddenPlace, Title, Townsperson } from './types.ts';

const { x: midX, z: midZ } = TURNTURTLE_AT;
const at = (x: number, z: number) => ({ x: midX + x, z: midZ + z });
const outline = (corners: readonly Corner[]): Corner[] =>
  corners.map(([x, z]) => [midX + x, midZ + z]);

/**
 * How Turnturtle turns over (task 5.117.3). Whoever has set her five pieces in
 * may pull her over once in each of the game's days, from any of her eight
 * oars, and everybody may pull along: the more hands, the sooner. Then she is
 * up for ten minutes, for the whole sea.
 */
export const TURTLE: TurtleRules = {
  place: 'turnturtle',
  hull: outline(HULL),
  inside: outline(HULL_INSIDE),
  well: outline(WELL),
  middle: at(0, KEEL.z),
  area: 'one-root',
  habitat: 'fish-well',
  oars: OARS.map(({ x, z }) => at(x, z)),
  reach: 1.5,
  seconds: 24,
  stirs: 4,
  rolls: 3,
  up: 600,
  tires: 20,
  bench: 'eighth-bench',
  mends: [
    'The bow goes home with a knock, and the rudder iron after it. The rope finds its own ring. You press in the bung.',
    'You hang the stern lamp up last. All along the hill something settles, like somebody turning over in bed.',
    'She is whole. Eight oars stick out of the sand. Pull on one, and see.',
  ],
  gone: 'That is her side, and it is wood. There is a well in there, but only while she is up.',
  drained: 'She went over, and the well with her. Your bait is still on.',
};

const [eighth = 0] = BENCHES;

export const TURTLE_HIDDEN: readonly HiddenPlace[] = [
  {
    id: 'root-turnturtle',
    island: 'turnturtle',
    name: 'Where the root ends',
    hint: 'Something has hold of the hill, and it did not grow on it.',
    label: 'Follow the root',
    ...at(-20.4, 7.9),
    y: SAND,
    reach: 1.7,
    lines: [
      'It comes up out of the sand, lies over the hill once, and holds on. It goes no farther. It never wanted to.',
      'Wax, coral, peat, rust and ice: it has been to every cellar there is, and brought something from each.',
    ],
    prize: { coins: 400, xp: 500 },
  },
  {
    id: 'name-on-the-stern',
    island: 'turnturtle',
    name: 'Home by Dark',
    hint: 'Letters on the steep end of the hill, all on their heads.',
    label: 'Lean over the stern',
    ...at(21.6, KEEL.z),
    y: KEEL.floor,
    reach: 1.8,
    righted: {},
    lines: [
      'You lean over and read it upside down, which is the right way up for once: HOME BY DARK.',
      'Under it, smaller, somebody has added: "or a little after". And under that, somebody else: "No."',
    ],
    prize: { coins: 900, xp: 1_200 },
  },
  {
    id: 'eighth-bench',
    island: 'turnturtle',
    name: 'The eighth bench',
    hint: 'Seven of her benches are worn. One is as good as new.',
    label: 'Look under the bench',
    ...at(eighth + 1.4, KEEL.z),
    y: KEEL.floor,
    reach: 1.7,
    righted: {
      else: 'There is a chest under it, and it is not for you to open. Somebody has still to set her right.',
    },
    lines: [
      'A coat, folded, with a tuck in it for somebody smaller. And a lamp for a stern, trimmed and full.',
      'Pinned to it: "If you have come this far you will be cold. The lamp is so that we see you coming."',
    ],
    prize: { coins: 12_000, xp: 14_000 },
  },
];

const ROOTS = [
  'root-first-rods',
  'root-borrowed-light',
  'root-cuttings',
  'root-springs',
  'root-ice-larder',
  'root-turnturtle',
];
export const TURTLE_TITLES: readonly Title[] = [
  { id: 'root-and-all', name: 'Root and All', earn: { by: 'places', ids: ROOTS } },
];

/** Who has kept the hill asleep all her life. Every line must be true of the game, as in `townsfolk.ts`. */
export const TURTLE_FOLK: readonly Townsperson[] = [
  {
    id: 'blythe',
    name: 'Blythe Shush',
    role: 'Keeps it quiet',
    area: 'lanternquay',
    ...at(5.8, 11.4),
    y: SAND,
    turn: 20,
    reach: 2.2,
    greeting: 'Softly. It is asleep.',
    lines: [
      'I have kept everybody quiet for it since I was four. It has not once woken up. You are welcome.',
      'You may walk on it, in soft shoes. You may fish off it. You may not stamp, and you may not ask it anything.',
      'It breathes in the evenings. It creaks a little, too. That is age. I do it myself.',
    ],
    says: [
      {
        when: { been: 'eighth-bench' },
        greet: 'You have a new coat.',
        line: 'You went under the bench. I do not want to know what sort of turtle has a bench. ... Was it comfortable?',
        replies: [
          {
            say: 'It is a boat, Blythe.',
            answer: 'It is a turtle that is very good at being a boat. Now hush.',
          },
          {
            say: 'It slept through it.',
            answer: 'There. You see. Forty years of practice, on both our parts.',
          },
        ],
      },
      {
        when: { been: 'name-on-the-stern' },
        greet: 'It rolled over!',
        line: 'It turned right over in its sleep, with people on it, and I said nothing. I am so proud of us both.',
      },
      {
        when: { been: 'root-turnturtle' },
        line: 'That root? That is its blanket. It was cold one winter, and somebody must have tucked it in.',
      },
      {
        when: { weather: ['storm', 'wind'] },
        greet: 'I have told the wind.',
        line: 'I go out in it and say ssh. The wind says ssh back, much louder. We have never settled who started.',
      },
      {
        when: { time: ['night'] },
        greet: 'Good night. Whisper it.',
        line: 'By night I only point. If you see me pointing, that is a whole sentence.',
      },
      {
        when: { been: 'toadstools' },
        line: 'I hear there is a place where one keeps still on a cap for hours. I went. It was a bit lively.',
      },
    ],
  },
];
