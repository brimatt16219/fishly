/**
 * The islets between the big islands, and the big ones themselves (`coralSteps.ts`,
 * `mistmereFen.ts`): what stands on each, the shape of its
 * land and its waters (`islets.json`, which Blender also reads to build the
 * ground). Each is written round its own middle and moved to its place in the
 * sea (`sea.ts`), so it can be moved without rewriting it.
 *
 * +z is the side a boat lands on: each has a landing bell there, which calls a
 * player's boat, and fronts face it.
 */

import { AREAS } from '../areas.ts';
import { FLEETING } from '../fleeting.ts';
import { INSIDE_ROOMS } from '../insides/index.ts';
import { BAR_DOOR } from '../insides/tidyFlat.ts';
import { BELLOWS } from '../places/bellows.ts';
import { SMALL_PLACES } from '../places/index.ts';
import { LARGE_PLACES } from '../places/large.ts';
import { LOW_HOLD } from '../places/lowHold.ts';
import { HATCH_ROW } from '../places/reefHatch.ts';
import type {
  GroundData,
  LargePlaceData,
  PlaceData,
  PlacePart,
  PlaceSound,
} from '../places/types.ts';
import { OFF_CHART, SEA } from '../sea.ts';
import type { AreaId, Corner, IslandMap, Placement, SeaPlace, Way } from '../types.ts';
import { CORAL_STEPS, CORAL_STEPS_BLOCKING, type Fall } from './coralSteps.ts';
import { EMBERJAW_BLOCKING, EMBERJAW_CALDERA } from './emberjawCaldera.ts';
import { type RoomSide, roomPlace } from './insideRooms.ts';
import shapes from './islets.json' with { type: 'json' };
import { KIT_BLOCKING } from './kits.ts';
import { LANDING_BLOCKING, ownLanding } from './landings.ts';
import { MISTMERE_FEN, MISTMERE_FEN_BLOCKING } from './mistmereFen.ts';
import { ROOM_BELOW_BLOCKING, ROOM_BELOW_ISLAND } from './roomBelow.ts';
import { DECK, LAWN, placements, ROCK, type Row, SAND, TERRACE } from './rows.ts';

/** The top of the reef's ridge, over its sand. */
const RIDGE = 1.15;

/** What stands on an islet, round its own middle. */
interface IsletRows {
  walkways: readonly Row[];
  lamps: readonly Row[];
  /** Buildings, people's things, rocks and plants: everything else on land. */
  things: readonly Row[];
  afloat: readonly Row[];
}

type IsletId = keyof typeof shapes;

