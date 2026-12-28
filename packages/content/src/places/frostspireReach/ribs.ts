import type { Corner } from '../../types.ts';
import type { PlacePart } from '../types.ts';
import { BEACONS } from './beacons.ts';
import { edgeWalls, frame, LEVEL, lane, line, type Row, SHAPE, strewn } from './frame.ts';

/**
 * The Ribs: a frozen lake under a cage of them, and at its head the
 * breastbone, with the Rib Hall behind it. One walks on this water, rubs the
 * snow from it, and fishes where one has looked (`packages/content/src/rimeLake.ts`).
 */
const { at, outline, rows } = frame('ribs');
const { top: TOP } = LEVEL;
const BANK = line(SHAPE.ribs.bank);
const lakeLine = line(SHAPE.ribs.local.lake);
/** The ice, round the middle of the place. */
export const LAKE = outline(lakeLine);

const LAMPS: readonly Row[] = [
  ['breast-gate', 0, TOP, -26.4, 0],
  ['lake-tent', -10, TOP, 26, -10, 0],
  ['lake-tent', 17, TOP, 22.6, 20, 1],
  ['lake-tent', -27.4, TOP, 13.6, 40, 2],
  ['lake-tent', 30.4, TOP, -7, -20, 1],
  ['reach-brazier', -13.6, TOP, 26.4],
  ['reach-brazier', 14, TOP, 24],
  ['reach-brazier', 7.4, TOP, -23.2],
  ['reach-brazier', -7.4, TOP, -23.2],
  ['snow-lamp', -20, TOP, 21.4, 0],
  ['snow-lamp', 6, TOP, 25.6, 180],
  ['snow-lamp', 27.8, TOP, 11.8, 0],
  ['snow-lamp', -30.6, TOP, -1, 0],
  ['snow-lamp', 28.6, TOP, -14.4, 0],
  ['snow-lamp', -21, TOP, -18, 0],
];
const THINGS: readonly Row[] = [
  // The cage: the longest over the middle, those on the right turned half round.
  ['great-rib', -28.4, TOP, -18, 0, 1],
  ['great-rib', -31.4, TOP, -9.4, 0, 0],
  ['great-rib', -32, TOP, -0.4, 0, 0],
  ['great-rib', -30.6, TOP, 9, 0, 1],
  ['great-rib', -25, TOP, 18.4, 0, 2],
  ['great-rib', 26.4, TOP, -18, 180, 1],
  ['great-rib', 31, TOP, -9.4, 180, 0],
  ['great-rib', 32, TOP, -0.4, 180, 0],
  ['great-rib', 30.4, TOP, 9, 180, 1],
  ['rib-stump', 25.4, TOP, 18, 200],
  ['crystal-wall', -9, TOP, -35, 0, 0],
  ['crystal-wall', 10.4, TOP, -34.4, 0, 0, 0.9],
  ['crystal-wall', 0.6, TOP, -36.6, 0, 0, 1.15],
  ['wind-ridge', -31, TOP, 22, 40, 2],
  ['wind-ridge', 26, TOP, 25, 20, 0],
  ['wind-ridge', 3, TOP, 31, 10, 2],
  ['wind-ridge', -13.4, TOP, 32, 24, 0],
  ['wind-ridge', 36, TOP, -4, 60, 0],
  ['wind-ridge', 38, TOP, -18, 40, 1],
  ['ice-candle', 1.8, TOP, -21.6, 0, 0],
  ['ice-candle', -1.8, TOP, -21.6, 0, 0],
  ['ice-candle', 23, TOP, -20, 0, 1],
  ['ice-candle', 30.4, TOP, -15.4, 0, 0],
  ['ice-candle', 8.6, TOP, 25.6, 0, 1],
  ['ice-candle', -24.8, TOP, 16, 0, 0],
  ['back-bone', -13, TOP, -27.4, 14, 0],
  ['back-bone', 13, TOP, -27, -14, 1],
  ['back-bone', -21, TOP, -24.6, 24, 1],
  ['back-bone', 20.8, TOP, -24.4, -24, 0],
  ['saw-rack', 10.6, TOP, 25, 0],
  ['ice-block', -16.6, TOP, 23.4, 20, 2],
  ['ice-block', -18.6, TOP, 24.4, 60, 1],
  ['reach-sledge', -6, TOP, 26.6, 80, 1],
  ['bench', 0.4, TOP, 26, 180],
  ['bench', 24, TOP, 20.4, 220],
  ['bench', -4.4, TOP, -22.8, 0],
  ['skate-rack', 21, TOP, 20.6, -20],
  ['reach-pine', -24.6, TOP, 25, 0, 0],
  ['reach-pine', -22, TOP, 28, 40, 2],
  ['reach-pine', 33.6, TOP, 13, 0, 0],
  ['reach-pine', 35.4, TOP, 1.6, 0, 1],
  ['reach-pine', -35, TOP, 9, 0, 2],
  ['ice-spire', 28.6, TOP, 18.4, 0, 2],
  ['ice-spire', -34.6, TOP, -10.6, 0, 0],
  ['way-flag', 35.6, TOP, -11.6, 0, 0],
  ['way-flag', 32, TOP, -26, 0, 0],
  ['reach-cairn', 33.4, TOP, -20.4, 0, 1],
  // On the ice itself, and one thing in it.
  ['rod-in-ice', -6.6, TOP + 0.08, -16.6, 0],
  ['boat-in-ice', -17, TOP + 0.08, 9.6, 30],
  ['lake-goal', 17.4, TOP + 0.08, 8, -50, 0],
  ['lake-goal', 11.4, TOP + 0.08, 14.4, 130, 1],
];

