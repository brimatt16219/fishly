import type { Row } from '../../maps/rows.ts';
import { LEVEL, SPOTS } from './at.ts';

/**
 * What stands in Rosewater: its houses along the quays, the palaces in the canals, the tower and
 * the hall, and the gardens. The tall ones stand to the north and the west of whatever is to be
 * seen, since the camera looks from the south-east at first, and along the water nothing stands
 * that would be in the way of the view.
 */
const { quay: Y, square: LOW } = LEVEL;
const { tower, fountain } = SPOTS;

/** The shop of the city, in the arcade, and where whoever buys stands. */
export const SHOP = { x: 29, z: -1.6, door: { x: 29, z: 3.4 } } as const;

/** Where a rose lies that nobody has thrown: by the landing, on the terrace, in the west garden and by the hall. */
export const ROSES = [
  { x: -6.4, z: 67, y: Y },
  { x: 10.6, z: 41, y: Y },
  { x: -57, z: -86, y: Y },
  { x: 14, z: -46, y: Y },
] as const;

type Spot = readonly [x: number, z: number, turn: number, variant: number];
const all = (model: string, y: number, spots: readonly Spot[]): Row[] =>
  spots.map(([x, z, turn, variant]): Row => [model, x, y, z, turn, variant]);

/** Whatever has a light in it. */
export const TOWN_LAMPS: readonly Row[] = [
  // The tower and the hall, over the Mirror Square.
  ['rose-tower-foot', tower.x, Y, tower.z],
  ['rose-tower-top', tower.x, Y, tower.z],
  ['rose-hall', fountain.x + 0.4, Y, -51.2],
  // Palaces, with their fronts two metres out in the canals.
  ...all('rose-palace', 0, [
    [-38, -1, 0, 1],
    [-21.4, -1, 0, 0],
    [-16.4, -68.4, 0, 2],
    [-52, -68.4, 0, 0],
    [25.6, 44, 0, 1],
  ]),
  ...all('rose-house', Y, [
    // Between the Lily Canal and the Grand Canal.
    [-17.2, 13.4, 90, 0],
    [-17.2, 21.2, 90, 1],
    [-17.2, 44.4, 90, 5],
    // Along the Lily Canal.
    [-38.7, 13.4, 90, 4],
    [-38.7, 21.2, 90, 3],
    [-38.7, 28.6, 90, 0],
    [-38.7, 44.6, 90, 1],
    [-36.9, 65.4, 90, 5],
    [-36.9, 73, 90, 3],
    // The Mirror Square, on its west.
    [-40.8, -33, 90, 4],
    [-40.8, -25.2, 90, 1],
    [-40.8, -17.4, 90, 5],
    [-40.8, -10, 90, 3],
    // Across the Grand Canal.
    [40, -2.4, 0, 1],
    [12.3, 56, 0, 3],
    [22.7, 56, 0, 4],
    [30.5, 56, 0, 0],
    // The garden islets.
    [-54, -80.2, 0, 2],
    [12.8, -80, 0, 2],
  ]),
  ['rose-arcade', SHOP.x, Y, SHOP.z, 0, 0],
  ...all('rose-belfry', Y, [
    [41.6, 38.6, 0, 1],
    [-37.6, 60, 0, 0],
    [-28.6, -76, 0, 1],
  ]),
  ['rose-gazebo', 9.5, Y, -91.6, 0, 0],
  ['rose-gazebo', -70, 0, -80, 0, 1],
  // Lamps along the water, at the edge, where each is seen twice.
  ...(
    [
      [-6.2, 14, 0],
      [-6.2, 26, 0],
      [-6.2, 47, 0],
      [-6.2, 60, 0],
      [-6.2, 78, 0],
      [-18.6, 86, 0],
      [-19.6, 73.4, 1],
      [-28, 60, 1],
      [-28, 82, 1],
      [-28, 17, 1],
      [-28, 24.6, 1],
      [-28, 46.6, 1],
      [-19.6, 26.2, 1],
      [-19.6, 31.4, 1],
      [-30.2, -9.6, 0],
      [3.6, -12.6, 0],
      [4.4, -26, 0],
      [4.4, -44, 0],
      [-30.2, -24, 0],
      [14, -33, 0],
      [14, -50, 0],
      [10.4, 18, 0],
      [21.8, 0.4, 0],
      [42.6, 8, 0],
      [42.6, 19, 1],
      [10.4, 44, 0],
      [30, 29.4, 1],
      [20, 29.4, 1],
      [10.2, 61.2, 0],
      [10.4, 74, 0],
      [38, 70, 0],
      [32, -35.7, 1],
      [58, 35, 1],
      [-41.2, -80, 1],
      [-7.4, -72, 1],
      [3.4, -72, 1],
      [-24, -67.6, 1],
    ] as const
  ).map(([x, z, variant]): Row => ['rose-lamp', x, Y, z, 0, variant]),
  // Lines of paper lamps over the quiet canals.
  ['rose-lanterns', -23.75, 6.4, 18, 0, 0],
  ['rose-lanterns', -23.75, 6.2, 42.6, 0, 0],
  ['rose-lanterns', -23.75, 6.4, 62, 0, 0],
  ['rose-lanterns', -2, 5.4, -70, 0, 0],
];

