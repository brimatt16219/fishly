import type { BoatDock, Corner } from '../../types.ts';
import forts from '../fortPretend.json' with { type: 'json' };
import type { LargePlaceData, PlacePart } from '../types.ts';
import {
  BROUGHT_UP,
  JETTIES,
  jettyWalk,
  KETTLE,
  LEVEL,
  offJetty,
  SIMMERDOWN_AT,
  SPOTS,
} from './at.ts';
import { HILL, HILL_CLIFFS, HILL_LAMPS } from './hill.ts';
import {
  FORT_LAMPS,
  FORTS_THINGS,
  KNOLL_LAMPS,
  KNOLL_THINGS,
  RIVER_CLIFFS,
  RIVER_LAMPS,
  RIVER_THINGS,
} from './old.ts';
import {
  type Bath,
  bathAt,
  boxOf,
  grown,
  KETTLE_WATER,
  landOf,
  type PartId,
  RIM_STEP_ROWS,
  ROADS,
  type Row,
  riverIn,
  STAIR_ROWS,
  standsIn,
  terracesOf,
  wallsOf,
} from './shape.ts';
import { VILLAGE, VILLAGE_LAMPS } from './village.ts';

const LAMPS: readonly Row[] = [
  ...VILLAGE_LAMPS,
  ...HILL_LAMPS,
  ...FORT_LAMPS,
  ...KNOLL_LAMPS,
  ...RIVER_LAMPS,
];
const THINGS: readonly Row[] = [
  ...VILLAGE,
  ...HILL,
  ...FORTS_THINGS,
  ...KNOLL_THINGS,
  ...RIVER_THINGS,
];
const CLIFFS: readonly Row[] = [...HILL_CLIFFS, ...RIVER_CLIFFS];
const WALKWAYS: readonly Row[] = [...STAIR_ROWS, ...RIM_STEP_ROWS];
const BLOCKING: Readonly<Record<string, number>> = {
  'simmer-bathhouse': 0.97,
  'simmer-house': 0.94,
  'simmer-shop': 0.96,
  'simmer-footbath': 0.94,
  'simmer-cold-tub': 0.9,
  'simmer-copper': 0.9,
  'simmer-buried': 0.85,
  'simmer-egg-steamer': 0.9,
  'simmer-robes': 0.9,
  'simmer-basket': 0.7,
  'simmer-tub': 0.8,
  'simmer-deckchair': 0.8,
  'simmer-slippers': 0.8,
  'simmer-maple': 0.5,
  'simmer-bamboo': 0.7,
  'simmer-stones': 0.8,
  'simmer-lamp': 0.6,
  'simmer-bather': 0.7,
  'touch-far-post': 0.8,
  'lw-thicket': 0.9,
  'lw-gap': 0.9,
  'lw-hut': 0.95,
  'lw-rafts': 0.9,
  'smith-hut': 0.95,
  'cold-forge': 0.95,
  'anvil-table': 0.9,
  'tea-crate': 0.9,
  'kettle-lid': 0.8,
  'black-stones': 0.7,
  'geranium-pot': 0.8,
  'fort-west': 0.86,
  'fort-east': 0.86,
  'fort-carriage': 0.7,
  'fort-buckets': 0.7,
  'fort-table': 0.9,
  'fort-basket': 0.7,
  'fort-chair': 0.7,
  'fort-fence': 0.9,
  'fort-line': 0.4,
  'fort-lamp': 0.5,
};

/** The baths with fish in them. The great one on the Maple Walk has only people. */
const STEEPING = 'steeping-pools';
const bath = (id: Bath, y: number) => ({
  habitat: STEEPING,
  y: Math.round((y + BROUGHT_UP) * 100) / 100,
  outline: bathAt(id),
});

type Counts = Parameters<typeof grown>[2];
const part = (
  id: PartId,
  counts: Counts,
  more: Partial<PlacePart> & { ground?: readonly Row[]; planks?: readonly Row[] } = {},
): PlacePart => {
  const { ground = [], planks = [], ...rest } = more;
  const lamps = standsIn(id, LAMPS);
  const things = standsIn(id, THINGS);
  const cliffs = standsIn(id, CLIFFS);
  return {
    id,
    box: boxOf(id),
    shore: [[`isle-simmerdown-${id}`, 0, 0, 0], ...ground],
    ...(cliffs.length > 0 && { cliffs }),
    walkways: [...standsIn(id, WALKWAYS), ...planks],
    lamps,
    things: [...things, ...grown(id, [...lamps, ...things], counts)],
    land: landOf(id),
    walls: wallsOf(id),
    waters: [],
    pools: riverIn(id),
    terraces: terracesOf(id),
    givesWay: true,
    blocking: BLOCKING,
    ...rest,
  };
};

