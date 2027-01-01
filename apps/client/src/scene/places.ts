import { type Corner, DISTRICTS, INSIDE_ROOMS, QUARTERS, SEA } from '@fishly/content';
import {
  AFLOAT,
  BUILDINGS,
  CLIFF,
  CLIFF_FACES,
  type Fall,
  GREEN,
  ISLETS,
  type Islet,
  LAMPS,
  LANTERNQUAY_MAP,
  LAWN,
  NATURE,
  PATHS,
  type Pool,
  PROPS,
  type RoomSide,
  SHORE,
  WALKWAYS,
} from '@fishly/content/lanternquay';
import { inside, placeAt } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import { housesOf, type Shape } from '../behind/group';
import type { HouseParts } from '../behind/Houses';
import { forget, seenThrough } from '../behind/Loose';
import { seasonPaint } from '../longwhile/SeasonPaint';
import { footprints } from '../models/footprint';
import type { ModelLibrary, Placed, Placement, Span } from '../models/ModelLibrary';
import { isGrowth, type Thicket } from '../models/Thicket';
import { tuftsAt } from '../quarterholm/seasons';
import { CAMERA_PITCH } from '../render/CameraRig';
import { UNMIRRORED } from '../render/mirror';
import type { LampSpot } from '../sky/lamps';
import { createRandom } from '../util/random';
import { poolLevel } from '../water/level';
import { buildPools } from '../water/Pools';
import type { Wind } from '../wind/Wind';
import { byCell, CELL, type Cell, surfacesByCell } from './cells';
import { neverMirrored } from './mirrored';
import { buildTufts, GRASS, REEDS, scatter } from './Tufts';

/**
 * One place in the sea, an island or an islet, put together from its lists in
 * `packages/content/src/maps`. Every solid thing in it is a model from the
 * library, built in Blender. This file joins them cell by cell, so that only
 * what is near the camera is drawn, and grows grass and reeds on the ground.
 *
 * It does so a step at a time, so that a place can be built while a player
 * sails up to it without a frame being missed.
 */

/** Grass tufts tried for each square metre of a place's box. */
const GRASS_PER_SQUARE_METRE = 2.15;
/** One clump of reeds for about this many metres of shoreline. */
const SHORE_PER_REED_CLUMP = 9;
const REEDS_PER_CLUMP = 6;
/** How much of the box a tree, bush or rock fits in counts as ground it stands on. */
const PLANT_FOOTPRINT = 0.4;

/**
 * What lies flat in the ground: its shadow would fall under itself, and no water
 * sees it. So it is drawn once, where all else is drawn again for the shadows
 * and for the mirrored picture. A village has hundreds of these stones.
 */
const FLAT: ReadonlySet<string> = new Set([
  'flagstone',
  'cobbles',
  'district-paving',
  'yard-floor',
  // Blades and small flowers, whose shadows are thinner than a pixel.
  'grace-meadow',
  'grace-grass',
  'dusk-bloom',
  'dusk-tuft',
  'nod-tuft',
  'nod-shell',
]);
/** Land that one walks under: the shell of the great dome of Gracefall, whose ribs are its second variant, and the arches in the sea off Highlorn. */
const OVERHEAD = [
  'isle-arch-span',
  'while-tower',
  'flint-cone',
  'flint-arch',
  'nod-rock',
  'nod-moon',
  'gl-arch',
  'gl-spout',
  'cave-arch',
  'glow-cross',
  'dusk-dome',
  'dusk-castle',
  'dusk-needle',
  'dusk-gatehouse',
  'dusk-bones',
  'while-gate',
  'while-pendulum-hall',
  'while-covered-bridge',
  'while-ice-arch',
  'while-great-bowls',
];
const isOverhead = ({ model, variant }: Placement): boolean =>
  (model === 'grace-dome' && variant === 0) || OVERHEAD.includes(model);

/** What has more leaves than this share of it is a tree, and no house with ivy on it. */
const LEAFY = 0.4;
/** Trees whose crown is a model of its own. */
const TREE = /(^|-)(tree|trunk)(-|$)/;

