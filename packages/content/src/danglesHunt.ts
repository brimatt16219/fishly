import type { Hunt } from './huntTypes.ts';
import { above, levelOf, seen } from './places/dangles/at.ts';
import type { Corner } from './types.ts';

const cloud = (right: number, away: number): Corner => {
  const { x, z } = above(seen('loose', right, away));
  return [x, z];
};

/**
 * The Small Tug (task 5.68.4): something no longer than a hand that pulls like a harbour. It
 * plays with four lines which the clouds let down round the jetty of the Loose End.
 */
export const SMALL_TUG: Hunt = {
  id: 'small-tug',
  name: 'The Small Tug',
  area: 'the-dangles',
  level: 210,
  fish: 'smidgen',
  begins: { by: 'clock', far: true },
  way: {
    corners: [cloud(-4.6, -9.4), cloud(4.6, -9.4), cloud(4, -14.6), cloud(-4, -14.6)],
    stops: true,
    speed: 2,
  },
  lies: levelOf('loose') - 1.2,
  stays: 600,
  form: 'together',
  thing: {
    kind: 'nibbles',
    twitches: [2, 4],
    gap: [1.7, 3.4],
    twitch: 0.5,
    bite: 1.4,
    holds: 17,
    eachMore: 3,
    most: 29,
    moves: 3,
    near: 8,
  },
  body: [[0, 0, 0.9]],
  reach: 1.4,
  within: 8,
  faced: true,
  words: {
    where: 'Loose End, the Dangles',
    news: 'At the Loose End, in the Dangles, all the lines of the clouds are twitching at once.',
    unknown: 'Something small, pulling',
    near: 'It plays with a line. Leave the twitches be. When the line goes DOWN, pull, and then throw yours!',
    weak: 'Your rod would never hold that. Pull at the bite with the others: that is counted, and paid.',
    work: 'Pull',
    gone: 'The lines hang still. Something very small has gone home, not at all tired.',
    landed:
      'It is up. Everybody looks into the net, and then at each other, and then into the net.',
    book: [
      'It is as long as a hand, and nobody has yet carried one alone.',
      'It does not want the bait. It wants to know who is at the other end.',
      'Those above have been after it for years. They lost it on the biggest hook they have.',
    ],
  },
  pays: { helped: { coins: 4100, xp: 2200 }, gone: { coins: 1370, xp: 730 } },
};
