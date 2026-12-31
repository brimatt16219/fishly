import type { BoatDock } from '../../types.ts';
import { jettyWalk, offJetty } from '../simmerdown/at.ts';
import type { LargePlaceData, PlacePart } from '../types.ts';
import { GRACEFALL_AT, JETTY, LEVEL, SIDE_JETTY } from './at.ts';
import { GRACEFALL_BLOCKING, LAMPS, STREWN, THINGS } from './dress.ts';
import { DULL, OLD_DOCKS, SEVEN, TURTLE, WEST } from './old.ts';
import {
  BRIDGES,
  boxOf,
  COLUMNS,
  landsOf,
  type PartId,
  POOLS,
  ROADS,
  SHAPE,
  STAIRS,
  standsIn,
  terracesOf,
  wallsOf,
} from './shape.ts';

type More = Partial<PlacePart>;
const WALKED = [...STAIRS, ...BRIDGES, ...COLUMNS];
const STANDING = [...THINGS, ...STREWN];
/** The two that have nothing but water and an old place in them. */
const NO_GROUND: readonly PartId[] = ['turtle', 'seven'];
const part = (id: PartId, more: More = {}): PlacePart => {
  const {
    shore = [],
    walkways = [],
    lamps = [],
    things = [],
    land = {},
    walls = [],
    pools = [],
    waters = [],
    blocking = {},
    ...rest
  } = more;
  return {
    id,
    box: boxOf(id),
    shore: [
      ...(NO_GROUND.includes(id) ? [] : [[`isle-gracefall-${id}`, 0, 0, 0] as const]),
      ...shore,
    ],
    walkways: [...standsIn(id, WALKED), ...walkways],
    lamps: [...standsIn(id, LAMPS), ...lamps],
    things: [...standsIn(id, STANDING), ...things],
    land: { ...landsOf(id), ...land },
    terraces: terracesOf(id),
    walls: [...wallsOf(id), ...walls],
    pools: [...pools, ...(POOLS[id] ?? [])],
    waters,
    givesWay: true,
    blocking: { ...GRACEFALL_BLOCKING, ...blocking },
    ...rest,
  };
};
const { dome } = SHAPE;

/** Those that lie nearest the landing first. */
const PARTS: readonly PlacePart[] = [
  part('front', { walkways: jettyWalk(JETTY) }),
  part('pools'),
  part('dome', {
    // The great dome stands over everything, and is seen from the farthest: its walls are in `shape.ts`.
    cliffs: [
      ['grace-dome', dome.x, LEVEL.terrace, dome.z, 0, 0],
      ['grace-dome', dome.x, LEVEL.terrace, dome.z, 0, 1],
    ],
    things: [['grace-tree', dome.x, LEVEL.terrace, dome.z]],
    blocking: { 'grace-tree': 0.9 },
  }),
  part('maze'),
  part('west', { ...WEST, walkways: jettyWalk(SIDE_JETTY) }),
  part('gallery'),
  part('dull', DULL),
  part('seven', SEVEN),
  part('turtle', TURTLE),
];

/** A jetty of three pieces: a small boat along its side, a large one off its end. */
const dockAt = (jetty: typeof JETTY | typeof SIDE_JETTY, name: string): Omit<BoatDock, 'area'> => ({
  ...offJetty(jetty, 0, 6),
  reach: 2.6,
  name,
  sells: false,
  ferry: true,
  moorings: [
    { ...offJetty(jetty, -4.5, 4.4), turn: jetty.turn, length: 6.3, beam: 2.4 },
    { ...offJetty(jetty, 0, 10.95), turn: jetty.turn - 90, length: 15, beam: 4.7 },
  ],
});

/**
 * Gracefall (task 5.140), the ruined palace and the eighth of the big islands: gardens in three
 * heights before a palace of which half is left, under one enormous broken dome with a tree
 * through it. The Unmoved, Dullstone, Seven Alone and Turnturtle are districts of it
 * (`../../districts.ts`).
 */
export const GRACEFALL: LargePlaceData = {
  sea: {
    id: 'gracefall',
    name: 'Gracefall',
    note: 'A palace under half a dome. The last ball is long over, and somebody has not been told.',
    ...GRACEFALL_AT,
    radius: 108,
  },
  area: 'far-isles',
  dock: dockAt(JETTY, 'Gracefall, the Carriage Steps'),
  more: [dockAt(SIDE_JETTY, 'Gracefall, the Side Door'), ...OLD_DOCKS],
  wakes: [
    [-8, 57],
    [-4, 57],
  ],
  roads: ROADS,
  parts: PARTS,
};
