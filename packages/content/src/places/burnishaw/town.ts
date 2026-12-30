import type { Row } from '../../maps/rows.ts';
import { LEVEL, placed, SPOTS } from './at.ts';
import { COURTESY, SHAPE } from './shape.ts';

/**
 * What stands in Burnishaw: engine houses and shops of red brick, the Glass Engine and the clock
 * tower on the terrace, and the crane on its quay. The tall ones stand to the north and the west
 * of whatever is to be seen, since the camera looks from the south-east at first.
 */
const { quay: Y, up: UP } = LEVEL;
const { crane, clock, fountain, engine } = SPOTS;
const [berthX = 0, berthZ = 0] = SHAPE.crane.berth;
const [cradleX = 0, cradleZ = 0] = SHAPE.crane.cradle;

/** The shop of the harbour, in an arcade of Brass Row, and where whoever buys stands. */
export const SHOP = { x: 48.6, z: 8, door: { x: 55, z: 8 } } as const;

type Spot = readonly [x: number, z: number, turn: number, variant: number];
const all = (model: string, y: number, spots: readonly Spot[]): Row[] =>
  spots.map(([x, z, turn, variant]): Row => [model, x, y, z, turn, variant]);
const lampsAt = (y: number, spots: readonly (readonly [number, number, number])[]): Row[] =>
  spots.map(([x, z, variant]): Row => ['burn-lamp', x, y, z, 0, variant]);

/** Its houses. Their windows are lit, but throw no light of their own. */
const HOUSES: readonly Row[] = [
  ...all('burn-boiler', Y, [
    [57, -60.6, 0, 1],
    [-39.4, -15.2, 0, 0],
    [-60, -8.4, 0, 1],
  ]),
  ...all('burn-works', Y, [
    // Along the Long Quay, with their fronts to the water.
    [-51, 14.4, 90, 1],
    [-51, 44.6, 90, 0],
    // Brass Row, on its street.
    [48.6, 21.95, 90, 2],
    [48.6, 43, 90, 0],
    // The yard under the terrace.
    [53.5, -69, 0, 1],
  ]),
  ...all('burn-works', UP, [
    [-31.4, -89.3, 0, 2],
    [-20.15, -89, 0, 0],
  ]),
  ...all('burn-house', Y, [
    [-52, 30.2, 90, 1],
    [-51.6, 54.6, 90, 4],
  ]),
  ...all('burn-house', UP, [
    // The court, on its west and its north.
    [-76.2, -52.5, 90, 0],
    [-76.2, -46.2, 90, 3],
    [-76.2, -39.7, 90, 2],
    [-76.2, -33.4, 90, 1],
    [-76.2, -26.8, 90, 4],
    [-53.25, -90.2, 0, 2],
    [-46.95, -90.2, 0, 1],
    [-40.85, -90.2, 0, 0],
  ]),
  ...all('burn-arcade', Y, [
    [48.6, -9.4, 90, 0],
    [SHOP.x, SHOP.z, 90, 1],
  ]),
];

