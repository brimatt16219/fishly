import { GODSDEEP } from './godsdeep.ts';
import type { Hunt } from './huntTypes.ts';
import { BELOW_AT } from './places/choir/at.ts';
import { SOUNDINGS_AT } from './places/godsdeep/at.ts';
import { inSea, QUAY } from './places/lashings/at.ts';
import { onCrown } from './places/stormcrown/at.ts';
import type { Corner } from './types.ts';

/**
 * The hunts past the first three (task 5.30): one for each large place that had
 * none. They have a rota of their own, so
 * that a player near home does not wait for what they cannot reach yet.
 */

/** There and back again beside itself, for whatever goes up and down one water. */
function upAndDown(line: readonly Corner[], apart = 0.75): Corner[] {
  const round = (metres: number): number => Math.round(metres * 100) / 100;
  const beside = (side: 1 | -1): Corner[] =>
    line.map(([x, z], i) => {
      const [fromX, fromZ] = line[Math.max(0, i - 1)] ?? [x, z];
      const [toX, toZ] = line[Math.min(line.length - 1, i + 1)] ?? [x, z];
      const long = Math.hypot(toX - fromX, toZ - fromZ) || 1;
      return [
        round(x + ((toZ - fromZ) / long) * apart * side),
        round(z - ((toX - fromX) / long) * apart * side),
      ];
    });
  return [...beside(1), ...beside(-1).reverse()];
}

export const HOUSE_THAT_LEFT: Hunt = {
  id: 'house-that-left',
  name: 'The House That Left',
  area: 'mistmere-fen',
  level: 35,
  fish: 'doorkeeper',
  begins: { by: 'clock', far: true },
  way: {
    corners: upAndDown([
      [-299, -239.5],
      [-299, -234.5],
      [-302, -230],
      [-305, -225.5],
      [-303.5, -220.5],
      [-299.5, -217.5],
    ]),
    closed: true,
    speed: 0.42,
  },
  stays: 480,
  form: 'each',
  thing: {
    kind: 'windows',
    windows: [
      [1.75, 1.7],
      [1.75, 0],
      [1.75, -1.7],
      [-1.75, 1.7],
      [-1.75, 0],
      [-1.75, -1.7],
    ],
    lit: 1,
    burns: { least: 9, most: 15 },
    again: 11,
    near: 13,
  },
  body: [
    [0, 1.3, 1.9],
    [0, -1.3, 1.9],
  ],
  reach: 1.9,
  words: {
    where: 'Mistmere Fen, the lanes',
    news: 'One of the drowned houses of Mistmere Fen has stood up, and is going for a walk.',
    unknown: 'A house on its way',
    near: 'Somebody is at home where there is light. Cast at a lit window!',
    weak: 'Whoever keeps that door is too heavy for your rod. You can always knock.',
    work: 'Knock',
    gone: 'The house has sat down again, not quite where it was.',
    landed: 'The house has sat down again, not quite where it was.',
    book: [
      'It has slept under that floor since before there was a floor.',
      'Every lit window has a doorkeeper behind it, and each of them thinks that you are the guest.',
      'It is always back before the bell. The neighbours pretend not to have noticed.',
    ],
  },
  pays: { helped: { coins: 900, xp: 760 }, gone: { coins: 300, xp: 250 } },
};

