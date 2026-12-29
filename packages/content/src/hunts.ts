import { ITHMERE } from './bosses.ts';
import { SMALL_TUG } from './danglesHunt.ts';
import { ONE_OUTSIDE } from './daylightHunt.ts';
import { placeNamed } from './districts.ts';
import { FAR_HUNTS } from './farHunts.ts';
import type { Hunt, HuntRules } from './huntTypes.ts';
import { LOUD_HUNTS } from './loudHunts.ts';
import { NEAR_HUNTS } from './nearHunts.ts';
import { SEA } from './sea.ts';
import type { Corner } from './types.ts';

export type * from './huntTypes.ts';

/**
 * The hunts, as every player may know them. How each fights is in the secret
 * half (`secret/hunts.ts`), its fish on the page of the great ones
 * (`fish/greatFish.ts`), and the rules in `packages/shared/src/hunt`. The
 * design is in section 7 of the design bible and in `docs/research/m5-hunts.md`.
 * Numbers are first-pass targets, tried with stand-in players by `pnpm hunt`.
 */

/**
 * The page of the book with the great fish on it. It is never finished: there are
 * always more to come.
 */
export const GREAT_PAGE = 'great-fish';

const at = (id: string): { x: number; z: number } => placeNamed(SEA, id) ?? { x: 0, z: 0 };

/** Once round the island about five metres off its shore, under the pier and both docks. */
const ROUND_LANTERNQUAY: readonly Corner[] = [
  [-13.7, 34.2],
  [-4.7, 36.8],
  [4.7, 36.8],
  [13.3, 33],
  [24.6, 34.5],
  [37.6, 33.8],
  [48.6, 27.3],
  [52.8, 15.5],
  [53.4, 3.4],
  [53.3, -8],
  [53.3, -19.3],
  [51.4, -30.9],
  [44.7, -40.5],
  [34.4, -46.2],
  [24, -49.6],
  [14.3, -52.1],
  [4.8, -53.3],
  [-4.8, -53.4],
  [-14.4, -52.3],
  [-24.1, -49.7],
  [-34.2, -46],
  [-44.3, -40.2],
  [-52.7, -31.5],
  [-57.3, -20.2],
  [-58.5, -8],
  [-57.2, 4.2],
  [-53.2, 15.7],
  [-46.5, 25.8],
  [-37.5, 33.7],
  [-24.9, 35],
];

const steps = at('coral-steps');

export const LONG_LANTERN: Hunt = {
  id: 'long-lantern',
  name: 'The Long Lantern',
  area: 'lanternquay',
  level: 1,
  fish: 'long-lantern',
  begins: { by: 'clock' },
  way: { corners: ROUND_LANTERNQUAY, closed: true, speed: 1.15 },
  stays: 560,
  form: 'each',
  thing: { kind: 'lanterns', least: 26, each: 2, most: 44, gap: 1.15 },
  body: [],
  reach: 1.7,
  words: {
    where: 'Lanternquay, by the shore',
    news: 'Something long and lit is coming round Lanternquay. It keeps close to the shore.',
    unknown: 'Something long and lit',
    near: 'A string of lights is coming along the shore. Cast in among them!',
    weak: 'Your rod cannot hold one of those.',
    gone: 'The last of the lights has gone out to sea.',
    landed: 'The last of the lights has gone out to sea.',
    book: [
      'It is no eel. It is a long row of small ones, none of whom will let go of the tail in front.',
      'Take one and the rest close up behind it, and go on round as if nothing had happened.',
      'They come to look at the lamp. They think it is one of them that got lost.',
    ],
  },
  pays: { helped: { coins: 0, xp: 0 }, gone: { coins: 0, xp: 0 } },
};