/** Whatever has a light in it. */
export const TOWN_LAMPS: readonly Row[] = [
  ['burn-crane-foot', crane.x, Y, crane.z],
  ['burn-clock', clock.x, UP, clock.z],
  ['burn-engine', engine.x, UP, engine.z],
  // The two towers of the Courtesy, on the side that hides nothing.
  ['burn-gatehouse', COURTESY.x - 11.4, Y, COURTESY.z - 5.4],
  ['burn-gatehouse', COURTESY.x + 11.4, Y, COURTESY.z - 5.4],
  ...all('burn-kiosk', Y, [
    [-17, 61.3, 0, 0],
    [30, 55, 0, 1],
    [-8, -51.4, 0, 1],
  ]),
  ...all('burn-kiosk', UP, [[-46.6, -52.6, 0, 0]]),
  // Lamps along the water, where each is seen twice.
  ...lampsAt(Y, [
    [-29.4, 5, 0],
    [-29.4, 15, 0],
    [-29.4, 25, 0],
    [-29.4, 35, 0],
    [-29.4, 45, 0],
    [-18, 51.6, 0],
    [-11.4, 63.6, 1],
    [-24, 64.4, 0],
    [-46, 64.4, 0],
    [-25.6, -21.4, 1],
    [-9, -21.4, 0],
    [12.4, -21.4, 0],
    [27, -21.4, 0],
    [37.4, -12, 0],
    [37.4, -2, 0],
    [37.4, 8, 0],
    [37.4, 18, 0],
    [37.4, 25.4, 0],
    [37.4, 39, 0],
    [37.4, 48, 0],
    [22, 51.6, 0],
    [22, 64.4, 0],
    [34, 64.4, 0],
    [46, 64.4, 0],
    [58.4, 52, 0],
    [58.4, 38, 0],
    [58.4, 26, 1],
    [58.4, 3, 1],
    [58.4, -14, 0],
    [58.4, -44, 0],
    [40, -52.6, 1],
    [-18, -52.6, 1],
    [-34, -38, 1],
    [-78.4, 6.4, 0],
    [-58, 6.4, 0],
    [-62, -10.4, 1],
  ]),
  ...lampsAt(UP, [
    [-47, -20, 0],
    [-47, -32, 0],
    [-47, -44, 0],
    [-66, -14, 0],
    [-78, -14, 0],
    [-70.4, -51.4, 1],
    [-53.6, -33, 1],
    [-30, -66.6, 0],
    [-16, -66.6, 0],
    [-4, -66.6, 0],
    [28, -66.6, 0],
    [40, -66.6, 0],
  ]),
  ['burn-bandstand', -36, UP, -72.4],
  // The three old places stand under the lamps of the harbour now.
  ...placed('half', [
    ['burn-lamp', 5, Y, 11.4, 0, 1],
    ['burn-lamp', -5, Y, -12.4, 0, 1],
    ['burn-lamp', 17.4, Y, -6, 0, 0],
  ]),
  ...placed('line', [
    ['burn-lamp', -11.2, Y, 15, 0, 0],
    ['burn-lamp', 3.4, Y, 19.6, 0, 1],
  ]),
  ...placed('pint', [
    ['burn-lamp', -9.4, Y, 8.2, 0, 0],
    ['burn-lamp', 8.6, Y, 9.4, 0, 0],
    ['burn-lamp', 9.4, Y, -9, 0, 0],
    ['burn-lamp', -9.8, Y, -8.8, 0, 1],
  ]),
  // Lines of small lamps from mast to mast, over the quays and the court.
  ...(
    [
      [-38, Y, 15, 0],
      [-38, Y, 43, 0],
      [-34, Y, 58, 90],
      [44, Y, 58, 90],
      [-62, UP, -30.6, 0],
      [-62, UP, -53.4, 0],
    ] as const
  ).map(([x, y, z, turn]): Row => ['burn-lights', x, y + 4.6, z, turn]),
];

/** Where the great lamps hang that the lever wakes, each line 16 m from mast to mast. The first two are by the lever itself. */
export const LAMP_LINES: readonly (readonly [x: number, y: number, z: number, turn: 0 | 90])[] = [
  [-28, Y, -12, 90],
  [-28, Y, 4, 90],
  [-28, Y, 20, 90],
  [-28, Y, 36, 90],
  [37.6, Y, 4, 90],
  [37.6, Y, 20, 90],
  [37.6, Y, 36, 90],
  [-14, Y, -22, 0],
  [18, Y, -22, 0],
  [-24, UP, -60.4, 0],
  [12, UP, -60.4, 0],
  [34.6, UP, -60.4, 0],
];
/** The masts at both ends of those lines, one where two of them meet. */
const LAMP_MASTS = LAMP_LINES.flatMap(([x, y, z, turn]) =>
  [-8, 8].map((end) => (turn === 90 ? ([x, y, z + end] as const) : ([x + end, y, z] as const))),
).filter(([x, , z], i, all) => all.findIndex((one) => one[0] === x && one[2] === z) === i);

