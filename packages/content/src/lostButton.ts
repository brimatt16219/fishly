import { placeNamed } from './districts.ts';
import { SEA } from './sea.ts';

/**
 * A find on land that helps everybody (task 5.102): somewhere on the four oldest islands
 * lies a button off a giant's coat, one in the whole sea. Whoever picks it up has every
 * fish in the sea bite a little sooner, for everybody, for five minutes. It gives no luck,
 * so it has nothing to do with the cap on that, and like all that brings a bite sooner it
 * never adds up with anything else. The room decides (`apps/server/src/room/LostButton.ts`).
 */
export interface ButtonSpot {
  id: string;
  /** The place in the sea it is on, by id. */
  place: string;
  x: number;
  z: number;
}

export interface LostButtonRules {
  spots: readonly ButtonSpot[];
  reach: number;
  /** What the wait for a bite is multiplied by, and for how many seconds. */
  wait: number;
  lasts: number;
  /** Seconds from when one is found until the next has come off. */
  every: number;
  /** For whoever finds it. */
  prize: { coins: number; xp: number };
  words: { fell: string; over: string };
}

const on = (place: string, spots: readonly (readonly [number, number])[]): ButtonSpot[] => {
  const { x, z } = placeNamed(SEA, place) ?? { x: 0, z: 0 };
  return spots.map(([dx, dz], i) => ({ id: `${place}-${i}`, place, x: x + dx, z: z + dz }));
};

export const LOST_BUTTON: LostButtonRules = {
  spots: [
    ...on('lanternquay', [
      [-6.7, -37.2],
      [-32, -31],
      [16.7, -39.2],
      [39.4, -31.4],
      [-47.4, -18.6],
    ]),
    ...on('coral-steps', [
      [-27.3, -27.3],
      [-20.3, 9.9],
      [38, -7.9],
      [28.5, 17.8],
    ]),
    ...on('mistmere-fen', [
      [44, -1.1],
      [-23, 33.9],
      [18.4, -11.6],
      [-38.8, 12.7],
    ]),
    ...on('emberjaw-caldera', [
      [-7.6, 40.4],
      [39.7, 9.2],
      [-22.6, 4],
    ]),
  ],
  reach: 1.8,
  wait: 0.9,
  lasts: 300,
  every: 1200,
  prize: { coins: 120, xp: 160 },
  words: {
    fell: 'Something round has come off somebody very large, and rolled. It lies on {place}.',
    over: 'The button has gone quiet. Fish bite as they did.',
  },
};
