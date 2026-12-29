import type { BoatDock } from '../../types.ts';
import { jettyWalk, offJetty } from '../simmerdown/at.ts';
import type { LargePlaceData, PlacePart } from '../types.ts';
import { JETTIES, ROSEWATER_AT } from './at.ts';
import { EBB, LEGS, OLD_DOCKS, QUARRY } from './old.ts';
import { boxOf, landOf, OVER, type PartId, ROADS, standsIn, WATERS, wallsOf } from './shape.ts';
import { TOWN_AFLOAT, TOWN_BLOCKING, TOWN_LAMPS, TOWN_THINGS } from './town.ts';

type More = Partial<PlacePart>;
const part = (id: PartId, more: More = {}): PlacePart => {
  const {
    shore = [],
    walkways = [],
    lamps = [],
    things = [],
    afloat = [],
    land = {},
    walls = [],
    waters = [],
    blocking = {},
    ...rest
  } = more;
  return {
    id,
    box: boxOf(id),
    shore: [[`isle-rosewater-${id}`, 0, 0, 0], ...shore],
    walkways: [...standsIn(id, OVER), ...walkways],
    lamps: [...standsIn(id, TOWN_LAMPS), ...lamps],
    things: [...standsIn(id, TOWN_THINGS), ...things],
    afloat: [...standsIn(id, TOWN_AFLOAT), ...afloat],
    land: { ...landOf(id), ...land },
    walls: [...wallsOf(id), ...walls],
    waters,
    givesWay: true,
    blocking: { ...TOWN_BLOCKING, ...blocking },
    ...rest,
  };
};

/** Those that lie nearest the landing first. The waters are the whole city's, and written once. */
const PARTS: readonly PlacePart[] = [
  part('front', { walkways: jettyWalk(JETTIES.steps) }),
  part('arcade', { walkways: jettyWalk(JETTIES.yard) }),
  part('square', {
    sounds: [{ effect: 'drip', x: -13, z: -27, every: { least: 5, most: 16 } }],
  }),
  part('ebb', EBB),
  part('legs', { ...LEGS, waters: [...LEGS.waters, ...WATERS] }),
  part('quarry', QUARRY),
  part('gardens'),
];

/** A landing with a jetty of three pieces: a small boat along its side, a large one off its end. */
const landing = (name: string, jetty: (typeof JETTIES)[keyof typeof JETTIES]) =>
  ({
    ...offJetty(jetty, 0, 6),
    reach: 2.6,
    name,
    sells: false,
    ferry: true,
    moorings: [
      { ...offJetty(jetty, -4.5, 4.4), turn: jetty.turn, length: 6.3, beam: 2.4 },
      { ...offJetty(jetty, 0, 10.95), turn: jetty.turn - 90, length: 15, beam: 4.7 },
    ],
  }) satisfies Omit<BoatDock, 'area'>;

/**
 * Rosewater (task 5.137), the water city and the fifth of the big islands: Long Legs, Ebb Street
 * and The Lowering grown together round canals, which run through all of it: one is wide enough for
 * every boat, and small ones go under every bridge. Those three are districts of it (`../../districts.ts`).
 */
export const ROSEWATER: LargePlaceData = {
  sea: {
    id: 'rosewater',
    name: 'Rosewater',
    note: 'A city with canals for streets. At dusk the light of its tower lies on all of them.',
    ...ROSEWATER_AT,
    radius: 110,
  },
  area: 'midway-isles',
  dock: landing('The Rose Landing', JETTIES.steps),
  more: [landing('The Orange Quay', JETTIES.yard), ...OLD_DOCKS],
  wakes: [
    [-12, 82],
    [-9, 82],
  ],
  roads: ROADS,
  parts: PARTS,
};
