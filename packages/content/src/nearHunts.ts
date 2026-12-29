import { placeNamed } from './districts.ts';
import type { GuestStop, Hunt } from './huntTypes.ts';
import shape from './maps/coralSteps.json' with { type: 'json' };
import { POOL_WATER, STEPS } from './maps/coralSteps.ts';
import { KETTLE } from './places/simmerdown/at.ts';
import { FLATS } from './places/skyglassFlats.ts';
import { STREAM_WATER } from './places/windfallOrchard.ts';
import { SEA } from './sea.ts';
import type { Corner } from './types.ts';

/**
 * Four more hunts for the first days (task 5.30). Old Douse and the Stairgoer
 * are stirred up by fishing in their waters, and only those near by are told;
 * the Odd Guest takes its turn in the rota of the waters near home; and Nobody's
 * Ship comes with the fog.
 */

const at = (id: string): { x: number; z: number } => placeNamed(SEA, id) ?? { x: 0, z: 0 };

/**
 * It keeps to the water between the old quay and the harbour, so that the end of the dock and all
 * of its other side stay as they are for whoever fishes there for the first time.
 */
export const OLD_DOUSE: Hunt = {
  id: 'old-douse',
  name: 'Old Douse',
  area: 'lanternquay',
  level: 5,
  fish: 'old-douse',
  begins: { by: 'meter', catches: 60, eachMore: 35, rest: 25 },
  way: {
    corners: [
      [4.8, 35.8],
      [5.2, 39.6],
      [5.6, 43.6],
      [5.2, 47.4],
    ],
    stops: true,
    speed: 2.2,
  },
  stays: 480,
  form: 'together',
  thing: {
    kind: 'lamps',
    lamps: [
      [1.25, 35.6],
      [1.25, 39.6],
      [1.25, 43.6],
      [1.25, 47.2],
    ],
    reach: 1.7,
    basks: 17,
    dithers: 10,
    burns: 45,
    rests: 4,
  },
  body: [
    [0, 0.4, 1.7],
    [0, -1.4, 1],
  ],
  reach: 1,
  tells: 130,
  faced: true,
  words: {
    where: 'Lanternquay, the old quay',
    news: 'Four old lamps have gone out along the old quay of Lanternquay, one after another.',
    unknown: 'Something dark',
    near: 'In the dark it is not there at all. Light a lamp on the quay, and throw when it comes to blow it out!',
    weak: 'Your rod would never hold that. Lighting lamps takes no rod, and is paid for.',
    work: 'Light the lamp',
    gone: 'It has gone to see about the moon.',
    landed: 'All four lamps are lit, and it has said nothing about it.',
    book: [
      'It does not mean any harm. It is only trying to get some sleep.',
      'With two lamps lit it cannot decide which one to be cross with.',
      'The lamplighters have never seen it. They think that it is the wind.',
    ],
  },
  pays: { helped: { coins: 170, xp: 220 }, gone: { coins: 55, xp: 75 } },
};

const steps = at('coral-steps');

/** The middle of the larger basin of a pool, in the sea, with the height of its water. */
function pool(id: keyof typeof shape.pools, step: number): { x: number; z: number; y: number } {
  const [x = 0, z = 0] = shape.pools[id].basins.at(-1) ?? [];
  return { x: steps.x + x, z: steps.z + z, y: step + POOL_WATER };
}
const POOLS = [
  pool('low', STEPS.step1),
  pool('broad', STEPS.step2),
  pool('middle', STEPS.step3),
  pool('crown', STEPS.summit),
];

export const STAIRGOER: Hunt = {
  id: 'stairgoer',
  name: 'The Stairgoer',
  area: 'coral-steps',
  level: 12,
  fish: 'stairgoer',
  begins: { by: 'meter', catches: 80, eachMore: 45, rest: 25 },
  way: {
    corners: POOLS.map(({ x, z }): Corner => [x, z]),
    heights: POOLS.map(({ y }) => y),
    stops: true,
    speed: 2,
  },
  stays: 480,
  form: 'together',
  thing: {
    kind: 'climbs',
    sits: 90,
    keeps: 0.5,
    cheers: { near: 14, again: 7, seconds: 5, most: 30 },
  },
  body: [[0, 0, 1.8]],
  reach: 1,
  within: 8.5,
  tells: 170,
  faced: true,
  words: {
    where: 'Coral Steps, the pools',
    news: 'Something in the lowest pool of Coral Steps is looking up the stairs.',
    unknown: 'Something on its way up',
    near: 'Tire it, and it hauls itself up to the next pool. Run up beside it, and throw again!',
    weak: 'Your rod would never hold that. Cheer it on from the rim: that is paid for.',
    work: 'Cheer it on',
    gone: 'It has let itself slide all the way down, with a sigh at every step.',
    landed: 'It sits in the topmost pool with its chin on the rim, and looks at all of it.',
    book: [
      'The stair on its head has nine steps. It counts them on the way up, for company.',
      'It wants to be at the top before the hour strikes. Nobody has asked it which hour.',
      'It slides down one step if it has to, and never more than one. It has its pride.',
    ],
  },
  pays: { helped: { coins: 340, xp: 380 }, gone: { coins: 110, xp: 120 } },
};

const kettle = at('kettle-rock');
const orchard = at('windfall-orchard');
const flats = at('skyglass-flats');
const drizzle = at('drizzle-end');