/** What a place is made of. */
export interface PlaceParts {
  /** Its id in the sea (`SEA.places`). */
  id: string;
  /** The model file only this place uses, if it has one, fetched when it is first needed. */
  pack?: string;
  /** For one part of a place too large to be drawn whole: which place, and the ground it covers. */
  part?: NonNullable<Islet['part']>;
  /** What is heard on it now and then. */
  sounds?: NonNullable<Islet['sounds']>;
  /** Land too flat to cast a shadow worth drawing. */
  shore: readonly Placement[];
  /** Land that casts shadows. */
  cliffs: readonly Placement[];
  /** Land with grass all over it. */
  lawn: readonly Placement[];
  /** Grass also grows on the shore and the cliffs above this height. */
  grassAbove?: number;
  /** The colours of the grass at a spot, if it has its own, or nothing where none grows. */
  tuftsAt?: (x: number, z: number) => readonly number[] | undefined;
  /** It is painted for spring, and wears the season of each quarter (`longwhile/SeasonPaint.ts`). */
  dresses?: true;
  /** The side of a patch of grass that is drawn or left out as one, if less than a cell (`CELL`), in metres. */
  grassPatch?: number;
  /** Reeds grow along this waterline. */
  reeds?: readonly Corner[];
  /** Docks, steps and bridges. */
  walkways: readonly Placement[];
  /** Everything else that stands on it, where no grass grows. */
  things: readonly Placement[];
  afloat: readonly Placement[];
  land: Readonly<Record<string, readonly Corner[]>>;
  /** Its raised ground, and the ways of a big island with its first part: for the maps. */
  terraces?: Islet['terraces'];
  roads?: Islet['roads'];
  /** Water lying on the land, and falling from one level to the next. */
  pools?: readonly Pool[];
  falls?: readonly Fall[];
  /** For a room of an inside: its walls by the way they face, and where its water shines from. */
  sides?: readonly RoomSide[];
  shines?: Islet['shines'];
  /** Another file it takes models from: that of the island it is under. */
  alsoPack?: string;
  /** It paints the light of its lamps on the ground itself, so no light is moved to them. */
  paintsLamps?: boolean;
  /** Which of its things no water can mirror, by where they stand and how high over the sea their tops are. */
  unmirrored?: (x: number, z: number, top: number) => boolean;
  /** Its leaves are brushed aside by whoever walks through them (`render/brush.ts`). */
  givesWay?: boolean;
}

const LANTERNQUAY: PlaceParts = {
  id: 'lanternquay',
  shore: SHORE,
  cliffs: CLIFF_FACES,
  lawn: GREEN,
  // The tops of the cliffs are part of the shore, above everything else on it.
  grassAbove: CLIFF - 0.1,
  // Most of it is lawn, and half the tufts of whole cells would lie off the screen.
  grassPatch: 20,
  reeds: LANTERNQUAY_MAP.land.sand ?? [],
  walkways: WALKWAYS,
  things: [...LAMPS, ...BUILDINGS, ...PROPS, ...PATHS, ...NATURE],
  afloat: AFLOAT,
  land: LANTERNQUAY_MAP.land,
  unmirrored: neverMirrored(
    Object.values(LANTERNQUAY_MAP.land),
    LANTERNQUAY_MAP.waters
      .filter(({ habitat }) => habitat === 'pond')
      .map(({ outline }) => outline),
    1 / Math.tan(CAMERA_PITCH),
  ),
};

/** The file of the island that a room is under, whose things may stand in it as well. */
const packAround = (roomId: string): { alsoPack?: string } => {
  // The head house of the Quiet Hands has the same stalls as its branch in Undersold.
  if (roomId === 'blind-market') return { alsoPack: 'inside-undersold' };
  const island = INSIDE_ROOMS.find(({ room }) => room.id === roomId)?.inside.of;
  // Home has none of its own: what stands on it is loaded with the page.
  if (island === LANTERNQUAY.id) return {};
  // A big island made of old small places has a file for each of its parts (`SeaScene.packsOf`).
  if (DISTRICTS.some(({ of }) => of === island)) return {};
  // Of the crown each part has a file, and there is none of the whole but its town's.
  return { alsoPack: island === 'stormcrown-isles' ? 'place-stormcrown' : `islet-${island}` };
};

