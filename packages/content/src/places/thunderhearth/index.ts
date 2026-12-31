import type { BoatDock } from '../../types.ts';
import { jettyWalk, offJetty } from '../simmerdown/at.ts';
import type { LargePlaceData, PlacePart } from '../types.ts';
import { JETTIES, JETTY, THUNDERHEARTH_AT } from './at.ts';
import { AFLOAT, LAMPS, STREWN, THINGS, THUNDERHEARTH_BLOCKING } from './dress.ts';
import { CUT, CUT_CORNER, GARDEN, GLASS, OLD_DOCKS, WOOD } from './old.ts';
import {
  BRIDGES,
  boxOf,
  CONE,
  COVE,
  landsOf,
  OVERHEAD,
  type PartId,
  poolsOf,
  ROADS,
  STAIRS,
  STRUCK_COVE,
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
    shore: [[`isle-thunderhearth-${id}`, 0, 0, 0], ...shore],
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
    blocking: { ...THUNDERHEARTH_BLOCKING, ...blocking },
  };
};

/** Those that lie nearest the landing first. */
const PARTS: readonly PlacePart[] = [
  part('south', { walkways: jettyWalk(JETTY), ...CUT_CORNER }),
  part('middle'),
  part('cut', CUT),
  // Old Flint stands over everything and is seen from the farthest.
  part('flint', { tall: 130, cliffs: [CONE] }),
  part('arches'),
  part('garden', { ...GARDEN, walkways: jettyWalk(JETTIES['cinderbloom-beds']) }),
  part('glass', { ...GLASS, walkways: jettyWalk(JETTIES.glasswrack) }),
  part('copper', {
    ...WOOD,
    walkways: jettyWalk(JETTIES.copperwood),
    waters: [{ habitat: STRUCK_COVE, outline: COVE }],
  }),
  part('pipes'),
  part('back'),
];

/** A jetty of three pieces: a small boat along its side, a large one off its end. */
const DOCK: Omit<BoatDock, 'area'> = {
  ...offJetty(JETTY, 0, 6),
  reach: 2.6,
  name: 'Thunderhearth',
  sells: false,
  ferry: true,
  moorings: [
    { ...offJetty(JETTY, -4.5, 4.4), turn: JETTY.turn, length: 6.3, beam: 2.4 },
    { ...offJetty(JETTY, 0, 10.95), turn: JETTY.turn - 90, length: 15, beam: 4.7 },
  ],
};

/**
 * Thunderhearth (task 5.142), the island of fire and lightning and the tenth of the big islands: a
 * volcano that the sky strikes over and over, a lake of lava at its foot, and a river from it to the
 * sea. Slagwater Cut, Glasswrack, Cinderbloom Beds and Copperwood are districts of it
 * (`../../districts.ts`).
 */
export const THUNDERHEARTH: LargePlaceData = {
  sea: {
    id: 'thunderhearth',
    name: 'Thunderhearth',
    note: 'A mountain that the lightning never tires of. It is warm underfoot, and in flower.',
    ...THUNDERHEARTH_AT,
    radius: 115,
  },
  area: 'ember-isles',
  dock: DOCK,
  more: OLD_DOCKS,
  wakes: [
    [-3, 84],
    [3, 84],
  ],
  roads: ROADS,
  parts: PARTS,
};
