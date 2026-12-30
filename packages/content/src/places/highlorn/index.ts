import type { BoatDock } from '../../types.ts';
import { jettyWalk, offJetty } from '../simmerdown/at.ts';
import type { LargePlaceData, PlacePart } from '../types.ts';
import { HIGHLORN_AT, JETTY } from './at.ts';
import { CLOUDS, HIGHLORN_BLOCKING, LAMPS, STREWN, THINGS } from './dress.ts';
import { ARCHES, KITEHOOK, OLD_DOCKS, UPBEAT } from './old.ts';
import {
  BRIDGES,
  boxOf,
  FALLS,
  landsOf,
  type PartId,
  POOLS,
  ROADS,
  SLABS,
  STAIRS,
  standsIn,
  TERRACES,
  wallsOf,
} from './shape.ts';

type More = Partial<PlacePart>;
const WALKED = [...STAIRS, ...SLABS, ...BRIDGES];
const STANDING = [...THINGS, ...STREWN, ...CLOUDS];
/** Those with ground of their own in `tools/models/place_highlorn.py`. */
const OWN_GROUND: readonly PartId[] = [
  'lee',
  'village',
  'brink',
  'step',
  'crown',
  'arch',
  'west',
  'needle',
];
const part = (id: PartId, more: More = {}): PlacePart => {
  const {
    shore = [],
    walkways = [],
    lamps = [],
    things = [],
    land = {},
    walls = [],
    pools = [],
    terraces = [],
    waters = [],
    blocking = {},
    ...rest
  } = more;
  return {
    id,
    box: boxOf(id),
    // The highest of it is written first, since what lies highest at a spot is what one stands on.
    shore: [
      ...(OWN_GROUND.includes(id) ? [[`isle-highlorn-${id}`, 0, 0, 0] as const] : []),
      ...shore,
    ],
    walkways: [...standsIn(id, WALKED), ...walkways],
    lamps: [...standsIn(id, LAMPS), ...lamps],
    things: [...standsIn(id, STANDING), ...things],
    land: { ...landsOf(id), ...land },
    terraces: [...(TERRACES[id] ?? []), ...terraces],
    walls: [...wallsOf(id), ...walls],
    pools: [...pools, ...(POOLS[id] ?? [])],
    falls: FALLS[id] ?? [],
    waters,
    givesWay: true,
    blocking: { ...HIGHLORN_BLOCKING, ...blocking },
    ...rest,
  };
};

/** The wind round the rock, and now and then an eagle. */
const windAt = (x: number, z: number): PlacePart['sounds'] => [
  { effect: 'peakWind', x, z, every: { least: 9, most: 26 } },
  { effect: 'eagleCalls', x: x + 6, z: z + 6, every: { least: 24, most: 80 } },
];

/** Those that lie nearest the landing first. */
const PARTS: readonly PlacePart[] = [
  part('lee', { walkways: jettyWalk(JETTY) }),
  part('village'),
  part('step'),
  part('bluff', KITEHOOK),
  part('gates', ARCHES),
  part('brink', { sounds: windAt(-64, -8) }),
  part('crown', UPBEAT),
  part('arch', { sounds: windAt(42, -44) }),
  part('needle', { sounds: windAt(62, -54) }),
  part('west'),
  part('north'),
];

/** A jetty of three pieces: a small boat along its side, a large one off its end. */
const dock: Omit<BoatDock, 'area'> = {
  ...offJetty(JETTY, 0, 6),
  reach: 2.6,
  name: 'Highlorn, the Lee',
  sells: false,
  ferry: true,
  moorings: [
    { ...offJetty(JETTY, -4.5, 4.4), turn: 0, length: 6.3, beam: 2.4 },
    { ...offJetty(JETTY, 0, 10.95), turn: -90, length: 15, beam: 4.7 },
  ],
};

/**
 * Highlorn (task 5.139), the windy heights and the seventh of the big islands: a grey mountain in
 * five levels above a sea of clouds, with one enormous arch from its top to a peak that stands
 * alone in the sea. The Whistling Arches, Kitehook Bluff and the Upbeat are districts of it
 * (`../../districts.ts`).
 */
export const HIGHLORN: LargePlaceData = {
  sea: {
    id: 'highlorn',
    name: 'Highlorn',
    note: 'A mountain over the clouds, and one great arch. The wind carries you up it.',
    ...HIGHLORN_AT,
    radius: 89,
  },
  area: 'midway-isles',
  dock,
  more: OLD_DOCKS,
  wakes: [
    [-3, 38],
    [1.4, 37],
  ],
  roads: ROADS,
  parts: PARTS,
};