/** What stands on ground that goes up and down is drawn by what moves it (`dangles/DanglesShow.ts`). */
function withoutLifts(islet: Islet): Islet {
  const { lifts } = islet;
  if (!lifts) return islet;
  const stays = ({ model, x, z }: Placement): boolean =>
    !lifts.some(({ ground, outline }) => model === ground || inside(outline, x, z));
  return {
    ...islet,
    ground: islet.ground.filter(({ model }) => !lifts.some(({ ground }) => ground === model)),
    lamps: islet.lamps.filter(stays),
    things: islet.things.filter(stays),
  };
}

/** An islet's ground is one low model, with grass on it only if it has a lawn. */
export const isletParts = (islet: Islet): PlaceParts => partsOf(withoutLifts(islet));
const partsOf = (islet: Islet): PlaceParts => ({
  id: islet.id,
  // A part may be made of the models of any file: which ones follows from what stands on it.
  ...(islet.part ? { part: islet.part } : { pack: islet.pack }),
  ...(islet.sounds && { sounds: islet.sounds }),
  shore: islet.ground,
  cliffs: islet.cliffs ?? [],
  lawn: islet.lawn ?? [],
  ...('lawn' in islet.land && { grassAbove: LAWN - 0.1 }),
  walkways: islet.walkways,
  things: [...islet.lamps, ...islet.things],
  afloat: islet.afloat,
  land: islet.land,
  ...(islet.terraces && { terraces: islet.terraces }),
  ...(islet.roads && { roads: islet.roads }),
  ...(islet.pools && { pools: islet.pools.filter(({ comesAndGoes }) => !comesAndGoes) }),
  ...(islet.falls && { falls: islet.falls }),
  ...(islet.sides && { sides: islet.sides, ...packAround(islet.id) }),
  ...(islet.shines && { shines: islet.shines }),
  ...(islet.givesWay && { givesWay: true }),
  ...(islet.id === 'mistmere-fen' && { paintsLamps: true }),
  ...(islet.part?.of === QUARTERS.place && { tuftsAt, dresses: true }),
});

/** Every place in the sea that can be drawn, home first. */
export const PLACES: readonly PlaceParts[] = [LANTERNQUAY, ...ISLETS.map(isletParts)];

/** Whether a spot is on a place with grass on it. */
export function grassAt(x: number, z: number): boolean {
  const id = placeAt(SEA, x, z)?.id;
  const place = PLACES.find(({ part, ...one }) =>
    part ? part.of === id && inBox(part.box, x, z) : one.id === id,
  );
  return place !== undefined && (place.lawn.length > 0 || place.grassAbove !== undefined);
}

const inBox = (
  [minX, minZ, maxX, maxZ]: NonNullable<PlaceParts['part']>['box'],
  x: number,
  z: number,
): boolean => x >= minX && x <= maxX && z >= minZ && z <= maxZ;

/** A place as it stands in the world. */
export interface BuiltPlace {
  /** All of it but the plants. */
  group: THREE.Group;
  /** Grass and reeds. Each is scattered in random order, so drawing fewer thins it evenly. */
  plants: readonly THREE.InstancedMesh[];
  /** The land the character stands on. */
  ground: readonly THREE.Object3D[];
  /** Docks, the quay, steps, stairs and bridges, which a wading player can climb onto. */
  decks: readonly THREE.Object3D[];
  /** Everything else, joined cell by cell. Only cells near the view cast shadows. */
  cells: readonly Cell[];
  /** Where its lamps shine from. None where the place paints its lamplight itself (`fen/LampMap.ts`). */
  spots: readonly LampSpot[];
  /** For a room of an inside: its walls, each to be left out while it stands before the camera. */
  sides: readonly { way: number; group: THREE.Group }[];
  /** Each house of it, with all that hangs on it: which triangles are its own (`behind/Houses.ts`). */
  houses: readonly HouseParts[];
}

/** What `housesOf` needs of a thing. Nothing for what is flat, or a plant of the kits, which is known by itself (`models/Thicket.ts`). */
function shapeOf(models: ModelLibrary, { model, variant = 0 }: Placement): Shape | undefined {
  if (isGrowth(model) || FLAT.has(model)) return undefined;
  const { sits, variants } = models.entry(model);
  const box = variants[variant % variants.length];
  if (!box) return undefined;
  const parts = models.partsOf(model, variant % variants.length);
  const corners = (some: typeof parts): number =>
    some.reduce((sum, { geometry }) => sum + geometry.getAttribute('position').count, 0);
  const leaves = corners(parts.filter(({ slot }) => slot === 'leaves'));
  return {
    min: box.min,
    max: box.max,
    onWall: sits === 'wall',
    isTree: leaves > corners(parts) * LEAFY || TREE.test(model),
  };
}

