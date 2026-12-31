import { edgeWalls } from '../maps/edges.ts';
import { DECK, ROCK } from '../maps/rows.ts';
import type { Corner } from '../types.ts';
import { OLD_AT } from './longwhile/at.ts';
import type { PlaceData } from './types.ts';
import shape from './weighhouse.json' with { type: 'json' };

type Outline = readonly Corner[];

const basin = shape.edge as unknown as Outline;
const pool = shape.pool as unknown as Outline;

/** The beam over the figure's head, along the screen of the first picture, and how a bowl hangs from it. */
export const SCALES = {
  ...shape.beam,
  turn: 45,
  /** The bowl that fish are laid in, and the one with the stone. */
  fish: { x: shape.bowls[1]?.[0] ?? 0, z: shape.bowls[1]?.[1] ?? 0 },
  stone: { x: shape.bowls[0]?.[0] ?? 0, z: shape.bowls[0]?.[1] ?? 0 },
} as const;
/** The basin: its middle, how wide its water is, and how high that stands when it is full and when it has gone. */
export const LEVEL_BASIN = {
  x: shape.basin.x,
  z: shape.basin.z,
  radius: shape.basin.radius,
  full: 1,
  dry: 0.58,
} as const;

/** The stone that leans, behind the figure: the way down to the Unlanded (`insides/unlandedInsides.ts`). */
export const CROOKED_STONE = { x: -6.6, z: -2.2, turn: 45 } as const;

/** The foot of the figure, which is turned to the first picture. */
const foot: Corner[] = [
  [-2.5, -2.3],
  [2.5, -2.3],
  [2.5, 2.3],
  [-2.5, 2.3],
].map(([x = 0, z = 0]) => [
  shape.beam.x + (x + z) * Math.SQRT1_2,
  shape.beam.z + (z - x) * Math.SQRT1_2,
]);
/** The hollow under a bowl, where nobody walks. */
const under = ({ x, z }: { x: number; z: number }): Corner[] =>
  Array.from({ length: 10 }, (_, i): Corner => {
    const angle = (i / 10) * Math.PI * 2;
    return [x + 1.4 * Math.cos(angle), z + 1.4 * Math.sin(angle)];
  });

/**
 * The Weighhouse: a stone figure on one knee, holding up a beam with a bowl as
 * wide as a boat at either end. Whoever lays in fish until the bowls hang
 * level has the basin before it fill for ten minutes, for them alone
 * (`weighhouse.ts` beside the areas).
 */
export const WEIGHHOUSE_PLACE: PlaceData = {
  sea: {
    id: 'weighhouse',
    name: 'The Weighhouse',
    note: 'Lay in fish until the scales hang level, and a pool opens.',
    ...OLD_AT.weighhouse,
    radius: 16,
  },
  area: 'far-isles',
  shore: [['isle-weighhouse', 0, 0, 0]],
  cliffs: [['isle-weigher', shape.beam.x, ROCK, shape.beam.z, SCALES.turn]],
  walkways: [
    ['dock-straight', 0.9, 0, 10.2],
    ['dock-end', 0.9, 0, 13.5],
  ],
  lamps: [
    ['weigh-booth', -4.6, ROCK, 6, 45],
    ['lantern-post', -0.2, DECK, 11],
    ['lantern-post', 7.4, ROCK, -3.4],
  ],
  things: [
    ['landing-bell', 4.3, ROCK, 7.2, -15],
    ['weigh-slate', -1.7, ROCK, 8, 20],
    ['crooked-stone', CROOKED_STONE.x, ROCK, CROOKED_STONE.z, CROOKED_STONE.turn],
    ['weight-pile', 8, ROCK, 0.6],
    ['weight-pile', 6.9, ROCK, 4.4, 40, 1],
    ['crate', -6.9, ROCK, 4.6, 30, 1],
    ['gull', 6.2, ROCK, -6.2, -30],
  ],
  afloat: [
    ['rock', 13.4, -0.3, -7.6, 80, 1, 1.7],
    ['rock', -13.6, -0.3, -5.6, 0, 3, 1.5],
    ['buoy', 11, 0, 11],
  ],
  land: shape.land as unknown as PlaceData['land'],
  walls: [
    ...edgeWalls(basin, []),
    ...edgeWalls(foot, []),
    ...edgeWalls(under(SCALES.fish), []),
    ...edgeWalls(under(SCALES.stone), []),
  ],
  waters: [],
  pools: [{ habitat: 'level-water', y: LEVEL_BASIN.full, outline: pool, comesAndGoes: true }],
  blocking: {
    'weigh-booth': 0.95,
    'weigh-slate': 0.95,
    'weight-pile': 0.85,
    'crooked-stone': 0.7,
  },
  dock: {
    x: 2.6,
    z: 7.8,
    reach: 2.3,
    name: 'The Weighhouse',
    sells: false,
    ferry: true,
    moorings: [
      { x: -3.7, z: 12.4, turn: 0, length: 6.3, beam: 2.4 },
      { x: 0.9, z: 18.4, turn: -90, length: 15, beam: 4.7 },
    ],
  },
};
