import type { Beast, BeastKind, BeastStand, DaylightRules } from './daylightTypes.ts';
import { onDaylight } from './places/oldDaylight/at.ts';
import shape from './places/oldDaylight.json' with { type: 'json' };
import type { Corner } from './types.ts';
import { WORLD_RULES } from './world.ts';

/**
 * What Old Daylight does (tasks 5.69.1 to 5.69.3): the last light of the old
 * world lies in a lake, twelve great beasts walk their rounds about it by the
 * clock, and in the evening they stand in a ring and breathe on it. The ring has
 * thirteen places. Where each beast is follows from the hour alone
 * (`packages/shared/src/daylight.ts`), so nothing of it is sent but which of them
 * somebody has made stop.
 */

const spot = ([x = 0, z = 0]: readonly number[]): Corner => {
  const at = onDaylight(x, z);
  return [at.x, at.z];
};
const { ground: GROUND, shelf: SHELF } = shape.levels;
const stand = (
  at: keyof typeof shape.nodes,
  turn: number,
  down: Corner,
  over?: string,
  y = GROUND,
): BeastStand => ({ at, turn, y, down: spot(down), ...(over && { over }) });

const DEEP = 'the deep of the lake';
const FERNS = 'the pool in the ferns';

/** Where they stand between two evenings. */
const STANDS: Readonly<Record<string, BeastStand>> = {
  // At the lake, with the head out over the deep.
  west: stand('lw', 82, [-25.4, -15], DEEP),
  southwest: stand('lsw', 131, [-24.6, 8.6], DEEP),
  southeast: stand('lse', 229, [24.6, 8.6], DEEP),
  east: stand('le', 278, [25.4, -15], DEEP),
  // Fern Deep: the pool from both sides, and the nests.
  pool: stand('fp', 180, [-66, -28], FERNS),
  poolNorth: stand('fpn', 0, [-70.6, -47.6], FERNS),
  nests: stand('n1', 35, [-57.6, -53]),
  nursery: stand('n2', 300, [-58.8, -37.6]),
  // The stone wood, by the hollows.
  wood: stand('s2', 270, [-66, 34], 'the hollows'),
  woodEnd: stand('s4', 180, [-92.4, 22], 'the hollows'),
  // Up to the knees in tar.
  greatPan: stand('tA', 60, [57.4, -17.8], 'the Pans'),
  lowPan: stand('tB', 75, [88.4, -17], 'the Pans'),
  highPan: stand('tC', 50, [82.4, -39], 'the Pans'),
  // The rim: the bay, and the grey pool.
  bay: stand('by', 90, [50.4, 42.6], 'the bay'),
  rimPool: stand('rp', 180, [73, 17], 'the grey pool'),
  // Out in the surf, where the oldest goes on one night in the tale, at its own pace.
  surf: { ...stand('sf', 82, [57.2, 58], undefined, -0.7), pace: 0.72 },
  // The ledge, and where the two that fly come down.
  ledgeWest: stand('ha', 0, [-8.4, -32.4], DEEP, SHELF),
  ledgeEast: stand('hb', 0, [8.4, -32.4], DEEP, SHELF),
  spit: stand('k1', 215, [94, 26]),
  camp: stand('k2', 40, [-42, 60.4]),
  north: stand('k3', 190, [50, -57.4]),
};

/**
 * The twelve. The first thing that the surveyor wrote of them, forty years ago,
 * was "none smaller than a house", and he has named them by the parts of one.
 */