const ISLET_ROWS: Readonly<Record<IsletId, IsletRows>> = {
  // A flat rock with a hut under a tall stack, and a short jetty.
  'pedlars-stack': {
    walkways: [
      ['dock-straight', 3, 0, 8.4],
      ['dock-straight', 3, 0, 11.4],
      ['dock-end', 3, 0, 14.7],
    ],
    lamps: [
      ['lantern-post', 1.9, DECK, 10.4],
      ['lantern-post', 4.2, DECK, 15.8],
      ['lantern-post', -5.6, ROCK, 3.6],
    ],
    things: [
      ['landing-bell', 6.2, ROCK, 5.0, -20],
      ['touch-kettle-sign', 2.6, ROCK, -6.2, -20],
      ['pedlar-hut', -1.6, ROCK, -0.6],
      ['sea-stack', -2.4, ROCK - 0.1, -6.4],
      ['sea-stack', 7.6, ROCK - 0.1, -4.6, 140, 0, 0.55],
      ['net-rack', -7.8, ROCK, 0.4, 70],
      ['fish-crate', 2.2, ROCK, 1.6, 15],
      ['fish-crate', 2.4, ROCK, 0.6, -10],
      ['barrel', -5.0, ROCK, 1.4],
      ['crate', 2.6, ROCK, -1.4, 25, 1],
      ['crab-trap', -6.6, ROCK, 5.0, 30],
      ['rope-coil', 5.4, ROCK, 2.6],
      ['bucket', 0.9, ROCK, 5.6, 40],
      ['signpost', 4.9, ROCK, 6.0, 20],
      ['rock', -9.6, ROCK, 4.0, 0, 1],
      ['rock', 9.2, ROCK, 1.0, 60, 3],
      ['boulder', -9.4, ROCK, -4.6, 30, 1],
      ['gull', -8.9, ROCK, 2.8, 120],
      ['gull', 9.4, ROCK, 3.0, -40],
    ],
    afloat: [
      ['buoy', 15, 0, 13],
      ['rock', -14.6, -0.3, 4.6, 0, 3, 1.6],
      ['rock', 15.2, -0.3, -3.6, 80, 1, 1.8],
    ],
  },
  // The stern of a ship on a sandy reef, a plank up to its deck, and its bow
  // out in the water.
  'brokenback-reef': {
    walkways: [
      ['wreck-stern', 0, SAND, -3.75],
      ['wreck-plank', 0, SAND, -0.5],
    ],
    lamps: [['lantern-post', 6.2, SAND, 4.6]],
    things: [
      ['landing-bell', 3.6, SAND, 6.6, -10],
      ['wreck-ribs', 5.6, SAND, -3.4, 12],
      ['wreck-mast', -6.2, SAND, 3.4, 64],
      ['wreck-hatch', HATCH_ROW.x, HATCH_ROW.y, HATCH_ROW.z],
      ['driftwood', 8.6, SAND, 1.2, 40],
      ['driftwood', -3.6, SAND, 6.4, -25, 1],
      ['crate', 3.4, SAND, -0.6, 32, 1],
      ['barrel', 2.9, SAND, 0.9],
      ['barrel', -3.4, SAND, 0.6],
      ['anchor', -2.6, SAND, 3.4, 30],
      ['shells', 6.6, SAND, 6.6, 0],
      ['shells', -9.4, SAND, 5.4, 50, 1],
      ['boulder', -9.2, RIDGE, -5.0, 20],
      ['rock', -11.0, RIDGE, -2.2, 0, 3],
      ['rock', 10.6, SAND, -3.4, 70, 1],
      ['rock', 12.2, SAND, 2.4, 10, 0],
      ['gull', -8.0, RIDGE, -2.6, 60],
      ['gull', 9.6, SAND, 4.6, -120],
    ],
    afloat: [
      ['wreck-bow', 17.5, 0, -11.5, 38],
      ['boulder', -19.5, -0.7, 3, 0, 1, 1.3],
      ['boulder', -14.5, -0.6, -13, 70, 0, 1.3],
      ['rock', 20.5, -0.3, 1, 0, 3, 1.9],
      ['rock', 8, -0.3, -15.5, 40, 1, 2],
    ],
  },
  // A grassy knoll with a shrine on top.
  'tidelight-knoll': {
    walkways: [],
    lamps: [
      ['tide-shrine', 0, TERRACE, -3.2],
      // The way down to the altar (`altar.ts`), in the side of the shrine's foot.
      ['shrine-way', 2.05, TERRACE, -3.2, 90],
      // Across from it, the way into the Cloakroom (`insides/cloakroom.ts`).
      ['cloak-door', -2.05, TERRACE, -3.2, -90],
      ['lantern-post', -2.6, LAWN, 4.6],
      ['lantern-post', 2.6, LAWN, 4.6],
    ],
    things: [
      ['landing-bell', 5.4, SAND, 8.4, -15],
      ['flagstone', 0.1, LAWN, 5.6, 10],
      ['flagstone', -0.1, LAWN, 4.5, 40],
      ['flagstone', 0.1, LAWN, 3.4, -20],
      ['flagstone', 0, LAWN, 2.4, 70],
      ['flagstone', 0, TERRACE, 0.9, 25],
      ['tree-pine', -8.4, LAWN, -3.0, 0, 1],
      ['tree-pine', -6.8, LAWN, -6.0, 0, 0],
      ['tree-round', 8.6, LAWN, -2.2, 0, 2],
      ['tree-round', 6.6, LAWN, -6.8, 0, 0],
      ['bush', -9.4, LAWN, 1.2, 0, 1],
      ['bush', 9.0, LAWN, 1.8, 0, 2],
      ['bush', 3.0, LAWN, -8.4, 0, 0],
      ['flowers', -4.4, LAWN, 3.2, 0, 0],
      ['flowers', -7.4, LAWN, 3.6, 0, 1],
      ['flowers', -3.6, TERRACE, -0.6, 0, 2],
      ['flowers', 3.7, TERRACE, -0.6, 0, 0],
      ['rock', -13.0, SAND, 2.0, 0, 1],
      ['rock', 13.6, SAND, -3.0, 90, 3],
      ['bench', -4.8, LAWN, 5.0, 160],
      ['driftwood', -9.6, SAND, 7.0, 15, 1],
      ['shells', 9.6, SAND, 7.6, 0],
      ['gull', 12.4, SAND, 4.6, 200],
    ],
    afloat: [['rock', -18.4, -0.3, -6, 0, 1, 1.7]],
  },
  // A long bar of bare sand, bent like a wing.
  'gullwing-bar': {
    walkways: [],
    lamps: [['lantern-post', 1.8, SAND, 0.6]],
    things: [
      ['landing-bell', 0, SAND, 2.4],
      ['touch-gull-vane', -8.1, SAND, -2.7, 25],
      ['driftwood', -9.4, SAND, 0.4, 20],
      ['driftwood', 12.6, SAND, 1.0, -35, 1],
      ['driftwood', -21.4, SAND, 5.0, 60, 1],
      ['wreck-mast', 5.6, SAND, -3.0, 100, 0, 0.8],
      // A door without a house. What is behind it is in `insides/tidyFlat.ts`.
      ['bar-door', BAR_DOOR.x, SAND, BAR_DOOR.z, 0],
      ['shells', -5.4, SAND, -2.6, 0],
      ['shells', 8.2, SAND, 2.6, 80, 1],
      ['shells', 21.4, SAND, 5.0, 30],
      ['shells', -16.8, SAND, -0.6, 140, 1],
      ['rock', -13.4, SAND, -1.6, 0, 0],
      ['rock', 17.6, SAND, 1.4, 50, 2],
      // The other foot (`the-other-foot` in quests.ts), as long as the one full of rain on Coral Steps.
      ['giant-footprint', -11, SAND, 2.5, -80, 0, 1.65],
      // Something has been across here, and into the sea again.
      ['dawdler-tracks', 15.6, SAND, -0.4, 8],
      ['gull', -3.2, SAND, 0.4, 30],
      ['gull', -4.4, SAND, 1.6, 110],
      ['gull', 10.2, SAND, -1.6, -60],
      ['gull', 23.6, SAND, 5.6, 170],
      ['gull', -24.6, SAND, 6.0, 80],
    ],
    afloat: [
      ['buoy', 6, 0, 15],
      ['rock', -31.5, -0.3, 2, 0, 3, 1.5],
    ],
  },
};

