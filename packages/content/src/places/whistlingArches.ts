import { ROCK } from '../maps/rows.ts';
import type { Corner } from '../types.ts';
import { OLD_AT } from './highlorn/at.ts';
import type { PlaceData } from './types.ts';
import shapes from './whistling-arches.json' with { type: 'json' };

/** The height of the stone at the foot of the arches' own things. */
const rock = shapes.land.rock as unknown as readonly Corner[];
const middle = ({ left, right }: { left: number; right: number }): number => (left + right) / 2;
const { row, piers } = shapes;

/**
 * Three arches of banded stone in a row, worn by the wind until they play it,
 * and a spit of the same stone where people land. Boats go under all three:
 * the piers are in their way and the spans are not. What is done here, the
 * hum and the course, is in `arches.ts`.
 */
export const WHISTLING_ARCHES: PlaceData = {
  sea: {
    id: 'whistling-arches',
    name: 'The Whistling Arches',
    note: 'Three arches, tall enough for a mast. Fish lie under whichever hums.',
    ...OLD_AT.arches,
    radius: 30,
  },
  area: 'midway-isles',
  shore: [['isle-whistling-arches', 0, 0, 0]],
  cliffs: piers.slice(0, 3).map((pier, i) => {
    const next = piers[i + 1] ?? pier;
    return ['isle-arch-span', (pier.right + next.left) / 2, 0, row, 0, i] as const;
  }),
  lamps: [
    ['wind-shelter', -10.2, ROCK, 5.8, 24],
    ['lantern-post', -5.4, ROCK, -2.2],
  ],
  things: [
    ['arch-vane', -10.6, ROCK, 0.2],
    ['course-slate', -6.2, ROCK, 2.6, -12],
    ['landing-bell', -5.8, ROCK, 10.4, -15],
    ['rope-coil', -10.4, ROCK, 10.4],
    ['crate', -11.2, ROCK, 8.4, 20, 1],
    ['bucket', -7.2, ROCK, 12.2, 40],
    ['gull', -11.2, ROCK, 2.4, -60],
    ['gull', -6.6, ROCK, 13, 150],
  ],
  afloat: [
    // Through the second one goes the way down from the hanging bridge of Highlorn.
    ...[0, 1, 2, 3].map(
      (i) => ['whistling-pier', middle(piers[i] ?? { left: 0, right: 0 }), 0, row, 0, i] as const,
    ),
    ['rock', -25.6, -0.3, -4, 0, 3, 1.7],
    ['rock', 25.4, -0.3, -12, 60, 1, 1.9],
    ['buoy', 9, 0, 21],
  ],
  land: { rock },
  waters: shapes.waters as unknown as PlaceData['waters'],
  blocking: {
    'whistling-pier': 0.92,
    'arch-vane': 0.7,
    'course-slate': 1,
    'wind-shelter': 0.8,
  },
  dock: {
    x: -5.8,
    z: 11.4,
    reach: 2.4,
    name: 'Whistling Arches',
    sells: false,
    ferry: true,
    moorings: [
      { x: -2.9, z: 9, turn: 0, length: 6.3, beam: 2.4 },
      { x: -8, z: 17.6, turn: -90, length: 15, beam: 4.7 },
    ],
  },
};
