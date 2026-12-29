import type { Row } from '../../maps/rows.ts';
import type { BoatDock } from '../../types.ts';
import { MOTHWICK_WOOD, POOL_AT } from '../mothwickWood.ts';
import { OVERNIGHT_WOOD } from '../overnightWood.ts';
import { jettyWalk, offJetty } from '../simmerdown/at.ts';
import { TOADSTOOLS } from '../toadstools.ts';
import type { LargePlaceData, PlacePart } from '../types.ts';
import { STREAM_COURSE, STREAM_WATER, WINDFALL_ORCHARD } from '../windfallOrchard.ts';
import { BROUGHT_UP, JETTIES, LEVEL, moved, OWLIGHT_AT, placed, round, SPOTS } from './at.ts';
import { OLD_BLOCKING, OLD_LAMPS, OLD_THINGS } from './old.ts';
import {
  AFTERGLOW,
  BRIDGE_ROWS,
  boxOf,
  grown,
  landOf,
  type PartId,
  ROADS,
  riverIn,
  STAIR_ROWS,
  standsIn,
  TREES,
  terracesOf,
  WAY_LAMPS,
  wallsOf,
} from './shape.ts';
import { WOOD_BLOCKING, WOOD_LAMPS, WOOD_THINGS } from './wood.ts';

const WALKWAYS: readonly Row[] = [
  ...STAIR_ROWS,
  ...BRIDGE_ROWS,
  ...placed('orchard', WINDFALL_ORCHARD.walkways),
];
const LAMPS: readonly Row[] = [...WOOD_LAMPS, ...OLD_LAMPS, ...WAY_LAMPS];
const THINGS: readonly Row[] = [...WOOD_THINGS, ...OLD_THINGS, ...TREES];
const BLOCKING: Readonly<Record<string, number>> = { ...OLD_BLOCKING, ...WOOD_BLOCKING };

type Counts = Parameters<typeof grown>[2];
const part = (
  id: PartId,
  counts: Counts,
  more: Partial<PlacePart> & { planks?: readonly Row[] } = {},
): PlacePart => {
  const { planks = [], land = {}, walls = [], pools = [], ...rest } = more;
  const lamps = standsIn(id, LAMPS);
  const things = standsIn(id, THINGS);
  return {
    id,
    box: boxOf(id),
    shore: [[`isle-owlight-${id}`, 0, 0, 0]],
    walkways: [...standsIn(id, WALKWAYS), ...planks],
    lamps,
    things: [...things, ...grown(id, [...lamps, ...things], counts)],
    land: { ...landOf(id), ...land },
    walls: [...wallsOf(id), ...walls],
    waters: [],
    pools: [...riverIn(id), ...pools],
    terraces: terracesOf(id),
    givesWay: true,
    blocking: BLOCKING,
    ...rest,
  };
};
const { orchard } = SPOTS;
const stream = WINDFALL_ORCHARD.fall;