const STOPS: readonly GuestStop[] = [
  {
    as: 'lid',
    spots: [[kettle.x + KETTLE.x, kettle.z + KETTLE.z]],
    y: KETTLE.water,
    where: 'Kettle Rock',
    news: 'Somebody has put a lid on the pool of Kettle Rock. Nobody there owns a lid.',
    near: 'It makes a good lid. Now and then it has to lift, as lids do: let your line in under it!',
  },
  {
    as: 'dozes',
    spots: [[orchard.x - 6.8, orchard.z - 13.8]],
    y: STREAM_WATER,
    where: 'The Windfall Orchard',
    news: 'Somebody large has lain down under the trees of the Windfall Orchard, hat over the eyes.',
    near: 'It naps as one does here after lunch. Say good day, and throw while it is awake!',
  },
  {
    as: 'mirror',
    // On either side of the boardwalk, which is where the mirror stands.
    spots: [
      [flats.x - 4.8, flats.z + 20],
      [flats.x + 3.6, flats.z + 20],
    ],
    y: FLATS.water,
    where: 'Skyglass Flats',
    news: 'Skyglass Flats have the picture of somebody in them who is not there.',
    near: 'What you see is only its picture. It is where the rings go out: cast there!',
  },
  {
    as: 'hops',
    spots: [
      [drizzle.x - 2.5, drizzle.z + 10.5],
      [drizzle.x + 9, drizzle.z + 11],
      [drizzle.x + 3, drizzle.z + 19.5],
    ],
    y: 0,
    where: 'Drizzle End',
    news: 'At Drizzle End somebody is going from puddle to puddle, and seems to be enjoying it.',
    near: 'It stands about in the rain, as everybody does here, and then goes one farther. Cast where it stands!',
  },
];

export const ODD_GUEST: Hunt = {
  id: 'odd-guest',
  name: 'The Odd Guest',
  area: 'near-isles',
  level: 8,
  fish: 'odd-guest',
  begins: { by: 'clock' },
  way: {
    corners: STOPS.flatMap(({ spots }) => spots),
    heights: STOPS.flatMap(({ spots, y }) => spots.map(() => y)),
    stops: true,
    speed: 0,
  },
  stays: 540,
  form: 'each',
  thing: {
    kind: 'guest',
    stops: STOPS,
    shuts: 8,
    lifts: 7,
    wakes: 14,
    stands: 11,
    moves: 3,
    near: 12,
  },
  body: [],
  reach: 1.9,
  words: {
    where: 'A small isle, by turns',
    news: 'Somebody has come to one of the small isles, and is behaving as one does there.',
    unknown: 'Somebody on a visit',
    near: 'It does as things are done here. Do the same, and cast!',
    weak: 'Your rod could not lift even its hat.',
    work: 'Say good day',
    gone: 'It has thanked everybody and left, a little too early, so as not to be a bother.',
    landed: 'It has thanked everybody and left, a little too early, so as not to be a bother.',
    book: [
      'It has read that one should do as the locals do. It has not read which locals.',
      'It packs one suitcase for every journey. In it there is a smaller suitcase.',
      'It has written to its mother that it was taken for a native four times.',
    ],
  },
  pays: { helped: { coins: 0, xp: 0 }, gone: { coins: 0, xp: 0 } },
};

/** Eight corners of a round out on the open sea, between the Orchard and Coral Steps. */
const IN_FOG = Array.from({ length: 8 }, (_, i): Corner => {
  const angle = (i / 8) * Math.PI * 2;
  const tenth = (metres: number): number => Math.round(metres * 10) / 10;
  return [tenth(215 + Math.sin(angle) * 22), tenth(215 + Math.cos(angle) * 22)];
});

export const NOBODYS_SHIP: Hunt = {
  id: 'nobodys-ship',
  name: "Nobody's Ship",
  area: 'open-sea',
  level: 22,
  fish: 'nobodys-mate',
  begins: { by: 'weather', weather: 'fog', rest: 45 },
  way: { corners: IN_FOG, closed: true, speed: 0.35 },
  stays: 660,
  form: 'together',
  thing: {
    kind: 'lure',
    rings: 3,
    again: 3,
    near: 22,
    gapes: 42,
    shuts: 4,
    stays: { seconds: 2, most: 12, again: 8 },
    flees: { metres: 62, seconds: 11 },
  },
  body: [
    [0, 4.2, 2.2],
    [0, 1, 3],
    [0, -2.6, 2.7],
    [0, -5.6, 1.6],
  ],
  reach: 1,
  words: {
    where: 'Open sea, southeast of home',
    news: 'In the fog southeast of Lanternquay a ship is ringing its bell. No ship is expected.',
    unknown: 'A ship',
    near: 'The man at the rail never moves. Ring your bell three times, and wait for it to answer!',
    weak: 'Your rod would never hold that. Ring your bell for it: that is all it wants, and is paid for.',
    work: 'Ring the bell',
    gone: 'The ship has gone on into the fog. There was nobody at the wheel.',
    landed: 'It rang its bell once more, quite differently, and sank as if it had been invited.',
    book: [
      'It has eaten nobody. It only wants somebody to talk to, and has found that people come for ships.',
      'The man at the rail is a wart. It is very proud of how he has turned out.',
      'It knows one word, and that is a bell. It is glad each time that somebody else knows it too.',
    ],
  },
  pays: { helped: { coins: 340, xp: 460 }, gone: { coins: 110, xp: 150 } },
};

export const NEAR_HUNTS: readonly Hunt[] = [OLD_DOUSE, ODD_GUEST, STAIRGOER, NOBODYS_SHIP];