export const SLOWBURN: Hunt = {
  id: 'slowburn',
  name: 'Slowburn',
  area: 'emberjaw-caldera',
  level: 60,
  fish: 'slowburn',
  begins: { by: 'clock', far: true },
  way: {
    corners: upAndDown(
      [
        [508, -459.5],
        [512, -464.5],
        [516.5, -470],
        [521.5, -475],
        [527, -479.5],
      ],
      0.4,
    ),
    closed: true,
    speed: 0.6,
  },
  lies: 1.2,
  heat: true,
  stays: 480,
  form: 'together',
  thing: {
    kind: 'crust',
    anvils: [
      [519.72, -456.14],
      [533.86, -470.28],
    ],
    reach: 1.9,
    strokes: 6,
    glows: 24,
    smith: 1.1,
  },
  body: [
    [0, 1.6, 1],
    [0, 0, 1],
    [0, -1.8, 0.9],
    [0, -3.6, 0.7],
  ],
  reach: 1.6,
  words: {
    where: 'The Caldera, his throat',
    news: 'Something is turning over in the throat of Emberjaw Caldera, and going hard.',
    unknown: 'Something with a crust',
    near: 'Nothing holds in that crust. Strike the two anvils by turns, and cast as it glows!',
    weak: 'That rod would burn, or break. The anvils ask for none, and are paid for.',
    work: 'Strike',
    gone: 'The crust has closed for good. It has gone down to where it is warmer.',
    landed: 'The last of the crust fell off, and the whole of his throat lit up.',
    book: [
      'It is cold. That is all that is the matter with it.',
      'Two hammers by turns sound to it like somebody coming with coal.',
      'Smiths say it began as a spark that did not want to be hurried.',
    ],
  },
  pays: { helped: { coins: 1600, xp: 1100 }, gone: { coins: 520, xp: 360 } },
};

export const WALKING_LIGHT: Hunt = {
  id: 'walking-light',
  name: 'The Walking Light',
  area: 'frostspire-reach',
  level: 95,
  fish: 'walking-light',
  begins: { by: 'clock', far: true },
  way: {
    corners: [
      [-124, -935],
      [-112, -930],
      [-107, -920],
      [-112, -909],
      [-124, -905],
      [-134, -910],
      [-137, -920],
      [-133, -930],
    ],
    closed: true,
    speed: 0.6,
  },
  lies: 5.85,
  stays: 420,
  form: 'each',
  thing: { kind: 'candle', sees: 2.4, looks: 7, again: 70 },
  body: [],
  reach: 2.7,
  words: {
    where: 'Frostspire Reach, the lake',
    news: 'A light is going through the rooms under the lake of Frostspire Reach.',
    unknown: 'A light under the ice',
    near: 'Saw a hole on its way and wait there. It stops at each one, to see who is up so late.',
    weak: 'Your rod could not lift even that.',
    gone: 'Under the ice somebody has gone to bed, and taken the light along.',
    landed: 'Under the ice somebody has gone to bed, and taken the light along.',
    book: [
      'It goes from room to room to see that everybody is asleep. Nobody has told it that this is a lake.',
      'It lights another at itself and gives you that one. Its own does not grow smaller by it.',
      'The ice sings before it, very softly, like a floor at night.',
    ],
  },
  pays: { helped: { coins: 0, xp: 0 }, gone: { coins: 0, xp: 0 } },
};

export const LONG_DRINK: Hunt = {
  id: 'long-drink',
  name: 'The Long Drink',
  area: 'swelter',
  level: 95,
  fish: 'long-drink',
  begins: { by: 'clock', far: true },
  // From its mouth, down on the river, to where the trees begin.
  way: {
    corners: [
      [536, -845],
      [533.4, -851],
      [531.6, -858],
      [531, -866],
      [532.4, -874],
      [533.4, -882],
    ],
    speed: 0.2,
  },
  lies: 0.72,
  stays: 480,
  form: 'together',
  thing: { kind: 'gulps', drinks: 13, falls: 2.4, pours: 0.8, slowest: 1.2, near: 12 },
  body: [[0, 0, 1.5]],
  reach: 1.2,
  words: {
    where: 'Swelter, the Steeped River',
    news: 'Something green has come down out of the trees of Swelter, and put its mouth in the river.',
    unknown: 'Something very thirsty',
    near: 'A line holds only where the mouthful is. Pour for it as it drinks, and it goes down slower!',
    weak: 'Your rod would never hold that. Pour it another as it drinks: that is paid for.',
    work: 'Pour for it',
    gone: 'It has had enough, and gone back up. The river is a hand lower.',
    landed: 'It hiccupped, and gave back a small lake.',
    book: [
      'One end of it is thirsty. The other has not heard yet.',
      'It means to have one small one, every time.',
      'Its hiccup has put out fires as far off as the town.',
    ],
  },
  pays: { helped: { coins: 2200, xp: 1500 }, gone: { coins: 730, xp: 500 } },
};