/** The box a thing fits in where it stands. */
function boxAbout(models: ModelLibrary, thing: Placement): THREE.Box3 {
  const { variants } = models.entry(thing.model);
  const { min, max } = variants[(thing.variant ?? 0) % variants.length] ?? {
    min: [0, 0, 0] as const,
    max: [0, 0, 0] as const,
  };
  const scale = thing.scale ?? 1;
  const matrix = new THREE.Matrix4().compose(
    new THREE.Vector3(thing.x, thing.y, thing.z),
    new THREE.Quaternion().setFromEuler(
      new THREE.Euler(0, thing.turn ?? 0, thing.lean ?? 0, 'YXZ'),
    ),
    new THREE.Vector3(scale, scale, scale),
  );
  return new THREE.Box3(new THREE.Vector3(...min), new THREE.Vector3(...max)).applyMatrix4(matrix);
}

/** The box a place's land fits in: x, then z. */
function boxOf(land: PlaceParts['land']): {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
} {
  const corners = Object.values(land).flat();
  return {
    minX: Math.min(...corners.map(([x]) => x)),
    maxX: Math.max(...corners.map(([x]) => x)),
    minZ: Math.min(...corners.map(([, z]) => z)),
    maxZ: Math.max(...corners.map(([, z]) => z)),
  };
}

/** Spots spread round an outline, `every` metres apart on average. */
function aroundOutline(
  outline: readonly (readonly [number, number])[],
  every: number,
  random: () => number,
): [number, number][] {
  const edges = outline.map((corner, i) => {
    const next = outline[(i + 1) % outline.length] ?? corner;
    return { from: corner, to: next, length: Math.hypot(next[0] - corner[0], next[1] - corner[1]) };
  });
  const whole = edges.reduce((sum, edge) => sum + edge.length, 0);
  const spots: [number, number][] = [];
  for (let k = 0; k < Math.round(whole / every); k++) {
    let along = random() * whole;
    for (const edge of edges) {
      if (along > edge.length) {
        along -= edge.length;
        continue;
      }
      const share = along / Math.max(edge.length, 1e-6);
      spots.push([
        edge.from[0] + (edge.to[0] - edge.from[0]) * share,
        edge.from[1] + (edge.to[1] - edge.from[1]) * share,
      ]);
      break;
    }
  }
  return spots;
}

/**
 * Grass over the green ground, and clumps of reeds along the waterline, in
 * one set of tufts per cell so that cells off screen are skipped.
 */
