import type { BoatDock } from '../../types.ts';
import { jettyWalk, offJetty } from '../simmerdown/at.ts';
import type { LargePlaceData, PlacePart } from '../types.ts';
import { GLOWERING_AT, JETTY } from './at.ts';
import { AFLOAT, GLOWERING_BLOCKING, LAMPS, STREWN, THINGS } from './dress.ts';
import { CANDLE, LOCK, OLD_DOCKS } from './old.ts';
import {
  boxOf,
  CAVE_SEA,
  fallsOf,
  inPart,
  LIGHTWELL,
  landsOf,
  OVERHEAD,
  type PartId,
  PILOT_ROW,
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
  const cave = inPart(id, CAVE_SEA);
  return {
    ...rest,
    id,
    box: boxOf(id),
    shore: [[`isle-glowering-${id}`, 0, 0, 0], ...shore],
    walkways: [...standsIn(id, STAIRS), ...walkways],
    cliffs: [...standsIn(id, OVERHEAD), ...cliffs],
    lamps: [...standsIn(id, LAMPS), ...lamps],
    things: [...standsIn(id, STANDING), ...things],
    afloat: [...standsIn(id, AFLOAT), ...afloat],
    land: { ...landsOf(id), ...land },
    terraces: terracesOf(id),
    walls: [...wallsOf(id), ...walls],
    pools: [...pools, ...poolsOf(id)],
    waters: [...(cave.length > 0 ? [{ habitat: LIGHTWELL, outline: cave }] : []), ...waters],
    falls: fallsOf(id),
    givesWay: true,
    blocking: { ...GLOWERING_BLOCKING, ...blocking },
  };
};

/** Those that lie nearest the landing first. */
const PARTS: readonly PlacePart[] = [
  part('landing', { walkways: jettyWalk(JETTY) }),
  // The great crystal is seen over the cliffs from far out at sea.
  part('grotto', { tall: 110, cliffs: [PILOT_ROW] }),
  part('candle', CANDLE),
  part('prow'),
  // The crown behind it stands over everything.
  part('brow', { tall: 110 }),
  part('prickles'),
  part('lock', LOCK),
  part('weeps'),
  part('shelf'),
];

/** A jetty of three pieces: a small boat along its side, a large one off its end. */
const DOCK: Omit<BoatDock, 'area'> = {
  ...offJetty(JETTY, 0, 6),
  reach: 2.6,
  name: 'Glowering',
  sells: false,
  ferry: true,
  moorings: [
    { ...offJetty(JETTY, -4.5, 4.4), turn: JETTY.turn, length: 6.3, beam: 2.4 },
    { ...offJetty(JETTY, 0, 10.95), turn: JETTY.turn - 90, length: 15, beam: 4.7 },
  ],
};

/**
 * Glowering (task 5.143), the high cliffs with their luminescent caverns and the twelfth of the big
 * islands: a sea cave without a roof, a crystal as tall as a tower in it, and rooms full of light in
 * the rock all round. Candlemouth and The Overlock are districts of it (`../../districts.ts`).
 */
export const GLOWERING: LargePlaceData = {
  sea: {
    id: 'glowering',
    name: 'Glowering',
    note: 'Cliffs in a bad mood. It is lovely once one is in.',
    ...GLOWERING_AT,
    radius: 117,
  },
  area: 'far-isles',
  dock: DOCK,
  more: OLD_DOCKS,
  wakes: [
    [6, 56],
    [18, 56],
  ],
  roads: ROADS,
  parts: PARTS,
};