const mast = (x: number, y: number, z: number): Row => ['burn-mast', x, y, z];
export const TOWN_THINGS: readonly Row[] = [
  ...HOUSES,
  ...(
    [
      [-46, Y, 15],
      [-30, Y, 15],
      [-46, Y, 43],
      [-30, Y, 43],
      [-34, Y, 50],
      [-34, Y, 65],
      [44, Y, 51],
      [44, Y, 65],
      [-70, UP, -30.6],
      [-54, UP, -30.6],
      [-70, UP, -53.4],
      [-54, UP, -53.4],
    ] as const
  ).map(([x, y, z]) => mast(x, y, z)),
  ...LAMP_MASTS.map(([x, y, z]) => mast(x, y, z)),
  // What wakes the lamps, the fountains and the warm outflow (`../../burnishaw.ts`).
  ['burn-engine-works', -31.4, Y, -5, 0, 0],
  ['burn-engine-works', -48.6, UP, -30.6, 0, 1],
  ['burn-engine-works', 55.4, Y, 57, 0, 2],
  ['burn-cradle', cradleX, Y, cradleZ, 0],
  ['burn-fountain', fountain.x, UP, fountain.z],
  ['burn-dome', -72, UP, -84.4, 0],
  ['burn-shoppe', 55, Y, 13.6, 90],
  // Trees in copper tubs, in pairs by the doors and in rows along the walks.
  ...(
    [
      [-45, Y, 9.6, 0],
      [-45, Y, 19.4, 0],
      [-45, Y, 40.4, 1],
      [-45, Y, 48.8, 1],
      [-45, Y, 58.6, 0],
      [-45, Y, 62.4, 0],
      [15, Y, 63.6, 1],
      [28, Y, 63.6, 0],
      [40, Y, 63.6, 1],
      [52, Y, 62.6, 0],
      [37.8, Y, -7, 0],
      [37.8, Y, 3, 1],
      [37.8, Y, 14.6, 0],
      [37.8, Y, 22.6, 1],
      [37.8, Y, 41.6, 0],
      [54, Y, 18.4, 1],
      [54, Y, 28.4, 0],
      [-70, Y, 6.2, 1],
      [-50, Y, 6.2, 1],
      [-40, UP, -58.4, 0],
      [-33, UP, -58.4, 1],
      [-12, UP, -58.4, 0],
      [-2, UP, -58.4, 1],
      [24, UP, -58.4, 0],
      [33, UP, -58.4, 1],
      [4.6, UP, -66.4, 1],
      [19.4, UP, -66.4, 1],
      [-64.4, UP, -62.4, 0],
      [-75, UP, -20.4, 0],
      [-46, UP, -26, 1],
    ] as [number, number, number, number][]
  ).map(([x, y, z, variant]): Row => ['burn-tree', x, y, z, 0, variant]),
  // Beds round the fountain, along the terrace and on the quays.
  ...(
    [
      [-62, UP, -33.4, 0, 0],
      [-62, UP, -50.6, 0, 0],
      [-71.7, UP, -42, 90, 1],
      [-53.4, UP, -42, 90, 1],
      [-7, UP, -58.4, 0, 0],
      [28.6, UP, -58.4, 0, 1],
      [-36.4, UP, -58.4, 0, 1],
      [-23, Y, 60.4, 0, 1],
      [34, Y, 60.6, 0, 0],
      [22, Y, 60.6, 0, 1],
      [-30.2, Y, 0.6, 90, 0],
      [-54, Y, -4, 0, 0],
    ] as [number, number, number, number, number][]
  ).map(([x, y, z, turn, variant]): Row => ['burn-bed', x, y, z, turn, variant]),
  ...(
    [
      [-30, Y, 10, 90],
      [-30, Y, 30, 90],
      [37.8, Y, -17, -90],
      [37.8, Y, 33, -90],
      [18, Y, 63.8, 0],
      [-56.4, UP, -36.4, 45],
      [-67.6, UP, -36.4, -45],
      [-48, UP, -38, 90],
      [36.6, UP, -59, 0],
    ] as const
  ).map(([x, y, z, turn]): Row => ['burn-bench', x, y, z, turn]),
  ...(
    [
      [40, Y, -31, 0, 0],
      [42, Y, -43, 90, 1],
      [-38, Y, -43, 0, 0],
      [-12, Y, -40, 0, 1],
      [56, Y, -24.6, 90, 1],
      [16.5, Y, -38, 90, 1],
      [48, Y, 54, 0, 0],
      [57.4, Y, -51, 90, 1],
      // Between the works of the yard and its edge, where nobody has to go.
      [59.3, Y, -66.4, 90, 0],
    ] as const
  ).map(([x, y, z, turn, variant]): Row => ['burn-crates', x, y, z, turn, variant]),
  // Squares of grass round the bandstand, below the fountain and by the foot of the terrace.
  ...(
    [
      [-46.4, UP, -77, 0],
      [-46.4, UP, -67.6, 1],
      [-25.6, UP, -77, 1],
      [-25.6, UP, -67.6, 0],
      [-68, UP, -21, 1],
      [-56, UP, -21, 0],
      [-38.4, Y, -25, 1],
    ] as const
  ).map(([x, y, z, variant]): Row => ['burn-lawn', x, y, z, 0, variant]),
  // The coffee house under the arches of Patience Quay, and the one before the houses of the court.
  ...(
    [
      [-32.6, Y, -44.4, 0],
      [-21, Y, -44.4, 1],
      [-17.4, Y, -42.4, 2],
      [-14, Y, -44.4, 0],
      [-68.4, UP, -57.4, 1],
      [-66, UP, -26.6, 2],
      [43.4, Y, 60.8, 1],
    ] as const
  ).map(([x, y, z, variant]): Row => ['burn-table', x, y, z, 0, variant]),
  ['burn-stall', 7.4, Y, -44.6, 0, 0],
  ['burn-stall', 20.4, Y, -44.6, 0, 1],
  ['burn-stall', 26, Y, -44.6, 0, 2],
  ['burn-screw', -22, Y, -33, 0],
  ['burn-winch', -19.6, Y, -24, 0],
  ['burn-winch', 24.4, Y, -24, 180],
  ...placed('pint', [
    ['burn-tree', -5.4, Y, 10.8, 0, 0],
    ['burn-bed', -11.6, Y, -1.6, 90, 1],
  ]),
  ...placed('line', [['burn-tree', 11.2, Y, 14.6, 0, 1]]),
  ['landing-bell', -26.4, Y, 63.6, -20],
  ['gull', -33.6, Y, 64.8, 60],
  ['gull', 25, Y, 58, 160],
];

