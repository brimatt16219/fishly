import type { BoatDock } from '../../types.ts';
import { jettyWalk, offJetty } from '../simmerdown/at.ts';
import type { LargePlaceData, PlacePart } from '../types.ts';
import { DUSKQUILL_AT, JETTIES, JETTY } from './at.ts';
import { AFLOAT, DUSKQUILL_BLOCKING, LAMPS, STREWN, THINGS } from './dress.ts';
import { COVE, FLATS, LODESTONE, OLD_DOCKS, ROCKS } from './old.ts';
import {
  BRIDGES,
  boxOf,
  landsOf,
  OVERHEAD,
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
  const { shore = [], walkways = [], lamps = [], cliffs = [], things = [], land = {} } = more;
  const { walls = [], pools = [], waters = [], afloat = [], blocking = {}, ...rest } = more;
  return {
    ...rest,
    id,
    box: boxOf(id),
    shore: [[`isle-duskquill-${id}`, 0, 0, 0], ...shore],
    walkways: [...standsIn(id, [...STAIRS, ...BRIDGES]), ...walkways],
    cliffs: [...standsIn(id, OVERHEAD), ...cliffs],
    lamps: [...standsIn(id, LAMPS), ...lamps],
    things: [...standsIn(id, STANDING), ...things],
    afloat: [...standsIn(id, AFLOAT), ...afloat],
    land: { ...landsOf(id), ...land },
    terraces: terracesOf(id),
    walls: [...wallsOf(id), ...walls],
    pools: [...pools, ...poolsOf(id)],
    waters,
    givesWay: true,
    blocking: { ...DUSKQUILL_BLOCKING, ...blocking },
  };
};

/** Those that lie nearest the landing first. The castle is seen from the farthest. */
const PARTS: readonly PlacePart[] = [
  part('arrival', { walkways: jettyWalk(JETTY) }),
  part('quad'),
  part('court'),
  part('shelves', { tall: 110 }),
  part('corner', { tall: 130 }),
  part('wing', { tall: 90 }),
  part('crag', { ...LODESTONE, walkways: jettyWalk(JETTIES['lodestone-rock']) }),
  part('flats', FLATS),
  part('down', ROCKS),
  part('cove', { ...COVE, walkways: jettyWalk(JETTIES['brushwork-cove']) }),
];

/** A jetty of three pieces: a small boat along its side, a large one off its end. */
const DOCK: Omit<BoatDock, 'area'> = {
  ...offJetty(JETTY, 0, 6),
  reach: 2.6,
  name: 'Duskquill',
  sells: false,
  ferry: true,
  moorings: [
    { ...offJetty(JETTY, -4.5, 4.4), turn: JETTY.turn, length: 6.3, beam: 2.4 },
    { ...offJetty(JETTY, 0, 10.95), turn: JETTY.turn - 90, length: 15, beam: 4.7 },
  ],
};

/**
 * Duskquill (task 5.143), the scholars' island and the eleventh of the big islands: a castle
 * school of magic grown from a cliff, with an observatory on its tallest tower, over an outer court, a
 * village lane and a river of ink. The Lending Rocks, Brushwork Cove, Skyglass Flats and Lodestone Rock are districts
 * of it (`../../districts.ts`).
 */
export const DUSKQUILL: LargePlaceData = {
  sea: {
    id: 'duskquill',
    name: 'Duskquill',
    note: 'A school of magic in a castle on a cliff. Mind the stairs. They have somewhere to be.',
    ...DUSKQUILL_AT,
    radius: 118,
  },
  area: 'far-isles',
  dock: DOCK,
  more: OLD_DOCKS,
  wakes: [
    [-8, 88],
    [0, 88],
  ],
  roads: ROADS,
  parts: PARTS,
};