/** A spot in the frame of the quay of Lashings, in the sea: `u` to the right of its middle line, `v` out along it. */
const byQuay = (u: number, v: number): Corner => {
  const { x, z } = inSea(QUAY.at(u, v));
  return [x, z];
};

export const BAILIFF: Hunt = {
  id: 'bailiff',
  name: 'The Bailiff',
  area: 'lashings',
  level: 20,
  fish: 'bailiff',
  begins: { by: 'clock', far: true },
  // The Empty Berth has had room for one more ship all along, and it is as broad as two.
  way: {
    corners: upAndDown([byQuay(0, 28), byQuay(0, 32), byQuay(0, 36)], 0.35),
    closed: true,
    speed: 0.2,
  },
  stays: 480,
  form: 'together',
  thing: {
    kind: 'ropes',
    ropes: [byQuay(6, 29), byQuay(-5.4, 31), byQuay(6, 37.5), byQuay(-5.4, 37.5)],
    reach: 1.7,
    every: 27,
    warns: 5,
    holds: 30,
    eachMore: 5,
    slips: 5,
    gains: 0.06,
  },
  body: [
    [1.2, 1, 2.3],
    [-1.2, 1, 2.3],
    [0, -1.6, 2.3],
  ],
  reach: 1,
  words: {
    where: 'Lashings, the Empty Berth',
    news: 'Something as broad as two ships has come up in the Empty Berth of Lashings, about a debt.',
    unknown: 'Somebody about a debt',
    near: 'Pull at it, and keep a rope hauled: if none is held as it leans, it slips every line!',
    weak: 'Your rod would never hold that. Haul the ropes that hold the town: that is paid for.',
    work: 'Haul the rope',
    gone: 'It has written something down and gone. It will be back about it.',
    landed: 'It was given an old tin, wrote out a receipt, and left content.',
    book: [
      'It comes for what is owed since the first two ships were tied together. Nobody remembers what that was.',
      'It takes anything, as long as it is handed over properly. An empty tin will do.',
      'Its mouth has a lock on it. It has mislaid the key and does not wish to talk about that.',
    ],
  },
  pays: { helped: { coins: 560, xp: 560 }, gone: { coins: 190, xp: 190 } },
};

/** Eight corners of a round out on the open sea, east of the Isles. */
const outside = Array.from({ length: 8 }, (_, i): Corner => {
  const angle = (i / 8) * Math.PI * 2;
  const { x, z } = onCrown(212 + Math.sin(angle) * 15, 12 + Math.cos(angle) * 15);
  return [x, z];
});

export const STRAY_POINT: Hunt = {
  id: 'stray-point',
  name: 'The Stray Point',
  area: 'stormcrown-isles',
  level: 140,
  fish: 'pretender',
  begins: { by: 'clock', far: true },
  way: { corners: outside, closed: true, speed: 0.35 },
  stays: 600,
  form: 'together',
  thing: { kind: 'strikes', every: 20, warns: 3.6, marks: 3, near: 24, helps: 0.012 },
  body: [[0, 0, 2.6]],
  reach: 1.2,
  words: {
    where: 'East of the Stormcrown',
    news: 'One point too many has been counted in the ring of the Stormcrown Isles. It stands outside.',
    unknown: 'A point too many',
    near: 'Lightning looks for it. When it hums, let go of the line and drift, until it has struck!',
    weak: 'Your rod would never hold that. Hum along with it as it hums: that steadies it, and is paid for.',
    work: 'Hum along',
    gone: 'The point has walked off along the sea floor. The ring has its old number again.',
    landed: 'It bowed, and the point slid over its eyes. Everybody pretended not to have seen.',
    book: [
      'It found the thing lying about and put it on. As far as it knows, that is how it is done.',
      'Lightning takes it for the real one. It has never put that right, and it is flattered.',
      'It is waiting to be asked back in. Nobody has told it that the ring has been full for ages.',
    ],
  },
  pays: { helped: { coins: 3300, xp: 1600 }, gone: { coins: 1100, xp: 530 } },
};