function* growPlants(
  place: PlaceParts,
  lawn: readonly THREE.Object3D[],
  shore: readonly THREE.Object3D[],
  models: ModelLibrary,
  wind: Wind,
): Generator<void, THREE.InstancedMesh[]> {
  const plants: THREE.InstancedMesh[] = [];
  const { grassAbove, reeds } = place;
  if (place.lawn.length === 0 && grassAbove === undefined && !reeds) return plants;
  const random = createRandom(7);
  // Nothing grows where something stands. A tree or a bush takes up much
  // less ground than it is wide, so grass comes up close to it.
  const taken = footprints(
    [...place.walkways, ...place.things],
    (name) => models.entry(name),
    (entry) => (entry.group === 'nature' ? PLANT_FOOTPRINT : 1),
  );
  const lawnAt = yield* surfacesByCell(lawn);
  const shoreAt = yield* surfacesByCell(shore);
  yield;
  const box = boxOf(place.land);
  const patch = place.grassPatch ?? CELL;
  const perPatch = Math.round(patch * patch * GRASS_PER_SQUARE_METRE);
  for (let x = Math.floor(box.minX / patch) * patch; x < box.maxX; x += patch) {
    for (let z = Math.floor(box.minZ / patch) * patch; z < box.maxZ; z += patch) {
      const grass = {
        taken,
        count: perPatch,
        // Each try counts, so a patch that is half sea gets half the grass.
        tries: perPatch,
        sample: () => [x + random() * patch, z + random() * patch] as const,
        minUp: 0.9,
      };
      const spots = yield* scatter({ ...grass, surfaces: lawnAt(x + 1, z + 1) });
      if (grassAbove !== undefined) {
        const above = { ...grass, surfaces: shoreAt(x + 1, z + 1), minY: grassAbove };
        spots.push(...(yield* scatter(above)));
      }
      // Nor in a puddle that lies on the grass.
      const { tuftsAt } = place;
      const dry = spots.filter(
        ({ x, z }) => poolLevel(x, z) === undefined && (!tuftsAt || tuftsAt(x, z)),
      );
      if (dry.length > 0) {
        const tufts = buildTufts(dry, GRASS, wind, random, tuftsAt);
        // Reeds stand in the water and are seen in it. Grass is behind the beach.
        tufts.layers.set(UNMIRRORED);
        plants.push(tufts);
      }
      yield;
    }
  }
  if (!reeds) return plants;

  // Reeds grow in clumps where the beach meets the sea, along the edge of the sand.
  const reedSpots: THREE.Vector3[] = [];
  const waterline: THREE.Vector3[] = [];
  for (const [cx, cz] of aroundOutline(reeds, SHORE_PER_REED_CLUMP, random)) {
    const clump = yield* scatter({
      surfaces: shoreAt(cx, cz),
      taken,
      count: 1,
      sample: () => [cx + (random() - 0.5) * 6, cz + (random() - 0.5) * 6],
      minUp: 0.5,
      minY: -0.25,
      maxY: 0.15,
    });
    waterline.push(...clump);
  }
  for (const clump of waterline) {
    const spots = yield* scatter({
      surfaces: shoreAt(clump.x, clump.z),
      taken,
      count: REEDS_PER_CLUMP,
      sample: () => [clump.x + (random() - 0.5) * 1.6, clump.z + (random() - 0.5) * 1.6],
      minUp: 0.5,
      // Only at the waterline: feet just wet, or just dry.
      minY: -0.3,
      maxY: 0.2,
    });
    reedSpots.push(...spots);
  }
  for (const spots of byCell(reedSpots).values()) {
    const tufts = buildTufts(spots, REEDS, wind, random);
    tufts.castShadow = true;
    plants.push(tufts);
  }
  return plants;
}

/**
 * Builds a place, a few milliseconds of work to each step. Its models have to
 * be loaded. `grown` are its plants from an earlier visit, which are slow to
 * grow and small to keep.
 */