const placeOf = (id: string): SeaPlace => {
  const place = [...SEA.places, ...OFF_CHART].find((one) => one.id === id);
  if (!place) throw new Error(`The islet ${id} has no place in the sea`);
  return place;
};

/** An islet as it stands in the sea, or one part of a place too large to be drawn whole. */
export interface Islet {
  id: string;
  /** The model group its ground and buildings are in, loaded when a player comes near. */
  pack: string;
  /** For a part: the place it is of, and the ground it covers in the sea, from corner to corner. */
  part?: { of: string; box: PlacePart['box'] };
  /** What is heard there now and then. */
  sounds?: readonly PlaceSound[];
  ground: readonly Placement[];
  /** Ground tall enough to cast shadows, and ground with grass all over it, where it has any. */
  cliffs?: readonly Placement[];
  lawn?: readonly Placement[];
  walkways: readonly Placement[];
  lamps: readonly Placement[];
  things: readonly Placement[];
  afloat: readonly Placement[];
  land: Readonly<Record<string, readonly Corner[]>>;
  walls: readonly (readonly Corner[])[];
  waters: IslandMap['waters'];
  /** Water lying on the land, over the sea, and falling from one level to the next. */
  pools?: readonly Pool[];
  /** Its raised ground and how high it is, the highest first. */
  terraces?: IslandMap['terraces'];
  falls?: readonly Fall[];
  /** Ways on it that come and go. */
  ways?: readonly Way[];
  /** For a room of an inside: its walls by the way they face, with what hangs on them. */
  sides?: readonly RoomSide[];
  /** For a room of isles: those that go up and down with all that stands on them, and the model of the ground of each. */
  lifts?: readonly { id: string; ground: string; outline: readonly Corner[] }[];
  /** It is a hall that boats sail about in: its walls hold them (`candlemouth.ts`). */
  basin?: { x: number; z: number; radius: number; outline: readonly Corner[] };
  /** Outlines round it where there is no water, whatever else lies about. */
  dry?: IslandMap['stillWaters'];
  /** What stands on it gives way to a player behind it or under it (`apps/client/src/render/giveWay.ts`). */
  givesWay?: true;
  /** Where light falls on it that is not a lamp's, as from its water. */
  shines?: readonly { x: number; y: number; z: number; color: number }[];
}