const BEASTS: readonly Beast[] = [
  {
    // The oldest. In the ring it alone has its back to the lake.
    ...{ id: 'beast-gable', name: 'Old Gable', kind: 'longneck', scale: 1.32, look: 0, ring: 5 },
    round: [
      { stand: 'ring', until: 21.6 },
      { stand: 'bay', until: 4.6 },
      { stand: 'southeast', until: 10.8 },
      { stand: 'bay', until: 18.35 },
    ],
  },
  {
    ...{ id: 'beast-chimney', name: 'Chimney', kind: 'longneck', scale: 1.08, look: 1, ring: 10 },
    round: [
      { stand: 'ring', until: 21.3 },
      { stand: 'west', until: 3.2 },
      { stand: 'pool', until: 9.6 },
      { stand: 'west', until: 18.6 },
    ],
  },
  {
    ...{ id: 'beast-banister', name: 'Banister', kind: 'longneck', scale: 0.96, look: 2, ring: 2 },
    round: [
      { stand: 'ring', until: 21.9 },
      { stand: 'rimPool', until: 5 },
      { stand: 'east', until: 11.8 },
      { stand: 'rimPool', until: 18.4 },
    ],
  },
  {
    ...{ id: 'beast-dormer', name: 'Dormer', kind: 'crested', scale: 1.1, look: 0, ring: 12 },
    round: [
      { stand: 'ring', until: 21.4 },
      { stand: 'nests', until: 2.4 },
      { stand: 'poolNorth', until: 7.6 },
      { stand: 'southwest', until: 13 },
      { stand: 'poolNorth', until: 18.1 },
    ],
  },
  {
    ...{ id: 'beast-cellar', name: 'Cellar', kind: 'armoured', scale: 1.1, look: 0, ring: 1 },
    round: [
      { stand: 'ring', until: 21.4 },
      { stand: 'greatPan', until: 3 },
      { stand: 'lowPan', until: 9.4 },
      { stand: 'highPan', until: 18 },
    ],
  },
  {
    ...{ id: 'beast-flagstone', name: 'Flagstone', kind: 'armoured', scale: 1, look: 1, ring: 0 },
    round: [
      { stand: 'ring', until: 21.8 },
      { stand: 'highPan', until: 5.4 },
      { stand: 'greatPan', until: 12 },
      { stand: 'lowPan', until: 18.1 },
    ],
  },
  {
    ...{ id: 'beast-picket', name: 'Picket', kind: 'plated', scale: 1.15, look: 0, ring: 3 },
    round: [
      { stand: 'ring', until: 21.3 },
      { stand: 'east', until: 3.9 },
      { stand: 'nests', until: 11 },
      { stand: 'east', until: 18.55 },
    ],
  },
  {
    ...{ id: 'beast-vane', name: 'Weathervane', kind: 'sailed', scale: 1.1, look: 0, ring: 4 },
    round: [
      { stand: 'ring', until: 21.5 },
      { stand: 'southwest', until: 5.3 },
      { stand: 'rimPool', until: 11.2 },
      { stand: 'southeast', until: 18.55 },
    ],
  },
  {
    ...{ id: 'beast-lintel', name: 'Lintel', kind: 'horned', scale: 1.15, look: 0, ring: 8 },
    round: [
      { stand: 'ring', until: 21.8 },
      { stand: 'wood', until: 4 },
      { stand: 'woodEnd', until: 10 },
      { stand: 'nursery', until: 18.5 },
    ],
  },
  {
    ...{ id: 'beast-porch', name: 'Porch', kind: 'horned', scale: 1, look: 1, ring: 9 },
    round: [
      { stand: 'ring', until: 22 },
      { stand: 'nursery', until: 6 },
      { stand: 'wood', until: 12.4 },
      { stand: 'woodEnd', until: 17.9 },
    ],
  },
  {
    ...{ id: 'beast-awning', name: 'Awning', kind: 'flyer', scale: 1.05, look: 0, ring: 11 },
    round: [
      { stand: 'ring', until: 21.3 },
      { stand: 'ledgeWest', until: 3.4 },
      { stand: 'spit', until: 8 },
      { stand: 'ledgeWest', until: 13 },
      { stand: 'camp', until: 18.7 },
    ],
  },
  {
    ...{ id: 'beast-shutter', name: 'Shutter', kind: 'flyer', scale: 0.95, look: 1, ring: 7 },
    round: [
      { stand: 'ring', until: 21.6 },
      { stand: 'north', until: 1.2 },
      { stand: 'ledgeEast', until: 6.6 },
      { stand: 'camp', until: 11 },
      { stand: 'ledgeEast', until: 18.7 },
    ],
  },
];

