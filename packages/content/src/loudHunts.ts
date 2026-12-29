import { placeNamed } from './districts.ts';
import type { Hunt } from './huntTypes.ts';
import { JAW } from './maps/emberjawCaldera.ts';
import { SEA } from './sea.ts';
import type { Corner } from './types.ts';

/**
 * Three hunts that something calls up by itself (task 5.30): the Ash Flight comes
 * after every third lullaby, the Quarrel once enough has been landed out on the open
 * sea, and Bergback with the wind.
 */

const caldera = placeNamed(SEA, 'emberjaw-caldera') ?? { x: 0, z: 0 };
const offJaw = (x: number, z: number): Corner => [caldera.x + x, caldera.z + z];

export const ASH_FLIGHT: Hunt = {
  id: 'ash-flight',
  name: 'The Ash Flight',
  area: 'emberjaw-caldera',
  level: 25,
  fish: 'light-sigh',
  begins: { by: 'deed', deed: 'lullaby', times: 3 },
  way: { corners: [offJaw(3, 45)], speed: 0 },
  stays: 180,
  form: 'each',
  thing: {
    kind: 'flight',
    least: 16,
    each: 2,
    most: 40,
    // Off the black sand under his chin, from his one hand to the other.
    shore: [offJaw(-19, 41), offJaw(-12, 45), offJaw(0, 47), offJaw(10, 45.5), offJaw(21, 41)],
    from: [caldera.x - 1.95, JAW.nose, caldera.z - 12],
    glides: 11,
    follows: 16,
    cools: 25,
    stone: 'heavy-sigh',
  },
  body: [],
  reach: 1.7,
  tells: 190,
  words: {
    where: 'The Caldera, the Warm Shore',
    news: 'The giant of Emberjaw has been sung to three times. He is drawing a very long breath.',
    unknown: 'Something he let out',
    near: 'They fall off the warm shore, and cool. Hook one, and land it before it has turned to stone!',
    weak: 'Your rod could not lift even a sigh.',
    gone: 'The last of the glow has gone out off the warm shore. He has turned his head.',
    landed: 'The last of the glow has gone out off the warm shore. He has turned his head.',
    book: [
      'He has been meaning to let that one out for a thousand years.',
      'They are warm for as long as it takes to say what is the matter.',
      'Come too late, and it is stone, and yours all the same. It looks well in a hall.',
    ],
  },
  pays: { helped: { coins: 0, xp: 0 }, gone: { coins: 0, xp: 0 } },
};

/** A round out on the open sea, so many metres from the middle of it. */
const round = (x: number, z: number, out: number): Corner[] =>
  Array.from({ length: 8 }, (_, i): Corner => {
    const angle = (i / 8) * Math.PI * 2;
    const tenth = (metres: number): number => Math.round(metres * 10) / 10;
    return [tenth(x + Math.sin(angle) * out), tenth(z + Math.cos(angle) * out)];
  });

export const QUARREL: Hunt = {
  id: 'the-quarrel',
  name: 'The Quarrel',
  area: 'open-sea',
  level: 45,
  fish: 'have-it-your-way',
  begins: { by: 'meter', catches: 70, eachMore: 40, rest: 45 },
  way: { corners: round(600, 300, 14), closed: true, speed: 0.25 },
  stays: 600,
  form: 'together',
  thing: {
    kind: 'quarrel',
    heads: [
      [-5, 1.6],
      [5, 1.6],
    ],
    names: ['the brown one', 'the grey one'],
    apart: 0.2,
    alone: 0.34,
    feeds: 3.5,
    gives: 0.14,
    hush: 8,
    deaf: 14,
    near: 24,
  },
  body: [
    [-5, 1.6, 1.4],
    [5, 1.6, 1.4],
    [-2.6, 0, 1.6],
    [2.6, 0, 1.6],
    [0, -0.6, 2],
  ],
  reach: 1.2,
  words: {
    where: 'Open sea, far to the east',
    news: 'Two voices are being raised, far out on the sea to the east. Neither lets the other finish.',
    unknown: 'Two of somebody',
    near: 'Tire both alike: your line goes to the nearer one. Let one fall behind, and the other feeds it!',
    weak: 'Your rod would never hold either. Scold them, and they stop to listen: that is paid for.',
    work: 'Scold them',
    gone: 'They have gone down to have it out below, where nobody interrupts.',
    landed: 'They have noticed that the knot is gone. Neither knows where to look.',
    book: [
      'It is about a shoal. The shoal moved away a hundred years ago, because of the noise.',
      'Each says that the other one is the knot.',
      'Let one of them go hungry, and see who brings it something.',
    ],
  },
  pays: { helped: { coins: 1100, xp: 900 }, gone: { coins: 360, xp: 300 } },
};

export const BERGBACK: Hunt = {
  id: 'bergback',
  name: 'Bergback',
  area: 'frostspire-reach',
  level: 105,
  fish: 'what-a-relief',
  begins: { by: 'weather', weather: 'wind', rest: 45 },
  way: { corners: round(-340, -830, 16), closed: true, speed: 0.3 },
  stays: 600,
  form: 'together',
  thing: { kind: 'sides', every: 26, warns: 4, rolls: 2.5, eachMore: 4, near: 17 },
  body: [
    [0, 3.2, 2.2],
    [0, 0, 3.1],
    [0, -3.2, 2.4],
  ],
  reach: 1.2,
  words: {
    where: 'Sea west of Frostspire',
    news: 'One iceberg west of Frostspire Reach is going against the wind.',
    unknown: 'Ice on its way',
    near: 'It tires only while it is held from both sides. Alone, throw an anchor over its back!',
    weak: 'Your rod would never hold that. Throw the anchor over its back: that is paid for.',
    work: 'Throw anchor',
    gone: 'It has pushed on into the wind, ice and all.',
    landed: 'The ice slid off its back. Under it was something small and pink, and very glad.',
    book: [
      'It lay down for a moment, one winter, and it snowed.',
      'It has carried that for so long that it says "we".',
      'Hold it from one side only, and it goes round you, politely.',
    ],
  },
  pays: { helped: { coins: 2200, xp: 1300 }, gone: { coins: 730, xp: 430 } },
};

export const LOUD_HUNTS: readonly Hunt[] = [ASH_FLIGHT, QUARREL, BERGBACK];