const PARTS: readonly PlacePart[] = [
  part(
    'landing',
    { lawn: 150, sand: 26 },
    {
      planks: jettyWalk(JETTIES.landing),
      falls: [{ x: 34, z: 72.4, out: 1.4, from: LEVEL.lawn + BROUGHT_UP, to: 0, width: 5.4 }],
      afloat: [
        ['buoy', 14, 0, 99],
        ['rock', 26, -0.3, 86, 0, 1, 1.6],
        ['rock', -24, -0.3, 86, 60, 3, 1.5],
      ],
    },
  ),
  part(
    'orchard',
    { lawn: 70, sand: 26 },
    {
      land: { 'orchard-knoll': moved('orchard', WINDFALL_ORCHARD.knoll) },
      walls: WINDFALL_ORCHARD.walls.map((wall) => moved('orchard', wall)),
      pools: [
        {
          habitat: 'windfall-stream',
          y: STREAM_WATER,
          outline: moved('orchard', WINDFALL_ORCHARD.stream),
          flow: moved('orchard', STREAM_COURSE),
        },
      ],
      falls: [{ ...stream, x: round(stream.x + orchard.x), z: round(stream.z + orchard.z) }],
      afloat: [['buoy', -44, 0, 78]],
    },
  ),
  part('court', { lawn: 170, bank: 16 }),
  part(
    'mounds',
    { lawn: 80, sand: 14 },
    {
      planks: jettyWalk(JETTIES.wood),
      walls: OVERNIGHT_WOOD.walls.map((wall) => moved('wood', wall)),
      pools: [{ ...OVERNIGHT_WOOD.pool, outline: moved('wood', OVERNIGHT_WOOD.pool.outline) }],
    },
  ),
  part(
    'perch',
    { lawn: 60, shelf: 130, top: 80, sand: 14 },
    {
      pools: [{ habitat: 'afterglow-pool', y: round(LEVEL.top + BROUGHT_UP), outline: AFTERGLOW }],
      // The last of the light, over the edge of the hill and into the Dimwater.
      falls: [
        {
          x: -20.4,
          z: -31.8,
          out: 1.6,
          from: LEVEL.top + BROUGHT_UP,
          to: LEVEL.lawn + BROUGHT_UP,
          width: 2.2,
        },
      ],
      sounds: [{ effect: 'owl', x: -60, z: -40, every: { least: 14, most: 40 } }],
    },
  ),
  part(
    'bank',
    { lawn: 130, bank: 60, sand: 14 },
    { sounds: [{ effect: 'owl', x: 34, z: -20, every: { least: 16, most: 44 } }] },
  ),
  part(
    'moths',
    { lawn: 90, sand: 22 },
    {
      planks: jettyWalk(JETTIES.moths),
      walls: MOTHWICK_WOOD.walls.map((wall) => moved('mothwick', wall)),
      pools: MOTHWICK_WOOD.pools.map((outline) => ({
        habitat: 'lamplit-pools',
        y: POOL_AT,
        outline: moved('mothwick', outline),
      })),
    },
  ),
  part(
    'bog',
    { lawn: 60, bank: 6, sand: 16 },
    {
      planks: jettyWalk(JETTIES.toads),
      land: Object.fromEntries(
        Object.entries(TOADSTOOLS.caps).map(([id, outline]) => [id, moved('toads', outline)]),
      ),
      walls: TOADSTOOLS.walls.map((wall) => moved('toads', wall)),
      waters: [{ habitat: 'cap-shade', outline: moved('toads', TOADSTOOLS.water) }],
      afloat: [['buoy', 80, 0, 60]],
    },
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
 * Owlight (task 5.133), the great wood and the fourth of the big islands: Windfall Orchard,
 * Mothwick Wood, the Overnight Wood and Toadstools grown together under trees as tall as towers.
 * It has been about to get dark there for four hundred years, since the sun sat down in the
 * largest of them to get its breath. Those four are districts of it (`../../districts.ts`).
 */
export const OWLIGHT: LargePlaceData = {
  sea: {
    id: 'owlight',
    name: 'Owlight',
    note: 'A wood where it is always about to get dark. It has not yet.',
    ...OWLIGHT_AT,
    radius: 106,
  },
  area: 'midway-isles',
  dock: landing("Latecomers' Landing", JETTIES.landing),
  more: [
    {
      x: orchard.x + 6.4,
      z: orchard.z + 21,
      reach: 2.4,
      name: 'Windfall Orchard',
      sells: false,
      ferry: true,
      moorings: [
        { x: orchard.x - 0.8, z: orchard.z + 26.6, turn: 0, length: 6.3, beam: 2.4 },
        { x: orchard.x + 4, z: orchard.z + 33.4, turn: -90, length: 15, beam: 4.7 },
      ],
    },
    landing('Mothwick Wood', JETTIES.moths),
    landing('The Overnight Wood', JETTIES.wood),
    landing('Toadstools', JETTIES.toads),
  ],
  wakes: [
    [-34, -41],
    [-31, -47],
  ],
  roads: ROADS,
  parts: PARTS,
};