/** The surface of a pool. */
export interface Pool {
  outline: readonly Corner[];
  /** Its height above the sea, in metres. */
  y: number;
  /** Fed by a warm spring: tinted, with steam over it. */
  warm: boolean;
  /** So still that it mirrors the sky: the page draws it apart from every other pool (`skyglass`). */
  still?: true;
  /** It rises and sinks, so the page draws it apart as well (`apps/client/src/bellows`). `y` is its highest. */
  moves?: true;
  /** Gone while the spirit bell rings, with a floor under it: the page draws it apart (`apps/client/src/fen/Drained.ts`). */
  drains?: true;
  /** Another water for each dream, and drawn by that (`apps/client/src/caldera/DreamShow.ts`). */
  dreamt?: true;
  /** Cloud and not water: its model draws all of it, and the page only what drifts (`kitehook`). */
  cloud?: true;
  /** Which water it is and whose. The pools of Coral Steps, if left out. */
  habitat?: string;
  area?: AreaId;
  /** It is not always there: what draws it is the page's own (`apps/client/src/isles`). */
  comesAndGoes?: true;
  /** What it is, if not water. It is drawn, walked round and fished by that. */
  liquid?: 'lava';
  /** It is a lamp to the room it is in: the colour at its rim, over its depth, and of what moves on it. */
  glow?: { rim: number; deep: number; light: number };
  /** It shines with this colour after dark (`apps/client/src/water/DuskPools.ts`). */
  dusk?: number;
  /** The middle of a stream, from its spring to its mouth. Water that stands still has none. */
  flow?: readonly Corner[];
}

function islet(id: IsletId): Islet {
  const { x, z } = placeOf(id);
  const rows = ISLET_ROWS[id];
  const shape = shapes[id] as unknown as {
    land: Record<string, Corner[]>;
    walls: Corner[][];
    waters: { habitat: string; outline: Corner[] }[];
  };
  const placed = (list: readonly Row[]): Placement[] =>
    placements(list).map((spot) => ({ ...spot, x: spot.x + x, z: spot.z + z }));
  const line = (corners: readonly Corner[]): Corner[] =>
    corners.map(([cx, cz]) => [cx + x, cz + z] as const);
  return {
    id,
    pack: `islet-${id}`,
    ground: placed([[`isle-${id}`, 0, 0, 0]]),
    walkways: placed(rows.walkways),
    lamps: placed(rows.lamps),
    things: placed(rows.things),
    afloat: placed(rows.afloat),
    land: Object.fromEntries(
      Object.entries(shape.land).map(([name, outline]) => [name, line(outline)]),
    ),
    walls: shape.walls.map(line),
    waters: shape.waters.map(({ habitat, outline }) => ({
      habitat,
      area: 'open-sea',
      outline: line(outline),
    })),
  };
}