export function* buildPlace(
  place: PlaceParts,
  models: ModelLibrary,
  wind: Wind,
  thicket: Thicket,
  grown?: readonly THREE.InstancedMesh[],
): Generator<void, BuiltPlace> {
  const group = new THREE.Group();
  group.name = place.id;
  const shore = yield* models.placeSlowly(place.shore);
  yield;
  // The flat shore would only shade itself, over the whole shadow box: the
  // cliffs, the green and the walkways cast the shadows that show.
  shore.group.traverse((part) => {
    part.castShadow = false;
  });
  const cliffs = yield* models.placeSlowly(place.cliffs.filter((one) => !isOverhead(one)));
  // These are no houses of a row: each turns see-through whatever else does.
  for (const one of place.cliffs.filter(isOverhead)) {
    const over = yield* models.placeSlowly([one]);
    over.group.name = one.model;
    group.add(over.group);
    seenThrough(over.group);
  }
  const lawn = yield* models.placeSlowly(place.lawn);
  const walkways = yield* models.placeSlowly(place.walkways);
  group.add(shore.group, cliffs.group, lawn.group, walkways.group);
  yield;
  // Everything else is joined cell by cell: one cell's things are drawn
  // together, and a cell off screen is not drawn at all.
  const spots: LampSpot[] = (place.shines ?? []).map(({ x, y, z, color }) =>
    Object.assign(new THREE.Vector3(x, y, z), { color }),
  );
  const cells: Cell[] = [];
  // But for the plants of the kits, which are drawn as copies of a few shapes.
  const stands = [...place.things, ...place.afloat];
  yield* thicket.plant(
    place.id,
    stands.filter(({ model }) => isGrowth(model)),
  );
  yield;
  // A house is known from its neighbours, to be seen through by itself.
  const grouped = housesOf(stands, (one) => shapeOf(models, one));
  const apart = new Set<Placement>(grouped.flatMap(({ things }) => things));
  const spans = new Map<Placement, Span[]>();
  const keep = (placed: Placed): void => {
    for (const [one, list] of placed.spans) spans.set(one, list);
  };
  for (const placements of byCell(stands.filter(({ model }) => FLAT.has(model))).values()) {
    const paving = yield* models.placeSlowly(placements, place.givesWay);
    paving.group.traverse((part) => {
      part.castShadow = false;
      part.layers.set(UNMIRRORED);
    });
    group.add(paving.group);
    yield;
  }
  const raised = stands.filter((one) => !isGrowth(one.model) && !FLAT.has(one.model));
  // Of a town most stands too far from any water to be mirrored in it: that is a shape of its own.
  const { unmirrored } = place;
  const isInland = ({ model, x, y, z, scale = 1 }: Placement): boolean =>
    unmirrored?.(x, z, y + (models.entry(model)?.variants[0]?.max[1] ?? 0) * scale) === true;
  const inland = unmirrored ? raised.filter(isInland) : [];
  const byWater = unmirrored ? raised.filter((one) => !inland.includes(one)) : raised;
  const joined = [byWater, inland].flatMap((things, i) =>
    [...byCell(things).values()].map((placements) => ({ placements, isMirrored: i === 0 })),
  );
  for (const { placements, isMirrored } of joined) {
    const cell = yield* models.placeSlowly(placements, place.givesWay, apart);
    keep(cell);
    if (!isMirrored) cell.group.traverse((part) => part.layers.set(UNMIRRORED));
    group.add(cell.group);
    if (!place.paintsLamps) spots.push(...cell.lights);
    cells.push({ group: cell.group, box: new THREE.Box3().setFromObject(cell.group) });
    yield;
  }
  const sides: BuiltPlace['sides'][number][] = [];
  for (const { way, things } of place.sides ?? []) {
    const side = yield* models.placeSlowly(things);
    // The light of a room comes from over its walls, which are not to shade it.
    side.group.traverse((part) => {
      part.castShadow = false;
    });
    group.add(side.group);
    spots.push(...side.lights);
    sides.push({ way, group: side.group });
    yield;
  }
  // What lies quite still is a mirror, and what moves goes up and down: both are drawn apart (`skyglass`, `bellows`).
  // Cloud is all its model's.
  // So is what the spirit bell empties (`fen/PastRooms.ts`), and what is dreamed (`caldera/DreamShow.ts`).
  const pools =
    place.pools?.filter(
      ({ still, moves, cloud, drains, dreamt }) => !still && !moves && !cloud && !drains && !dreamt,
    ) ?? [];
  if (pools.length > 0 || place.falls?.length) {
    group.add(yield* buildPools(pools, place.falls ?? []));
    yield;
  }
  if (place.dresses) yield* seasonPaint.dress(group);
  const land = [shore.group, cliffs.group, lawn.group];
  const plants =
    grown ??
    (yield* growPlants(
      place,
      lawn.group.children,
      [...shore.group.children, ...cliffs.group.children],
      models,
      wind,
    ));
  if (place.dresses) seasonPaint.dressPlants(plants);
  const houses = grouped.map(({ counts, things }) => ({
    counts,
    things: things.flatMap((thing) => {
      const own = spans.get(thing);
      return own ? [{ box: boxAbout(models, thing), spans: own }] : [];
    }),
  }));
  return { group, plants, ground: land, decks: [walkways.group], cells, spots, sides, houses };
}

/** Lets go of the plants of a place that are not to be kept any longer. */
export function clearPlants(plants: readonly THREE.InstancedMesh[]): void {
  for (const plant of plants) {
    plant.geometry.dispose();
    plant.dispose();
  }
}

/** Lets go of the shapes a place was joined into. Its models and plants are kept. */
export function clearPlace(built: BuiltPlace): void {
  forget(built.group);
  built.group.traverse((part) => {
    if (part instanceof THREE.Mesh) (part.geometry as THREE.BufferGeometry).dispose();
  });
}