const standing = rows([...LAMPS, ...THINGS]);
const [fromShin, toArm]: Corner[][] = [
  [
    [-20, 34],
    [-34, 36],
    [-42, 34],
  ],
  [
    [-32, 26],
    [-44, 6],
    [-52, -10],
  ],
];
/** The lake a little wider than it is, for what may stand by it but not on it. */
const SHORE = outline(lakeLine.map(([x, z]): Corner => [x * 1.09, z * 1.1]));
const STREWN: readonly Row[] = strewn(
  {
    area: BANK,
    avoid: [
      SHORE,
      ...lane(fromShin ?? [], 1.9),
      ...lane(toArm ?? [], 1.8),
      ...lane([at(-9, -22), at(9, -22)], 1.6),
    ],
    y: TOP,
    count: 74,
    seed: 196,
    models: [
      ['snow-drift', 3],
      ['snow-stone', 4],
      ['frost-fern', 3],
      ['ice-spire', 4],
      ['reach-pine', 3],
      ['ice-block', 2],
    ],
  },
  standing,
);

export const RIBS_AT = at;
export const RIBS: PlacePart = {
  id: 'ribs',
  box: [-110, -10, -20, 90],
  shore: [['isle-frostspire-reach-ribs', 0, 0, 0]],
  lamps: [...rows(LAMPS), ...BEACONS.ribs],
  things: [...standing.slice(LAMPS.length), ...STREWN],
  land: { bank: BANK },
  walls: edgeWalls(BANK, [
    { x: -20, z: 32, width: 1, depth: 55.6 },
    { x: -62, z: -10, width: 43.6, depth: 1 },
  ]),
  waters: [],
  pools: [{ habitat: 'rime-lake', y: TOP + 0.06, outline: LAKE, still: true }],
  terraces: [{ y: TOP, outline: BANK }],
  hazards: [
    {
      kind: 'cold',
      grade: 1,
      name: 'the lake',
      outline: [
        [-110, -10],
        [-20, -10],
        [-20, 90],
        [-110, 90],
      ],
    },
  ],
  sounds: [
    { effect: 'iceSings', x: -64, z: 38, every: { least: 9, most: 22 }, size: 2 },
    { effect: 'drip', x: -72, z: 24, every: { least: 6, most: 15 }, size: 1 },
  ],
};
