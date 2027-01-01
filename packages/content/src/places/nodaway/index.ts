import type { BoatDock } from '../../types.ts';
import { jettyWalk, offJetty } from '../simmerdown/at.ts';
import type { LargePlaceData, PlacePart } from '../types.ts';
import { JETTIES, JETTY, NODAWAY_AT } from './at.ts';
import {
  AFLOAT,
  FLOATING,
  HANGING,
  LAMPS,
  LANDMARK,
  NODAWAY_BLOCKING,
  STREWN,
  THINGS,
} from './dress.ts';
import { BASIN, OLD_DOCKS, QUIET, TOLL } from './old.ts';
import {
  BRIDGES,
  boxOf,
  landsOf,
  type PartId,
  POOLS,
  ROADS,
  STAIRS,
  standsIn,
  terracesOf,
  wallsOf,
} from './shape.ts';

type More = Partial<PlacePart>;
const STANDING = [...THINGS, ...STREWN];
const part = (id: PartId, more: More = {}): PlacePart => {
  const { shore = [], walkways = [], lamps = [], cliffs = [], things = [], land = {} } = more;
  const { walls = [], pools = [], waters = [], afloat = [], blocking = {}, ...rest } = more;
  return {
    ...rest,
    id,
    box: boxOf(id),
    shore: [[`isle-nodaway-${id}`, 0, 0, 0], ...shore],
    walkways: [...standsIn(id, [...STAIRS, ...BRIDGES, ...FLOATING]), ...walkways],
    cliffs: [...standsIn(id, HANGING), ...cliffs],
    lamps: [...standsIn(id, LAMPS), ...lamps],
    things: [...standsIn(id, STANDING), ...things],
    afloat: [...standsIn(id, AFLOAT), ...afloat],
    land: { ...landsOf(id), ...land },
    terraces: terracesOf(id),
    walls: [...wallsOf(id), ...walls],
    pools: [...pools, ...(POOLS[id] ?? [])],
    waters,
    givesWay: true,
    blocking: { ...NODAWAY_BLOCKING, ...blocking },
  };
};

/** Those that lie nearest the landing first. */
const PARTS: readonly PlacePart[] = [
  part('south', { walkways: jettyWalk(JETTY) }),
  part('mid'),
  // The rock stands over everything and is seen from the farthest.
  part('rock', { tall: 130, cliffs: [LANDMARK] }),
  part('meadow'),
  part('bay'),
  part('hush', QUIET),
  part('moon', { ...BASIN, walkways: jettyWalk(JETTIES['moon-basin']) }),
  part('toll', { ...TOLL, walkways: jettyWalk(JETTIES['toll-rock']) }),
  part('nod'),
  part('west', { walkways: jettyWalk(JETTIES['the-toe']) }),
  part('back'),
];

/** A jetty of three pieces: a small boat along its side, a large one off its end. */
const DOCK: Omit<BoatDock, 'area'> = {
  ...offJetty(JETTY, 0, 6),
  reach: 2.6,
  name: 'Nodaway',
  sells: false,
  ferry: true,
  moorings: [
    { ...offJetty(JETTY, -4.5, 4.4), turn: JETTY.turn, length: 6.3, beam: 2.4 },
    { ...offJetty(JETTY, 0, 10.95), turn: JETTY.turn - 90, length: 15, beam: 4.7 },
  ],
};

/**
 * Nodaway (task 5.144), the late island and the last of the thirteen big ones: an asteroid that came
 * down so softly that nobody woke, and the dream it has had since. Hush, the Moon Basin and the Toll
 * Rock are districts of it (`../../districts.ts`), and the asteroid has taken the place of the Toe.
 */
export const NODAWAY: LargePlaceData = {
  sea: {
    id: 'nodaway',
    name: 'Nodaway',
    note: 'Something large came down here, very softly. Nobody has woken up yet.',
    ...NODAWAY_AT,
    radius: 116,
  },
  area: 'late-isles',
  dock: DOCK,
  more: OLD_DOCKS,
  wakes: [
    [-3, 86],
    [3, 86],
  ],
  roads: ROADS,
  parts: PARTS,
};
