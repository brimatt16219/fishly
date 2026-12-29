import { placeNamed } from './districts.ts';
import { inRoom } from './insides/index.ts';
import { SEA } from './sea.ts';
import type { BellRules } from './types.ts';

const fen = placeNamed(SEA, 'mistmere-fen') ?? { x: 0, z: 0 };
const at = (x: number, z: number) => ({
  area: 'lanternquay' as const,
  x: fen.x + x,
  z: fen.z + z,
  reach: 2,
});
const CORD = { label: 'Pull the bell cord', quest: 'good-night-mistmere' };

/**
 * The spirit bell in the tower of Mistmere Fen, by the owner's choice two
 * minutes of the village as it was, and two of rest.
 */
export const BELL: BellRules = {
  place: 'mistmere-fen',
  rings: 120,
  rests: 120,
  area: 'mistmere-fen',
  wait: 0.6,
  answers: 'bourdon',
  ropes: [
    // On the ringing stage, and under the crossing's roof.
    { ...at(16.4, 11.9), label: 'Ring the bell' },
    { ...at(19.7, 27.6), label: 'Pull the bell cord' },
    // By the pier's first lamp, on Kiln Bank and at the outer walk's far bend.
    { ...at(36.4, 30.7), ...CORD },
    { ...at(18, -11.2), ...CORD },
    { ...at(1.2, 48.4), ...CORD },
    // In the kitchen under the kettle, and among the ropes that stand on end under the tower.
    {
      area: 'lanternquay',
      ...inRoom('drowned-kitchen', 0.4, -4.4),
      reach: 1.6,
      label: 'Pull the kettle chain',
    },
    {
      area: 'lanternquay',
      ...inRoom('second-bell', 4.9, -5.2),
      reach: 1.7,
      label: 'Pull the rope up',
    },
  ],
  // The bell-wright's yard, to Kiln Bank, and the supper loft, to the quay.
  stranded: [
    { ...at(11.2, -21.6), reach: 4.6, to: { x: fen.x + 19.2, z: fen.z - 12.7 } },
    { ...at(24.7, 3.6), reach: 2.4, to: { x: fen.x + 32.2, z: fen.z + 12.7 } },
  ],
};