const strait = forts.strait.map(([x = 0, z = 0]): Corner => [x + SPOTS.forts.x, z + SPOTS.forts.z]);

const PARTS: readonly PlacePart[] = [
  part(
    'street',
    { lawn: 78, sand: 24 },
    {
      planks: jettyWalk(JETTIES.street),
      pools: [bath('house', LEVEL.lawn)],
      afloat: [['buoy', -16, 0, 98]],
    },
  ),
  part(
    'garden',
    { garden: 96, upper: 8 },
    { pools: [...riverIn('garden'), bath('plum', LEVEL.garden), bath('stone', LEVEL.garden)] },
  ),
  part(
    'kettle',
    { garden: 44, upper: 60, top: 16 },
    {
      pools: [
        ...riverIn('kettle'),
        { habitat: 'kettle', y: KETTLE.water, outline: KETTLE_WATER },
        bath('high', LEVEL.upper),
      ],
      // What boils over runs from the spout into the river, for good.
      falls: [
        {
          x: SPOTS.kettle.x + KETTLE.spout.x,
          z: SPOTS.kettle.z + KETTLE.spout.z,
          out: 2.2,
          from: KETTLE.spout.y,
          to: LEVEL.garden + BROUGHT_UP,
          width: 1.6,
        },
      ],
    },
  ),
  part(
    'forts',
    { lawn: 60, garden: 24, sand: 18, upper: 6 },
    {
      ground: [['isle-fort-pretend', SPOTS.forts.x, 0, SPOTS.forts.z]],
      planks: jettyWalk(JETTIES.forts),
      waters: [{ habitat: 'fort-strait', outline: strait }],
      pools: [...riverIn('forts'), bath('staff', LEVEL.garden)],
    },
  ),
  part('drying', { lawn: 60, sand: 26 }),
  part(
    'sands',
    { sand: 34, lawn: 16 },
    {
      planks: jettyWalk(JETTIES.landing),
      afloat: [
        ['rock', 62, -0.3, -4.2, 0, 3, 1.2],
        ['buoy', 92, 0, 22],
      ],
    },
  ),
  part(
    'knoll',
    { garden: 26, knoll: 26, lawn: 14, sand: 14 },
    { planks: jettyWalk(JETTIES.knoll), afloat: [['rock', 111, -0.3, -30, 0, 1, 1.7]] },
  ),
  part(
    'back',
    { lawn: 40, garden: 44, upper: 26, sand: 26 },
    { planks: jettyWalk(JETTIES.kettle), afloat: [['rock', 30, -0.3, -106, 30, 2, 1.6]] },
  ),
];

/** A landing with a jetty of three pieces: a small boat along its side, a large one off its end. */
const landing = (name: string, jetty: (typeof JETTIES)[keyof typeof JETTIES]) =>
  ({
    ...offJetty(jetty, 0, -2.4),
    reach: 2.6,
    name,
    sells: false,
    ferry: true,
    moorings: [
      { ...offJetty(jetty, 4.5, 5.8), turn: jetty.turn, length: 6.3, beam: 2.4 },
      { ...offJetty(jetty, 0, 10.95), turn: jetty.turn - 90, length: 15, beam: 4.7 },
    ],
  }) satisfies Omit<BoatDock, 'area'>;

/**
 * Simmerdown (task 5.133), the hot-spring mountain and the second of the big islands: Kettle
 * Rock, Fort Pretend, Tidelight Knoll and the Long Way Down grown together under one kettle,
 * which stands on the summit and has been about to be tea for longer than anybody can say.
 * Steam, wet stone, dark wood and red maples, and people in robes who are in no hurry. Those
 * four are districts of it (`../../districts.ts`).
 */
export const SIMMERDOWN: LargePlaceData = {
  sea: {
    id: 'simmerdown',
    name: 'Simmerdown',
    note: 'A kettle on a mountain, and a village in the overflow. Shoes off.',
    ...SIMMERDOWN_AT,
    radius: 119,
  },
  area: 'near-isles',
  dock: landing('Slipper Street', JETTIES.street),
  // Each of the old places keeps its landing: it is most of a minute from one end to the other.
  more: [
    landing('Kettle Rock', JETTIES.kettle),
    landing('Fort Pretend', JETTIES.forts),
    landing('Tidelight Knoll', JETTIES.knoll),
    landing('The Long Way Down', JETTIES.landing),
  ],
  wakes: [
    [84, -36.4],
    [87.6, -35],
  ],
  roads: ROADS,
  parts: PARTS,
};