export const YAWNSHELL: Hunt = {
  id: 'yawnshell',
  name: 'Yawnshell',
  area: 'coral-steps',
  level: 15,
  fish: 'yawnshell',
  begins: { by: 'clock' },
  way: { corners: [[steps.x - 1.5, steps.z + 23.5]], speed: 0 },
  stays: 480,
  form: 'together',
  thing: {
    kind: 'yawn',
    sleeps: 38,
    soonest: 9,
    wakes: 0.6,
    draws: 2.6,
    opens: 15,
    shuts: 1.2,
    near: 15,
  },
  body: [[0, 0, 2.7]],
  reach: 1,
  words: {
    where: 'Coral Steps, the lagoon',
    news: 'Something in the lagoon of Coral Steps has begun to snore.',
    unknown: 'Something asleep',
    near: 'It holds nothing while it sleeps. Yawn at it, and throw when it yawns back!',
    weak: 'Your rod would never hold that. Yawning takes no rod at all, and is paid for.',
    work: 'Yawn at it',
    gone: 'What snored in the lagoon has turned over and gone down again.',
    landed: 'It gave one great yawn, and everybody had their line in it.',
    book: [
      'Nobody has ever yawned beside it without being answered.',
      'Everybody who held on has one, and each of them is the real one. Ask it, and it yawns.',
      'The pearl is its night light. It lets you look, and then it would like the dark back.',
    ],
  },
  pays: { helped: { coins: 380, xp: 400 }, gone: { coins: 120, xp: 120 } },
};

export const HUM_BELOW: Hunt = {
  id: 'hum-below',
  name: 'The Hum Below',
  area: 'open-sea',
  level: 10,
  fish: 'hum-below',
  begins: { by: 'clock' },
  way: {
    corners: [
      [-72, 74],
      [-44, 116],
      [-8, 158],
      [18, 224],
      [62, 268],
      [118, 284],
      [172, 284],
      [208, 236],
      [196, 186],
    ],
    speed: 2,
  },
  stays: 540,
  form: 'together',
  thing: {
    kind: 'meetings',
    wins: 3,
    every: 78,
    up: 44,
    drifts: 0.55,
    held: 0.18,
    hums: { every: 5, speed: 7, reach: 42, slack: 0.45 },
    longer: { seconds: 5, most: 25 },
  },
  body: [
    [0, 9.4, 1.5],
    [0, 6.4, 2.2],
    [0, 3, 2.5],
    [0, -0.6, 2.4],
    [0, -4, 1.9],
    [0, -7.2, 1.3],
  ],
  reach: 1,
  words: {
    where: 'Open sea, south of home',
    news: 'Something is humming in the open sea between Lanternquay and Coral Steps.',
    unknown: 'Something that hums',
    near: 'Three bells hang on its back. Lie still ahead of it, throw as it comes up, and sail on ahead.',
    weak: 'Your rod would never hold that. Ring back as a ring of its hum reaches your boat: that is paid for.',
    work: 'Ring back',
    gone: 'The humming has gone out over the edge of the sea.',
    landed: 'The third bell is off, and the hum has gone up by half a note.',
    book: [
      'One never sees the whole of it. Everybody has seen another part.',
      'The bells were hung on it so that it would not get lost. It has been trying to hand them back.',
      'Answer it and it stays. It had begun to think that it was humming to nobody.',
    ],
  },
  pays: { helped: { coins: 340, xp: 450 }, gone: { coins: 110, xp: 150 } },
};

const { line } = ITHMERE;

export const HUNTS: HuntRules = {
  clock: { minutes: 12, notice: 120 },
  most: 2,
  level: 3,
  ahead: 15,
  near: 110,
  // Gentler than a boss's: a snapped line costs only the moment it takes to throw again.
  line: { ...line, grip: { ...line.grip, start: 0.7, drainSeconds: 5 }, recastSeconds: 2 },
  stirs: 10,
  hunts: [
    LONG_LANTERN,
    YAWNSHELL,
    HUM_BELOW,
    ...FAR_HUNTS,
    ...NEAR_HUNTS,
    ...LOUD_HUNTS,
    ONE_OUTSIDE,
    SMALL_TUG,
  ],
};