const tub = (x: number, z: number, variant: number): Row => ['rose-tub', x, Y, z, 0, variant];
export const TOWN_THINGS: readonly Row[] = [
  // The middle of the tower has windows and no lamp of its own.
  ['rose-tower-middle', tower.x, Y, tower.z],
  ['rose-fountain', fountain.x, LOW, fountain.z],
  ['rose-cafe', -24, LOW, -18, 20, 0],
  ['rose-cafe', -24.6, LOW, -23.4, -15, 1],
  ['rose-cafe', -2, LOW, -36, 30, 0],
  ['rose-cafe', 34.6, Y, 7.4, 0, 0],
  ['rose-cafe', 39.2, Y, 8.2, 20, 1],
  ['rose-well', -32.4, Y, 38.6],
  ['rose-well', 24, Y, 67],
  ['rose-stall', 20, Y, 8, 0, 0],
  ['rose-stall', 27, Y, 17.4, -90, 1],
  ['rose-stall', 33.4, Y, 15.8, 90, 2],
  // Pots by the doors, in pairs, and orange trees along the walks.
  ...(
    [
      [-13.4, 17.4, 0],
      [-13.6, 25.2, 1],
      [-13.4, 48.6, 0],
      [-35.2, 17.2, 1],
      [-35.2, 24.6, 0],
      [-35.2, 48.6, 1],
      [-33.4, 69.5, 0],
      [-37.4, -6.2, 0],
      [-12.6, -3.4, 2],
      [-12.6, 0, 0],
      [-27.6, -3.6, 2],
      [-23, -43.8, 2],
      [-2, -43.8, 2],
      [4.6, -15.4, 2],
      [12.6, -26, 2],
      [7.4, -50, 2],
      [12.6, -44, 2],
      [21.4, 4.2, 2],
      [36.6, 3.4, 2],
      [41.4, 13.6, 2],
      [14.6, 60.7, 0],
      [26.6, 60.5, 1],
      [34.6, 60.5, 0],
      [18, 78, 2],
      [32, 78, 2],
      [-7, 70, 2],
      [-7.6, 83.4, 2],
      [-15.2, 57.4, 2],
    ] as const
  ).map(([x, z, variant]) => tub(x, z, variant)),
  // The market place, round its rose: beds, and trees in pots.
  ['rose-hedge', 17, Y, 12.6, 0, 1],
  ['rose-hedge', 31.4, Y, 11.4, 0, 1],
  ['rose-hedge', 40, Y, 17.6, 90, 0],
  ['rose-hedge', 33.3, Y, 20.2, 0, 0],
  ['rose-cypress', 17.8, Y, 20.2, 0, 1],
  ['rose-cypress', 13, Y, 19.4, 0, 1],
  // Before the hall, and along the east of the square.
  ['rose-hedge', 8.6, Y, -42.8, 0, 1],
  ['rose-hedge', 8.4, Y, -30, 0, 1],
  ['rose-cypress', 12.6, Y, -53.6, 0, 0],
  ['rose-cypress', 6.6, Y, -21, 0, 1],
  // On the Orange Quay.
  ['rose-hedge', 16.6, Y, 72, 0, 1],
  ['rose-hedge', 32, Y, 71, 0, 1],
  ['bench', -8, Y, 64.6, 90],
  ['bench', 6.4, Y, -30, -90],
  ['bench', 16, Y, 18.8, 0],
  ['bench', 11, Y, 69.6, -90],
  // The garden by the landing, that on the terrace, and those of the islets.
  ['rose-pergola', -18.2, Y, 62.8, 90],
  ['rose-hedge', -13.9, Y, 63.6, 0, 1],
  ['rose-pergola', 30.4, Y, 33.6, 0],
  ['rose-hedge', 10.9, Y, 30.2, 0, 1],
  ['rose-hedge', 41.2, Y, 43, 0, 1],
  ['rose-cypress', 32.8, Y, 44.6, 0, 1],
  ['rose-cypress', 12.6, Y, 44.6, 0, 0],
  ['rose-cypress', 33.4, Y, 40.6, 0, 0],
  ['rose-pergola', -19, Y, -89, 0],
  ['rose-hedge', -25.6, Y, -92, 0, 1],
  ['rose-hedge', -13, Y, -93.6, 0, 1],
  ['rose-hedge', -51, Y, -88.4, 0, 1],
  ...(
    [
      [-28, -97.6, 0],
      [-23.4, -98.8, 1],
      [-18, -98.8, 0],
      [-12.6, -98.8, 1],
      [-10.2, -96.6, 0],
      [-56, -90.8, 0],
      [-51.6, -92, 1],
      [-46, -91.8, 0],
      [5.8, -94.6, 0],
      [13.2, -94.6, 1],
      [-60, -70, 1],
      [-43, -70, 0],
      [36.6, 63.6, 0],
      [13, 79.4, 1],
    ] as const
  ).map(([x, z, variant]): Row => ['rose-cypress', x, Y, z, 0, variant]),
  ['rose-hedge', -43.4, Y, -74.4, 0, 0],
  ['rose-hedge', -10.4, Y, -86, 90, 0],
  // A waltz to the right: four lights on the shallow water round the fountain (its tale).
  ...(
    [
      [7.4, 0],
      [0, 7.4],
      [-7.4, 0],
      [0, -7.4],
    ] as const
  ).map(([x, z]): Row => ['rose-float', fountain.x + x, 0.06, fountain.z + z, 0]),
  // And four roses that nobody has thrown.
  ...ROSES.map(({ x, z }): Row => ['rose-cut', x + 0.5, Y, z - 0.5, Math.round(x * 37) % 360]),
  ['landing-bell', -9.4, Y, 85.4, -20],
  ['gull', -7, Y, 82, 60],
  ['gull', 20, Y, 80, 160],
];