/** What is in a pool, if not water: its habitat says so. */
function liquidIn(area?: AreaId, habitat?: string): { liquid?: 'lava' } {
  const found = AREAS.find(({ id }) => id === area)?.habitats.find(({ id }) => id === habitat);
  return found?.liquid ? { liquid: found.liquid } : {};
}

/** A big island, which is written in a file of its own and is far more than an islet. */
interface BigIsland {
  id: string;
  /** Whose waters are round it: its own, if left out. */
  area?: AreaId;
  shore: readonly Row[];
  cliffs: readonly Row[];
  lawn: readonly Row[];
  walkways: readonly Placement[];
  lamps: readonly Placement[];
  things: readonly Placement[];
  afloat: readonly Placement[];
  land: Readonly<Record<string, readonly Corner[]>>;
  walls: readonly (readonly Corner[])[];
  waters: readonly { habitat: string; outline: readonly Corner[] }[];
  terraces?: NonNullable<IslandMap['terraces']>;
  pools?: readonly Pool[];
  falls?: readonly Fall[];
  ways?: readonly Way[];
  givesWay?: true;
}

/** A big island as it stands in the sea. Its waters are its own area's. */
function bigIsland(island: BigIsland, { x, z } = placeOf(island.id)): Islet {
  const move = <T extends { x: number; z: number }>(list: readonly T[]): T[] =>
    list.map((spot) => ({ ...spot, x: spot.x + x, z: spot.z + z }));
  const line = (corners: readonly Corner[]): Corner[] =>
    corners.map(([cx, cz]) => [cx + x, cz + z] as const);
  const { id, shore, cliffs, lawn, walkways, lamps, things, afloat } = island;
  const { terraces, pools, falls, ways } = island;
  return {
    id,
    pack: `islet-${id}`,
    ground: move(placements(shore)),
    cliffs: move(placements(cliffs)),
    lawn: move(placements(lawn)),
    walkways: move(walkways),
    lamps: move(lamps),
    things: move(things),
    afloat: move(afloat),
    land: Object.fromEntries(
      Object.entries(island.land).map(([name, outline]) => [name, line(outline)]),
    ),
    walls: island.walls.map(line),
    waters: island.waters.map(({ habitat, outline }) => ({
      habitat,
      area: island.area ?? (id as AreaId),
      outline: line(outline),
    })),
    ...(terraces && {
      terraces: terraces.map(({ y, outline }) => ({ y, outline: line(outline) })),
    }),
    ...(pools && {
      pools: pools.map((pool) => ({
        ...pool,
        outline: line(pool.outline),
        ...liquidIn(pool.area, pool.habitat),
        ...(pool.flow && { flow: line(pool.flow) }),
      })),
    }),
    ...(falls && { falls: move(falls) }),
    ...(island.givesWay && { givesWay: true }),
    ...(ways && {
      ways: ways.map((way) => ({
        ...way,
        walkways: move(way.walkways),
        ...(way.walls && { walls: way.walls.map(line) }),
      })),
    }),
  };
}

/** A small place as it stands in the sea (`places/`). */
const smallPlace = (place: Omit<PlaceData, 'dock'>): Islet =>
  bigIsland(groundOf(place, place.sea.id, place.area));

/** The parts of a large place as they stand in the sea, each by itself. */
const largePlace = ({ sea, area, parts }: LargePlaceData): Islet[] =>
  parts.map((part) => {
    const [minX, minZ, maxX, maxZ] = part.box;
    return {
      ...bigIsland(groundOf(part, `${sea.id}/${part.id}`, area), sea),
      pack: `islet-${sea.id}-${part.id}`,
      part: { of: sea.id, box: [minX + sea.x, minZ + sea.z, maxX + sea.x, maxZ + sea.z] },
      ...(part.sounds && {
        sounds: part.sounds.map((one) => ({ ...one, x: one.x + sea.x, z: one.z + sea.z })),
      }),
    };
  });

