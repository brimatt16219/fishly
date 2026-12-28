import { above, lineAbove, onDangles, SHAPE } from './places/dangles/at.ts';
import { BOBBER } from './places/dangles/index.ts';
import type { Boat, Corner, HiddenPlace, Quest, Title } from './types.ts';

/**
 * The sea of clouds (task 5.123.4). The floor of cloud between the isles of the Dangles can be
 * sailed, in six punts that lie at the jetty of the Loose End and that anybody may take. The
 * wake closes behind one without a sound. Nobody owns one: with nobody in it, it is back at the
 * jetty, and whoever has had enough is taken there by the cloud, from wherever they are.
 *
 * How one goes is reckoned in `packages/shared/src/punts.ts`; who sits in which is the room's
 * (`apps/server/src/room/Punts.ts`). All spots are the sea's own.
 */
export interface PuntRules {
  /** What each is called by, with its number behind it. */
  id: string;
  /** The room in the sky whose cloud this is, and what bites in it. */
  room: string;
  area: 'the-dangles';
  habitat: string;
  /** How high the cloud stands for whoever is out on it, in metres, and on what a punt lies at the jetty. */
  y: number;
  bank: number;
  body: Boat;
  /** Steps a second; how fast one goes, how fast it gathers way and loses it, and below which speed it lies still. */
  steps: number;
  speed: number;
  gathers: number;
  drags: number;
  still: number;
  /** How far out the cloud holds, round the middle of the isles. */
  middle: { x: number; z: number };
  radius: number;
  /** What no punt goes through, and how near its middle comes to each. */
  solids: readonly { outline: readonly Corner[]; gap: number }[];
  /** Where each lies, looking along the jetty, in radians. There are as many as there are spots. */
  moors: readonly { x: number; z: number; facing: number }[];
  /** The ladder: from where one gets in, and where one stands who gets out. */
  board: { x: number; z: number; turn: number; reach: number };
  off: { x: number; z: number };
  /** How near the ladder a punt has to be for that. */
  near: number;
  /** Seconds without a hand on it, or without a connection, after which the cloud takes its people back. */
  idle: number;
  held: number;
  /** The four sheets of the inn, one after another as the wind has laid them, and how near one comes. */
  sheets: {
    act: 'sheet';
    quest: string;
    spots: readonly { x: number; z: number }[];
    reach: number;
  };
  chimney: { x: number; z: number; turn: number };
  /** Where on the sea below somebody belongs who is out here. */
  outside: { x: number; z: number };
}

const { loose, first } = SHAPE.landings;
const way = (loose.turn * Math.PI) / 180;
/** A spot by the jetty of the Loose End: metres along it from its middle, and off its right side. */
const byJetty = (along: number, off: number): { x: number; z: number } =>
  above({
    x: loose.x + Math.sin(way) * along + Math.cos(way) * off,
    z: loose.z + Math.cos(way) * along - Math.sin(way) * off,
  });

const isles = SHAPE.rooms['dangles-isles'].isles;
export const CHIMNEY = above({ x: -49, z: -12 });