/** Down one side of the aisle of the Nave and up the other. */
const aisle = (
  [
    [4.6, -13.2],
    [4.6, 13.4],
    [-4.6, 13.4],
    [-4.6, -13.2],
  ] as const
).map(([x, z]): Corner => [BELOW_AT.x + x, BELOW_AT.z + z]);

export const EMPTY_ROBES: Hunt = {
  id: 'empty-robes',
  name: 'The Empty Robes',
  area: 'sunken-choir',
  level: 185,
  fish: 'evensong',
  begins: { by: 'clock', far: true },
  way: { corners: aisle, closed: true, speed: 0.7 },
  lies: 2.05,
  stays: 300,
  form: 'each',
  thing: {
    kind: 'robes',
    least: 8,
    each: 1,
    most: 24,
    gap: 2.1,
    drum: { every: 1.2, slack: 0.4 },
    steps: 8,
    near: 5,
  },
  body: [],
  // From the aisle to wherever the water of either side begins, and a throw farther.
  reach: 24,
  words: {
    where: 'The Nave of the Sunken Choir',
    news: 'Candles are coming up the Nave of the Sunken Choir, in a line, and at a walk.',
    unknown: 'Robes, and nobody',
    near: 'Walk along beside the robes, one step to each stroke of the drum. Eight, and a hood turns to you!',
    weak: 'Your rod would never hold that. Walk along for eight steps all the same: that is noticed, and paid.',
    work: 'Step',
    gone: 'The last candle has gone out at the north door. The robes hang in their cupboard again.',
    landed: 'One hood was empty as they went out. The others walked on as if they had not noticed.',
    book: [
      'There is nobody in it. It is most particular about that, and holds its sleeves accordingly.',
      'They have forgotten what the walk was for. None of them wants to be the first to ask.',
      'Somebody irons them. The cupboard has been locked since before the water.',
    ],
  },
  pays: { helped: { coins: 3900, xp: 1900 }, gone: { coins: 1300, xp: 640 } },
};

export const SINKER_TAKER: Hunt = {
  id: 'sinker-taker',
  name: 'What Took the Sinker',
  area: 'godsdeep',
  level: 240,
  fish: 'whichsinker',
  begins: { by: 'clock', far: true },
  // Straight down, and no way anywhere else.
  way: { corners: [[SOUNDINGS_AT.x, SOUNDINGS_AT.z + 1]], speed: 0 },
  lies: 0.24,
  stays: 420,
  form: 'together',
  thing: {
    kind: 'depths',
    marks: GODSDEEP.line.marks.map(({ name, metres }) => ({ name, metres })),
    runs: 0.5,
    lies: 32,
    sinks: 5,
    near: 4,
  },
  body: [[0, 0, 5]],
  reach: 1,
  within: 5.6,
  faced: true,
  words: {
    where: 'The hole in Soundings',
    news: 'Every bell on the ropes of Soundings is ringing by itself, from the bottom up.',
    unknown: 'A weight, going down',
    near: 'It lies at one of the five marks, and soon at another. Let your line down to it, and mind if it trembles!',
    weak: 'Your rod would never hold that. Listen at the edge instead: it rules a mark out for everybody, and is paid.',
    work: 'Listen',
    gone: 'The last bell has stopped. Whatever it was has gone down, with what it took.',
    landed: 'It came up very slowly and gave a cough. The clerk has written the sinker in again.',
    book: [
      'It swallowed the sinker from his line, so long ago that it has forgotten how to float.',
      'It goes down because it is heavy, and comes up because it is sorry. Then it is heavy again.',
      'The clerk asks for the sinker back every time, and every time it says: which sinker?',
    ],
  },
  pays: { helped: { coins: 4700, xp: 2400 }, gone: { coins: 1570, xp: 800 } },
};

export const FAR_HUNTS: readonly Hunt[] = [
  BAILIFF,
  HOUSE_THAT_LEFT,
  SLOWBURN,
  LONG_DRINK,
  WALKING_LIGHT,
  STRAY_POINT,
  EMPTY_ROBES,
  SINKER_TAKER,
];