function groundOf(ground: GroundData, id: string, area: AreaId): BigIsland {
  const { shore, land, waters } = ground;
  const { cliffs = [], lawn = [], walls = [], terraces, ways, pools, falls } = ground;
  return {
    id,
    area,
    shore,
    cliffs,
    lawn,
    walkways: placements(ground.walkways ?? []),
    lamps: placements(ground.lamps ?? []),
    things: placements(ground.things),
    afloat: placements(ground.afloat ?? []),
    land,
    walls,
    waters,
    ...(terraces && { terraces }),
    ...(ways && { ways }),
    ...(pools && { pools: pools.map((pool) => ({ area, ...pool, warm: false })) }),
    ...(falls && { falls }),
    ...(ground.givesWay && { givesWay: true }),
  };
}

/** The stone bowls that rain fills (`fleeting.ts`), each on an island that has been there for longer. */
function withBowls(islet: Islet): Islet {
  const { bowls, habitat, area, inner, tall } = FLEETING.bowls;
  const own = bowls.filter(({ place }) => place === islet.id);
  if (own.length === 0) return islet;
  return {
    ...islet,
    things: [
      ...islet.things,
      ...own.map(({ x, z, base }) => ({
        model: 'bit-rain-bowl',
        x,
        y: base,
        z,
        turn: 0,
        variant: 0,
        scale: 1,
      })),
    ],
    pools: [
      ...(islet.pools ?? []),
      ...own.map(({ x, z, base }) => ({
        outline: Array.from({ length: 8 }, (_, i): Corner => {
          const a = ((i + 0.5) / 8) * Math.PI * 2;
          return [x + inner * Math.sin(a), z + inner * Math.cos(a)];
        }),
        y: base + tall,
        warm: false,
        area,
        habitat,
        comesAndGoes: true as const,
      })),
    ],
  };
}

const EVERY: readonly Islet[] = [
  ...(Object.keys(shapes) as IsletId[]).map(islet),
  bigIsland(CORAL_STEPS),
  bigIsland(MISTMERE_FEN),
  bigIsland(EMBERJAW_CALDERA),
  ...SMALL_PLACES.map(smallPlace),
  ...LARGE_PLACES.flatMap(largePlace),
  // On no chart, so after everything that is.
  bigIsland(ROOM_BELOW_ISLAND),
  smallPlace(LOW_HOLD),
  ...INSIDE_ROOMS.map(roomPlace),
  smallPlace(BELLOWS),
];
/** The landing of each place in its own make, and its bell (`landings.ts`). */
const withLanding = (islet: Islet): Islet => {
  const own = (spots: readonly Placement[]) => spots.map((spot) => ownLanding(islet.id, spot));
  return { ...islet, walkways: own(islet.walkways), things: own(islet.things) };
};
export const ISLETS: readonly Islet[] = EVERY.map(withBowls).map(withLanding);

/** Models only islets have that stand in a player's way, as `BLOCKING` for Lanternquay. */
export const ISLET_BLOCKING: Readonly<Record<string, number>> = {
  'landing-bell': 0.7,
  ...LANDING_BLOCKING,
  'touch-gull-vane': 0.9,
  'touch-kettle-sign': 0.9,
  'pedlar-hut': 1,
  'sea-stack': 0.8,
  'tide-shrine': 1,
  'shrine-way': 1,
  'wreck-ribs': 0.8,
  'wreck-mast': 0.8,
  'wreck-bow': 0.9,
  'wreck-hatch': 0.8,
  driftwood: 0.6,
  'bar-door': 1,
  ...KIT_BLOCKING,
  ...CORAL_STEPS_BLOCKING,
  ...MISTMERE_FEN_BLOCKING,
  ...EMBERJAW_BLOCKING,
  ...ROOM_BELOW_BLOCKING,
  ...Object.assign(
    {},
    ...[...SMALL_PLACES, LOW_HOLD, BELLOWS, ...LARGE_PLACES.flatMap(({ parts }) => parts)].map(
      ({ blocking = {} }) => blocking,
    ),
  ),
  ...Object.assign({}, ...INSIDE_ROOMS.map(({ room: { blocking = {} } }) => blocking)),
};