export const PUNTS: PuntRules = {
  id: 'cloud-punt',
  room: 'dangles-isles',
  area: 'the-dangles',
  habitat: 'cloud-sea',
  y: 1.2,
  bank: 2.5,
  body: {
    id: 'cloud-punt',
    name: 'A punt',
    description: 'For the cloud between the isles. It has never been wet.',
    fleet: 'odd',
    level: 1,
    places: 2,
    speed: 0,
    turn: 0,
    gather: 1,
    length: 4.8,
    beam: 1.6,
    helm: { x: 0, z: -1.6 },
    // Whoever has the pole stands at the stern, and somebody else between the cushions.
    deck: [
      [-0.5, -1.8, 0.5, -1.4, 0.48],
      [-0.5, -0.5, 0.5, 0.6, 0.48],
    ],
    posts: [],
    soldIn: null,
    price: 0,
    earn: { by: 'made' },
  },
  steps: 30,
  speed: 4.8,
  gathers: 4.2,
  drags: 1.1,
  still: 0.35,
  middle: above({ x: 0, z: 0 }),
  radius: 60,
  solids: [
    ...Object.values(isles).map(({ outline }) => ({ outline: lineAbove(outline), gap: 1.2 })),
    ...[loose, first].map(({ rail }) => ({ outline: lineAbove(rail), gap: 0.85 })),
  ],
  // Three on either side of the jetty, for a sea full of people.
  moors: [2.35, 4.5, 6.65, -2.35, -4.5, -6.6].map((off) => ({ ...byJetty(0.4, off), facing: way })),
  board: { ...byJetty(-0.4, 1.22), turn: loose.turn + 90, reach: 1.7 },
  off: byJetty(-0.4, 0.2),
  near: 8,
  idle: 240,
  held: 20,
  sheets: {
    act: 'sheet',
    quest: 'four-sheets',
    spots: [
      { x: 20, z: 40 },
      { x: 43, z: 4 },
      { x: 30, z: -41 },
      { x: -20, z: -42 },
    ].map(above),
    reach: 3.4,
  },
  chimney: { ...CHIMNEY, turn: 30 },
  outside: onDangles(BOBBER.x, BOBBER.z),
};

export const PUNT_QUESTS: readonly Quest[] = [
  {
    id: 'four-sheets',
    name: 'Four Sheets to the Wind',
    kind: 'errand',
    giver: 'cassius',
    needs: { level: 185, visited: 'the-dangles' },
    soon: 'I have lost something white on something white. It wants somebody with more practice at looking.',
    ask: [
      'I hung out four sheets on Monday. White ones. There was a wind. You see what is under us, do you?',
      'White. All of it. I have looked since Tuesday, with a rope round me. I think I see one. It is a cloud.',
      'There are punts at the Loose End. Anybody may take one. Would you? I would go myself. I would not.',
    ],
    replies: [
      {
        say: 'Does a punt float on a cloud?',
        answer: 'It does so long as nobody asks. So I would be obliged if you did not.',
      },
      {
        say: 'How shall I know them?',
        answer: 'They have a blue hem. And my name in the corner. Clouds are very seldom hemmed.',
      },
    ],
    no: 'Quite right. The guests can sleep on what they brought with them.',
    steps: [
      {
        goal: 'Bring in the four sheets from the cloud',
        waiting:
          'With a blue hem. The wind takes the next one farther, each time. It is that sort of wind.',
        task: { by: 'act', act: 'sheet', count: 4 },
      },
      {
        goal: 'Land two fish out of the sea of clouds',
        waiting:
          'And two of whatever has been lying in them, please. The guests complain that the beds move.',
        task: { by: 'catch', count: 2, area: 'the-dangles', habitat: 'cloud-sea' },
      },
      {
        goal: 'Bring Cassius Hammock his sheets',
        task: {
          by: 'talk',
          person: 'cassius',
          lines: [
            'One, two, three, four. And quite dry! They are softer than they were. (He puts his face in one.)',
            'They will not lie flat any more, do you see? They have been out there. One must tuck them in very hard.',
            'I shall charge more for them. Here, this is some of it already. And do sit further from the edge. For me.',
          ],
        },
      },
    ],
    prize: { coins: 10_000, xp: 15_000 },
  },
];

export const PUNT_HIDDEN: readonly HiddenPlace[] = [
  {
    id: 'mind-the-chimney',
    island: 'the-dangles',
    name: 'Mind the chimney',
    hint: 'Not all that smokes on the sea of clouds is cloud.',
    ...CHIMNEY,
    y: PUNTS.y,
    reach: 4.5,
    lines: [
      'A chimney comes up out of the cloud. It has two pots, and one is warm. Somebody has hung a boot up to dry.',
      'You keep still. Far down in it a voice says: "It is only the wind, dear." And then: "It has a pole."',
    ],
    prize: { coins: 7_000, xp: 9_000 },
  },
];

export const PUNT_TITLES: readonly Title[] = [
  { id: 'tucked-in', name: 'Sheets to the Wind', earn: { by: 'quest', quest: 'four-sheets' } },
];
