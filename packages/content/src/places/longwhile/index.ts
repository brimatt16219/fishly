import type { BoatDock } from '../../types.ts';
import { BASIN, BASIN_WATER, QUARTERHOLM_BLOCKING } from '../quarterholm.ts';
import { jettyWalk, offJetty } from '../simmerdown/at.ts';
import type { LargePlaceData, PlacePart } from '../types.ts';
import { JETTY, LEVEL, LONGWHILE_AT } from './at.ts';
import { LAMPS, LONGWHILE_BLOCKING, STREWN, THINGS } from './dress.ts';
import { CLOCK, GLASS, OLD_DOCKS, SCALES_ON_SHORE } from './old.ts';
import {
  BRIDGES,
  boxOf,
  edgeWalls,
  landsOf,
  OVERHEAD,
  oddBasin,
  type PartId,
  poolsOf,
  ROADS,
  STAIRS,
  standsIn,
  terracesOf,
  wallsOf,
} from './shape.ts';

type More = Partial<PlacePart>;
const STANDING = [...THINGS, ...STREWN];
const part = (id: PartId, more: More = {}): PlacePart => {
  const {
    shore = [],
    walkways = [],
    lamps = [],
    cliffs = [],
    things = [],
    land = {},
    walls = [],
  } = more;
  const { pools = [], waters = [], blocking = {}, ...rest } = more;
  return {
    ...rest,
    id,
    box: boxOf(id),
    shore: [[`isle-longwhile-${id}`, 0, 0, 0], ...shore],
    walkways: [...standsIn(id, [...STAIRS, ...BRIDGES]), ...walkways],
    cliffs: [...standsIn(id, OVERHEAD), ...cliffs],
    lamps: [...standsIn(id, LAMPS), ...lamps],
    things: [...standsIn(id, STANDING), ...things],
    land: { ...landsOf(id), ...land },
    terraces: terracesOf(id),
    walls: [...wallsOf(id), ...walls],
    pools: [...pools, ...poolsOf(id)],
    waters,
    givesWay: true,
    blocking: { ...LONGWHILE_BLOCKING, ...QUARTERHOLM_BLOCKING, ...blocking },
  };
};

/** Those that lie nearest the landing first. */
const PARTS: readonly PlacePart[] = [
  part('south', { walkways: jettyWalk(JETTY) }),
  part('tower', {
    tall: 130,
    // Old Punctual stands over everything and is seen from the farthest. Its legs stop a player in `shape.ts`.
    cliffs: [['while-tower', 0, LEVEL.court, 0]],
    walls: edgeWalls(oddBasin(BASIN_WATER), []),
    pools: [{ habitat: 'odd-day', y: BASIN.water, outline: BASIN_WATER }],
  }),
  part('summer', GLASS),
  part('autumn', SCALES_ON_SHORE),
  part('east'),
  part('west'),
  part('north'),
  part('winter'),
  part('spring', CLOCK),
];

/** A jetty of three pieces: a small boat along its side, a large one off its end. */
const DOCK: Omit<BoatDock, 'area'> = {
  ...offJetty(JETTY, 0, 6),
  reach: 2.6,
  name: 'Longwhile',
  sells: false,
  ferry: true,
  moorings: [
    { ...offJetty(JETTY, -4.5, 4.4), turn: JETTY.turn, length: 6.3, beam: 2.4 },
    { ...offJetty(JETTY, 0, 10.95), turn: JETTY.turn - 90, length: 15, beam: 4.7 },
  ],
};

/**
 * Longwhile (task 5.141), the island of hours and the ninth of the big islands: a season in each of
 * its quarters, and where they meet a tower that keeps the time for all four. Quarterholm, Stopclock,
 * the Upturned Glass and the Weighhouse are districts of it (`../../districts.ts`).
 */
export const LONGWHILE: LargePlaceData = {
  sea: {
    id: 'longwhile',
    name: 'Longwhile',
    note: 'A season in every quarter, and one tower for all four. It has the right time.',
    ...LONGWHILE_AT,
    radius: 115,
    // Summer, spring, winter and autumn, on from the corner between +z and +x.
    sky: { season: ['summer', 'spring', 'winter', 'autumn'], turned: 45 },
  },
  area: 'far-isles',
  dock: DOCK,
  more: OLD_DOCKS,
  wakes: [
    [-3, 80],
    [3, 80],
  ],
  roads: ROADS,
  parts: PARTS,
};
