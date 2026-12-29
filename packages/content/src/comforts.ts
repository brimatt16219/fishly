import type { ComfortRules, ComfortSpot } from './comfortTypes.ts';
import { at } from './maps/quayPlaces.ts';

/**
 * Comforts (task 5.60 and the last of 5.101): a star that comes down, three
 * finds a day on shores one knows, a bucket that calls a shoal, one goal for
 * every sea, and the day's heaviest on a board. Public: a page shows all of it,
 * and the room decides it (`apps/server/src/room/Comforts.ts`).
 */

/** Beaches one can walk to from the landing, on places where nothing blows, burns or freezes. */
const SHORES: readonly (readonly [string, readonly (readonly [number, number])[]])[] = [
  [
    'lanternquay',
    [
      [-22, -43.8],
      [41, -35],
      [-51.4, -6],
      [46, 21],
      [9.5, -46.4],
      [-46.4, -27],
    ],
  ],
  [
    'pedlars-stack',
    [
      [-11.4, -6.9],
      [4.1, -10.4],
      [-8.9, 7.1],
      [12.1, -2.9],
      [-3.9, -9.9],
    ],
  ],
  [
    'brokenback-reef',
    [
      [-11.1, -8],
      [6.9, -10],
      [-13.1, 7],
      [15.4, 1.5],
      [-2.1, -9],
      [-5.1, 9.5],
    ],
  ],
  [
    'tidelight-knoll',
    [
      [-12.8, -9.7],
      [9.2, -11.7],
      [-13.3, 8.3],
      [17.7, 0.8],
      [-1.8, -13.2],
      [-17.3, -0.7],
    ],
  ],
  [
    'gullwing-bar',
    [
      [-29, 6.2],
      [28.5, 8.7],
      [16, -3.8],
      [-15.5, -4.3],
      [-17, 7.2],
      [-4.5, -7.3],
    ],
  ],
  [
    'coral-steps',
    [
      [35.2, -27.2],
      [-25.3, -30.7],
      [31.2, 25.3],
      [-43.8, -0.7],
      [1.7, 12.8],
      [5.2, -37.2],
    ],
  ],
  [
    'drizzle-end',
    [
      [-12.5, -6.4],
      [4, -10.9],
      [-9.5, 7.6],
      [14, -2.4],
      [-4.5, -9.9],
    ],
  ],
  [
    'kettle-rock',
    [
      [-13.1, -4.7],
      [3.9, -12.7],
      [-8.6, 8.3],
      [12.4, -3.7],
      [-5.6, -10.7],
    ],
  ],
  [
    'open-palm',
    [
      [-0.3, -9.8],
      [-9.8, -0.8],
      [8.7, -1.8],
      [8.7, 6.2],
    ],
  ],
  [
    'skyglass-flats',
    [
      [5.5, -34.8],
      [-35, -3.8],
      [35.5, 1.7],
      [-26, 22.7],
      [-21.5, -28.3],
      [24, 24.7],
    ],
  ],
  [
    'windfall-orchard',
    [
      [-16.6, -23],
      [20.4, -14],
      [-24.1, 8.5],
      [25.4, 8.5],
      [2.9, -23.5],
      [-11.1, 20.5],
    ],
  ],
  [
    'mothwick-wood',
    [
      [-2.1, -22.9],
      [-27.1, 4.1],
      [26.4, -3.9],
      [-20.1, -14.4],
      [-14.6, 19.1],
      [21.4, 14.1],
    ],
  ],
  [
    'kitehook-bluff',
    [
      [19.6, -22.9],
      [-18.4, -16.9],
      [27.1, 11.1],
      [-22.4, 4.6],
      [-0.4, -25.4],
      [12.1, 22.6],
    ],
  ],
  [
    'quarterholm',
    [
      [-3.9, -26.6],
      [23.1, -5.1],
      [-24.9, -0.1],
      [19.6, 13.9],
      [-16.4, 16.4],
      [13.6, -20.6],
    ],
  ],
  [
    'toadstools',
    [
      [-7, -21.1],
      [21.5, -1.6],
      [-20.5, 4.9],
      [4, 6.9],
      [12, -18.1],
      [-7, -5.1],
    ],
  ],
  [
    'turnturtle',
    [
      [-24.6, -4.8],
      [25.9, -9.8],
      [-0.1, -13.8],
      [23.4, 11.2],
      [-17.1, 14.2],
      [-13.1, -11.3],
    ],
  ],
];

export const COMFORTS: ComfortRules = {
  star: {
    weather: 'stars',
    // Near home, so that a first boat gets there before dawn from most of the sea.
    spots: [
      { place: 'lanternquay', ...at.beach(-21, -48) },
      { place: 'pedlars-stack', x: -10.9, z: -0.4 },
      { place: 'brokenback-reef', x: -13.6, z: 0 },
      { place: 'tidelight-knoll', x: -11.8, z: -7.7 },
      { place: 'drizzle-end', x: -12, z: -0.4 },
      { place: 'open-palm', x: -0.8, z: -4.3 },
      { place: 'windfall-orchard', x: -15.6, z: -21 },
    ],
    reach: 2.6,
    after: 1,
    part: 'star-iron',
    daily: 3,
    restMinutes: 15,
    gift: { at: 3, decor: 'star-under-glass' },
  },
  shore: {
    each: 3,
    reach: 1.8,
    spots: SHORES.flatMap(([place, spots]) =>
      spots.map(([x, z]) => ({ place, x, z }) satisfies ComfortSpot),
    ),
    kinds: [
      {
        id: 'shell',
        variant: 0,
        says: 'A shell. You hold it to your ear. It asks who is speaking.',
      },
      { id: 'glass', variant: 1, says: 'Sea glass. It took years to stop being a bottle.' },
      { id: 'float', variant: 2, says: 'A lost float, very pleased to be asked.' },
      { id: 'boot', variant: 3, says: 'A left boot. The right one is on holiday elsewhere.' },
      {
        id: 'stone',
        variant: 4,
        says: 'A stone with a stripe all the way round. You check. All the way.',
      },
    ],
  },
  bucket: {
    fish: 3,
    mostGrams: 1500,
    rarities: ['common', 'uncommon'],
    lasts: 150,
    rests: 480,
    radius: 6,
    far: 14,
    wait: 0.75,
    times: 3,
    lift: 1.2,
  },
  everySea: {
    goals: [
      { kind: 'any', name: 'All Hands', goal: 'Land fish, any at all', each: 60 },
      { kind: 'night', name: 'The Late Shift', goal: 'Land fish by night', each: 30 },
      { kind: 'clean', name: 'Without a Scratch', goal: 'Land fish cleanly', each: 30 },
      { kind: 'rare', name: 'Something Special', goal: 'Land Rare fish or better', each: 8 },
      { kind: 'rain', name: 'Wet Through', goal: 'Land fish in rain or a storm', each: 12 },
    ],
    leastHelpers: 5,
    goodHours: 24,
    thanks: { bait: { id: 'shore-shrimp', count: 20 }, parts: { 'star-iron': 1, 'lamp-glass': 2 } },
  },
  // Where the ways cross in the market street.
  heaviest: { ...at.market(5.4, -2.8), reach: 2.2 },
};
