import { DECK, ROCK } from '../../maps/rows.ts';
import type { PlacePart } from '../types.ts';
import { LEVEL, placed } from './at.ts';
import { housesIn } from './houses.ts';
import { boxOf, edgesIn, landOf, type Row, rowsIn, terracesOf } from './shape.ts';

/**
 * Pedlar's Stack, where Tamsin Rook buys fish and sells bait to anybody at all: the corner of
 * Crookgable nearest to home, with a jetty of its own. The city has grown up to it since, and
 * the pedlar has raised no prices, which the city thinks is sinister.
 */
const { lawn: Y } = LEVEL;
/** Its jetty leaves the shore here, to the north. */
export const JETTY = { x: 53.4, z: -71.4 } as const;
const onGround = (y: number): number => Math.round((y - ROCK + Y) * 100) / 100;

const LAMPS: readonly Row[] = [
  // The backs of the high streets, which are the fronts of the houses that carry them.
  ...rowsIn('stack').lit,
  ['lantern-post', JETTY.x + 1.1, DECK, JETTY.z - 3],
  ['lantern-post', JETTY.x - 1.2, DECK, JETTY.z - 9.4],
  ...placed('stack', [['lantern-post', -5.6, ROCK, 3.6]], onGround),
  ['gable-lamp', 66, Y, -44, 0, 1],
  ['gable-lamp', 62, Y, -30, 0, 0],
  ['gable-lamp', 84, Y, -22, 0, 1],
];
const THINGS: readonly Row[] = [
  ...rowsIn('stack').dark,
  ...housesIn('stack'),
  ['gable-bridge', 64, Y, -9.8, 12, 0],
  ['gable-line', 63.4, Y, -27, -6, 1],
  ['landing-bell', JETTY.x - 2.6, Y, JETTY.z + 4.4, 160],
  ...placed(
    'stack',
    [
      ['touch-kettle-sign', 2.6, ROCK, -6.2, -20],
      ['pedlar-hut', -1.6, ROCK, -0.6],
      ['sea-stack', -2.4, ROCK - 0.1, -6.4],
      ['sea-stack', 7.6, ROCK - 0.1, -4.6, 140, 0, 0.55],
      ['net-rack', -7.8, ROCK, 0.4, 70],
      ['fish-crate', 2.2, ROCK, 1.6, 15],
      ['fish-crate', 2.4, ROCK, 0.6, -10],
      ['barrel', -5, ROCK, 1.4],
      ['crate', 2.6, ROCK, -1.4, 25, 1],
      ['crab-trap', -6.6, ROCK, 5, 30],
      ['rope-coil', 5.4, ROCK, 2.6],
      ['bucket', 0.9, ROCK, 5.6, 40],
      ['signpost', 4.9, ROCK, 6, 20],
      ['rock', 9.2, ROCK, 1, 60, 3],
      ['boulder', -9.4, ROCK, -4.6, 30, 1],
      ['gull', -8.9, ROCK, 2.8, 120],
      ['gull', 9.4, ROCK, 3, -40],
    ],
    onGround,
  ),
  ['bench', 66, Y, -52, -20],
  ['bit-crate', 58.4, Y, -36, 10, 0],
];

export const STACK: PlacePart = {
  id: 'stack',
  box: boxOf('stack'),
  shore: [['isle-crookgable-stack', 0, 0, 0]],
  walkways: [
    ['dock-straight', JETTY.x, 0, JETTY.z - 2.6, 180],
    ['dock-straight', JETTY.x, 0, JETTY.z - 5.6, 180],
    ['dock-end', JETTY.x, 0, JETTY.z - 8.9, 180],
  ],
  lamps: LAMPS,
  things: THINGS,
  afloat: [
    ['buoy', 70, 0, -88],
    ['rock', 86, -0.3, -66, 0, 3, 1.6],
    ['rock', 40, -0.3, -98, 80, 1, 1.8],
  ],
  land: landOf('stack'),
  walls: edgesIn('stack'),
  waters: [],
  terraces: terracesOf('stack'),
  givesWay: true,
  blocking: { 'gable-house': 0.96, 'gable-slim': 0.96 },
};