/** A kind that lets one up on its head, which comes down before it. */
const byTheHead = (
  body: BeastKind['body'],
  [walks, bows, carries]: readonly [readonly [number, number], number, readonly [number, number]],
  top: BeastKind['top'],
): BeastKind => ({
  speed: 1.75,
  body,
  walks: { ahead: walks[0], up: walks[1] },
  bows: { ahead: bows, up: 0.65 },
  carries: { ahead: carries[0], up: carries[1] },
  top,
});
/** One that kneels, and carries them on its back. */
const onTheBack = (
  body: BeastKind['body'],
  { ahead, up, kneels }: { ahead: number; up: number; kneels: number },
  top: BeastKind['top'],
): BeastKind => ({
  speed: 1.75,
  body,
  walks: { ahead, up },
  bows: { ahead, up: up - kneels },
  carries: { ahead, up },
  top,
});

const { hollow, light } = shape;

export const DAYLIGHT: DaylightRules = {
  place: 'old-daylight',
  area: 'old-daylight',
  light: { ...light, ...onDaylight(light.x, light.z) },
  ground: GROUND,
  hour: WORLD_RULES.dayLengthSeconds / 24,
  // An hour is a minute: three of them in all.
  hours: { sinks: 18, down: 18.6, breathes: 19.6, rises: 20.4, up: 21, dawn: 6 },
  breath: 8,
  hollow: {
    ...onDaylight(hollow.x, hollow.z),
    halfX: hollow.halfX,
    halfZ: hollow.halfZ,
    stands: 14,
  },
  hollows: 'ring-hollows',
  kinds: {
    longneck: byTheHead({ long: 9, wide: 4, high: 5.4 }, [[9.6, 9.4], 11, [12.4, 3.4]], {
      x: 1.3,
      z: 1.7,
    }),
    crested: byTheHead({ long: 6, wide: 2.6, high: 4 }, [[5.2, 5.4], 6.6, [7.4, 3]], {
      x: 1.1,
      z: 1.4,
    }),
    plated: byTheHead({ long: 7, wide: 3, high: 3.6 }, [[6, 2.6], 6.8, [7.2, 2.8]], {
      x: 1.1,
      z: 1.4,
    }),
    sailed: byTheHead({ long: 7, wide: 2.6, high: 3 }, [[6, 2.4], 6.8, [7.2, 2.8]], {
      x: 1.1,
      z: 1.4,
    }),
    horned: onTheBack(
      { long: 7, wide: 3.4, high: 3.4 },
      { ahead: 0.4, up: 3.5, kneels: 1.6 },
      { x: 1.2, z: 2 },
    ),
    armoured: onTheBack(
      { long: 7.4, wide: 4.4, high: 2.7 },
      { ahead: 0, up: 2.8, kneels: 1.3 },
      { x: 1.5, z: 2.3 },
    ),
    flyer: {
      ...onTheBack(
        { long: 3.4, wide: 2.2, high: 2.4 },
        { ahead: -0.2, up: 2.3, kneels: 1.1 },
        { x: 0.9, z: 1.2 },
      ),
      speed: 7,
      flies: 11,
    },
  },
  stands: STANDS,
  beasts: BEASTS,
  oldest: 'beast-gable',
  nodes: Object.fromEntries(Object.entries(shape.nodes).map(([id, at]) => [id, spot(at)])),
  roads: shape.roads,
  lift: {
    still: 0.8,
    near: 3.6,
    bows: 2.4,
    waits: 10,
    others: 3,
    lifts: 3.4,
    carries: 300,
    lowers: 3.2,
    shies: { near: 2, runs: 2.6, seconds: 5 },
    places: 4,
    spare: 0.7,
    evening: [17.4, 21.2],
  },
  egg: onDaylight(-5.2, 25.4),
  walk: {
    round: [
      { stand: 'ring', until: 21.6 },
      { stand: 'surf', until: 6.4 },
      { stand: 'southeast', until: 10.8 },
      { stand: 'bay', until: 18.35 },
    ],
    stand: 'surf',
    near: 11,
    share: 0.6,
    over: 9.5,
    treads: 6,
  },
  roots: { ...onDaylight(-16.9, -40.6), reach: 2.4, to: onDaylight(-21.4, -36.6) },
  evenings: { ferns: 3, title: 13, titleId: 'thirteenth' },
  ferns: shape.ferns.map(spot),
  kept: [
    { ...onDaylight(6.8, 59.4), keeps: 9.5 },
    { ...onDaylight(-73.5, -36.5), keeps: 16 },
    { ...onDaylight(-97, -11), keeps: 10 },
  ],
  tar: 'tar-pans',
};