export const TOWN_AFLOAT: readonly Row[] = [
  // Booms round where the crane takes its ship, so that no boat lies under her.
  ['burn-berth', berthX, 0, berthZ, 90],
  ...all('burn-boat', 0, [
    [-26.2, 11, 0, 0],
    [-26.2, 28, 180, 1],
    [-26.2, 41, 2, 0],
    [34.4, 0, 0, 1],
    [34.4, 24, 180, 0],
    [16, 48.4, 90, 1],
  ]),
  ['burn-buoy', -9, 0, 84],
  ['burn-buoy', 17, 0, 84],
];

export const TOWN_BLOCKING: Readonly<Record<string, number>> = {
  'burn-engine-works': 0.9,
  'burn-crane-foot': 0.96,
  'burn-clock': 1,
  'burn-engine': 1,
  'burn-gatehouse': 1,
  'burn-works': 0.98,
  'burn-house': 0.98,
  'burn-arcade': 1,
  'burn-dome': 0.94,
  'burn-kiosk': 0.92,
  'burn-boiler': 0.94,
  'burn-lamp': 0.8,
  'burn-mast': 0.8,
  'burn-tree': 0.86,
  'burn-bed': 0.94,
  'burn-bench': 0.9,
  'burn-crates': 0.94,
  'burn-fountain': 0.96,
  'burn-cradle': 0.9,
  'burn-shoppe': 0.94,
  'burn-bandstand': 0.96,
  'burn-lawn': 0.96,
  'burn-table': 0.9,
  'burn-stall': 0.94,
  'burn-screw': 0.94,
  'burn-winch': 0.92,
  'burn-shaft': 1,
  'burn-leg': 1,
};