/** The boats before the doors, and the poles they are tied to. A big boat has to get by. */
const pole = (x: number, z: number, variant: number): Row => ['rose-pole', x, 0, z, 0, variant];
export const TOWN_AFLOAT: readonly Row[] = [
  ...all('rose-boat', 0, [
    [-3.6, 14.4, 2, 0],
    [-3.6, 52.8, 0, 1],
    [-3.6, 61.4, -2, 2],
    [7.5, 13.4, 0, 2],
    [7.6, 52, 0, 0],
    [7.6, 70, 2, 1],
    [-21.9, 34.4, 0, 3],
    [-21.9, 52.6, 0, 0],
    [-25.6, 65, 0, 2],
    [-14.4, 7.2, 90, 0],
    [-26, -64.8, 90, 1],
    [25.2, 51.2, 90, 0],
    [31, 26.9, 90, 2],
    [46, 18, 0, 0],
    [17, -30.6, 0, 1],
    [-38.8, -74, 0, 0],
    [-4.6, -88, 0, 2],
    [-45.4, 8, 0, 3],
    [-45.6, -30, 0, 0],
  ]),
  pole(-3.7, 10, 0),
  pole(-3.7, 57, 1),
  pole(-3.7, 66, 0),
  pole(-3.7, 73.6, 1),
  pole(7.4, 56.6, 0),
  pole(7.4, 74.6, 1),
  pole(16.9, -24, 2),
  pole(16.9, -36, 2),
  pole(-20.4, 7.4, 2),
  pole(-31.6, -64.6, 2),
  pole(20.9, 50.4, 2),
  ['rose-lilies', -25.6, 0, 13, 0, 0],
  ['rose-lilies', -22, 0, 45.6, 0, 1],
  ['rose-lilies', -25.4, 0, 57, 0, 1],
  ['rose-lilies', 0, 0, -84, 0, 0],
  ['rose-lilies', -34, 0, -90, 0, 1],
  ['rose-lilies', 31.6, 0, 50, 0, 1],
  ['rose-lilies', 15, 0, 26, 0, 1],
  ['buoy', -9, 0, 104],
  ['buoy', 13, 0, 104],
  ['buoy', 108, 0, -28],
  ['buoy', 108, 0, -11],
];

export const TOWN_BLOCKING: Readonly<Record<string, number>> = {
  'rose-house': 0.96,
  'rose-palace': 1,
  'rose-hall': 1,
  'rose-belfry': 1,
  'rose-gazebo': 0.96,
  'rose-arcade': 1,
  'rose-tower-foot': 1,
  'rose-lamp': 0.8,
  'rose-tub': 0.9,
  'rose-fountain': 0.96,
  'rose-cafe': 0.9,
  'rose-stall': 0.96,
  'rose-well': 0.95,
  'rose-hedge': 0.94,
  'rose-cypress': 0.9,
  'rose-pergola': 0.96,
};
