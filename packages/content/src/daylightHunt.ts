import type { Hunt } from './huntTypes.ts';
import { onDaylight } from './places/oldDaylight/at.ts';
import type { Corner } from './types.ts';

const at = (x: number, z: number): Corner => {
  const spot = onDaylight(x, z);
  return [spot.x, spot.z];
};

/**
 * The One Outside: it came too late for the lake of Old Daylight, and was too large for its
 * bay. After every third full ring it calls beyond the reef, and is led in to the others.
 */
export const ONE_OUTSIDE: Hunt = {
  id: 'one-outside',
  name: 'The One Outside',
  area: 'old-daylight',
  level: 150,
  fish: 'leeling',
  begins: { by: 'deed', deed: 'full-ring', times: 3 },
  // Along the points of the shore in the southeast, and in by the gap to where the oldest stands.
  way: { corners: [at(128, 92), at(110, 77), at(94, 63), at(78, 56)], speed: 0.4 },
  stays: 600,
  form: 'together',
  thing: {
    kind: 'leads',
    turns: [0.2, 0.4, 0.6, 0.8],
    eachMore: 5,
    minds: 4,
    swings: 0.012,
    boat: 28,
    near: 20,
  },
  body: [
    [0, 4.2, 1.5],
    [0, 0.6, 2.7],
    [0, -3.4, 1.8],
  ],
  reach: 1.4,
  words: {
    where: 'Southeast of Old Daylight',
    news: 'The ring was full three times. Off Old Daylight something calls, and twelve heads go up.',
    unknown: 'Somebody who came late',
    near: 'Nobody lands this one. Lead it in! It needs a line on the side it is to turn to.',
    weak: 'Your rod would never hold that. Send the boat with the lamp: that is paid for.',
    work: 'Send the boat',
    gone: 'It has turned round, out to where it always waits. It knows the way now, a little.',
    landed: 'It is in. It has put its head down in the warm water, beside the others.',
    book: [
      'It came too late for the lake, and was too large for the bay.',
      'It turns to where there is a light, or a line, or anybody.',
      'What swam in its lee all those years has come in with it.',
    ],
  },
  pays: { helped: { coins: 2900, xp: 1700 }, gone: { coins: 960, xp: 560 } },
};
