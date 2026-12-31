import type { BoatDock } from '../../types.ts';
import { jettyWalk, offJetty } from '../simmerdown/at.ts';
import type { LargePlaceData, PlacePart } from '../types.ts';
import { BURNISHAW_AT, JETTIES } from './at.ts';
import { HALF, LINE, OLD_DOCKS, PINT } from './old.ts';
import {
  boxOf,
  COURTESY_ROW,
  GANGWAYS,
  LEGS,
  landOf,
  type PartId,
  PLATFORMS,
  RAILS,
  ROADS,
  SHAFTS,
  STAIRS,
  standsIn,
  terracesOf,
  WATERS,
  WAY_OVER,
  wallsOf,
} from './shape.ts';
import { TERRACE_ROWS } from './terrace.ts';
import { TOWN_AFLOAT, TOWN_BLOCKING, TOWN_LAMPS, TOWN_THINGS } from './town.ts';

type More = Partial<PlacePart>;
const WALKED = [...STAIRS, ...GANGWAYS, ...PLATFORMS];
const LIT = [...TOWN_LAMPS, ...SHAFTS];
const STANDING = [...TOWN_THINGS, ...LEGS, ...TERRACE_ROWS];
const part = (id: PartId, more: More = {}): PlacePart => {
  const {
    shore = [],
    cliffs = [],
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
    shore: [...(id === 'line' || id === 'pint' ? [] : [ground(id)]), ...shore],
    cliffs,
    walkways: [...standsIn(id, WALKED), ...walkways],
    lamps: [...standsIn(id, LIT), ...lamps],
    // The rails lie over the heads of whoever walks here, so they are no ground.
    things: [
      ...standsIn(id, STANDING),
      ...RAILS.filter((rails) => rails.part === id).map(({ row }) => row),
      ...things,
    ],
    afloat: [...standsIn(id, TOWN_AFLOAT), ...afloat],
    land: { ...landOf(id), ...land },
    terraces: terracesOf(id),
    walls: [...wallsOf(id), ...walls],
    waters,
    givesWay: true,
    blocking: { ...TOWN_BLOCKING, ...blocking },
    ...rest,
  };
};
const ground = (id: PartId) => [`isle-burnishaw-${id}`, 0, 0, 0] as const;

/** Those that lie nearest the landing first. The waters are the whole harbour's, and written once. */
const PARTS: readonly PlacePart[] = [
  part('south', { walkways: [COURTESY_ROW, ...jettyWalk(JETTIES.landing)], ways: [WAY_OVER] }),
  part('west'),
  part('half', HALF),
  part('east'),
  part('pint', PINT),
  part('basin', { waters: WATERS }),
  part('patience', { walkways: jettyWalk(JETTIES.basin) }),
  part('line', LINE),
  part('court'),
  part('gallery'),
  part('yard'),
];

/** A landing with a jetty of three pieces: a small boat along its side, a large one off its end. */
const landing = (name: string, jetty: (typeof JETTIES)[keyof typeof JETTIES], side: 1 | -1 = -1) =>
  ({
    ...offJetty(jetty, 0, 6),
    reach: 2.6,
    name,
    sells: false,
    ferry: true,
    moorings: [
      { ...offJetty(jetty, 4.5 * side, 4.4), turn: jetty.turn, length: 6.3, beam: 2.4 },
      { ...offJetty(jetty, 0, 10.95), turn: jetty.turn - 90, length: 15, beam: 4.7 },
    ],
  }) satisfies Omit<BoatDock, 'area'>;

/**
 * Burnishaw (task 5.138), the machine harbour and the sixth of the big islands: the Half-Made
 * Island, the Ninepenny Line and the yard of the Half-Pint grown together round a harbour of brass
 * and brick, with a crane that is seen from far out. Those three are districts of it
 * (`../../districts.ts`). What moves in it is in `../../burnishaw.ts`.
 */
export const BURNISHAW: LargePlaceData = {
  sea: {
    id: 'burnishaw',
    name: 'Burnishaw',
    note: 'A harbour of brass and red brick. Its crane is never still, and a railway goes round it.',
    ...BURNISHAW_AT,
    radius: 118,
  },
  area: 'midway-isles',
  // Its small boats lie on the side away from the platform of the train.
  dock: landing('Burnishaw, the Long Quay', JETTIES.landing, 1),
  more: [landing('Burnishaw, the Basin', JETTIES.basin), ...OLD_DOCKS],
  wakes: [
    [-32, 60],
    [-28, 57],
  ],
  roads: ROADS,
  parts: PARTS,
};
