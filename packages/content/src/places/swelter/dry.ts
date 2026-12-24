import type { PlacePart } from '../types.ts';
import { barrier, clear, LEVEL, line, type Row, SHAPE, sown, waysOf } from './shape.ts';

/**
 * The Dry Yard: one round of white dust where it has never rained. A bench, a
 * cracked jar, one green shoot, and otherwise nothing, on purpose.
 */
const Y = LEVEL.low;
const { x: YX, z: YZ, radius } = SHAPE.yard;
/** The shoot, which task 5.66.4 has grow by a leaf for each great thing done here. */
export const SHOOT = { x: YX + 3.4, z: YZ + 2.6 } as const;

const THINGS: readonly Row[] = [
  ['bench', YX - 4.6, Y + 0.05, YZ - 3.4, 50],
  ['cracked-jar', YX - 1.4, Y + 0.05, YZ - 5.4, 30],
  ['green-shoot', SHOOT.x, Y + 0.07, SHOOT.z, 0],
  ['bit-lamp-post', 66.6, Y, 14, 0, 1],
  ['ruin-low-wall', 72.8, Y, -6.6, 50, 2, 1, 0, 'chalk'],
  ['ruin-low-wall', 95.4, Y, -2.4, 125, 0, 1, 0, 'chalk'],
  ['ruin-low-wall', 93.4, Y, 20.4, 60, 2, 1, 0, 'chalk'],
  ['town-parasol', 70.4, Y, 13.6, 100, 2],
];
const WAYS = waysOf('dry');
const GROWN = sown(
  {
    area: line(SHAPE.dry),
    y: Y,
    count: 96,
    seed: 710,
    ways: WAYS,
    avoid: [clear(YX, YZ, radius + 1.6, radius + 1.2), clear(68, 10, 7, 4)],
    seeds: [
      { model: 'steam-tree', variant: 2, room: 3.8, often: 1.2 },
      { model: 'steam-tree', variant: 1, room: 2.6, often: 1.4 },
      { model: 'steam-fan', variant: 2, room: 2, often: 1.4 },
      { model: 'steam-paddle', variant: 1, room: 1.3, often: 2 },
      { model: 'steam-fern', variant: 1, room: 1.1, often: 5 },
      { model: 'steam-fern', variant: 0, room: 0.6, often: 6 },
      { model: 'steam-leaf', variant: 1, room: 1.3, often: 2 },
    ],
  },
  THINGS,
);

export const DRY_YARD: PlacePart = {
  id: 'dry',
  box: [62, -44, 112, 48],
  givesWay: true,
  shore: [['isle-swelter-dry', 0, 0, 0]],
  lamps: [],
  things: [...THINGS, ...GROWN],
  land: { drySand: line(SHAPE.drySand), dry: line(SHAPE.dry) },
  walls: barrier([
    [62, -8],
    [62, -30],
  ]),
  waters: [],
  terraces: [{ y: Y, outline: line(SHAPE.dry) }],
  sounds: [{ effect: 'dustTicks', x: YX, z: YZ, every: { least: 12, most: 30 }, size: 1 }],
};
