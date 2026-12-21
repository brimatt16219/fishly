import {
  AFLOAT,
  BUILDINGS,
  CLIFF,
  CLIFF_FACES,
  GREEN,
  LAMPS,
  LANTERNQUAY_MAP,
  NATURE,
  PATHS,
  PROPS,
  SHORE,
  WALKWAYS,
} from '@fishly/content/lanternquay';
import * as THREE from 'three/webgpu';
import { footprints } from '../models/footprint';
import type { ModelLibrary } from '../models/ModelLibrary';
import { PALETTE } from '../models/palette';
import type { LampLevel, Lamps } from '../sky/lamps';
import { createRandom } from '../util/random';
import type { Wind } from '../wind/Wind';
import { byCell, CELL, type Cell, surfacesByCell } from './cells';
import { buildTufts, GRASS, REEDS, scatter } from './Tufts';

/**
 * Lanternquay. Every solid thing in it is a model from the library, built in
 * Blender, and the layout in `@fishly/content/lanternquay` says where each
 * one stands. This file puts them in the world, cut into cells so that only
 * what is near the camera is drawn, and grows grass and reeds on the ground.
 */

/** Grass tufts tried for each square metre of the island's box. */
const GRASS_PER_SQUARE_METRE = 2.15;
/** One clump of reeds for about this many metres of shoreline. */
const SHORE_PER_REED_CLUMP = 9;
const REEDS_PER_CLUMP = 6;
/** The most lamps that shine on the ground at once. The quality level may use fewer. */
const MOST_LIGHTS = 8;
/** How much of the box a tree, bush or rock fits in counts as ground it stands on. */
const PLANT_FOOTPRINT = 0.4;

/** The box the island's land fits in: x, then z. */
function islandBox(): { minX: number; maxX: number; minZ: number; maxZ: number } {
  const corners = Object.values(LANTERNQUAY_MAP.land).flat();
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
function buildPlants(
  scene: THREE.Scene,
  green: readonly THREE.Object3D[],
  shore: readonly THREE.Object3D[],
  taken: (x: number, z: number) => boolean,
  wind: Wind,
  random: () => number,
): THREE.InstancedMesh[] {
  const greenAt = surfacesByCell(green);
  const shoreAt = surfacesByCell(shore);
  const box = islandBox();
  const plants: THREE.InstancedMesh[] = [];
  const perCell = Math.round(CELL * CELL * GRASS_PER_SQUARE_METRE);

  for (let x = Math.floor(box.minX / CELL) * CELL; x < box.maxX; x += CELL) {
    for (let z = Math.floor(box.minZ / CELL) * CELL; z < box.maxZ; z += CELL) {
      const surfaces = greenAt(x + 1, z + 1);
      const spots = scatter({
        surfaces,
        taken,
        count: perCell,
        // Each try counts, so a cell that is half sea gets half the grass.
        tries: perCell,
        sample: () => [x + random() * CELL, z + random() * CELL],
        minUp: 0.9,
      });
      // The tops of the cliffs are part of the shore, above everything else on it.
      const cliffTops = scatter({
        surfaces: shoreAt(x + 1, z + 1),
        taken,
        count: perCell,
        tries: perCell,
        sample: () => [x + random() * CELL, z + random() * CELL],
        minUp: 0.9,
        minY: CLIFF - 0.1,
      });
      spots.push(...cliffTops);
      if (spots.length > 0) plants.push(buildTufts(spots, GRASS, wind, random));
    }
  }

  // Reeds grow in clumps where the beach meets the sea, along the edge of the sand.
  const clumps = aroundOutline(LANTERNQUAY_MAP.land.sand ?? [], SHORE_PER_REED_CLUMP, random);
  const waterline = clumps.flatMap(([cx, cz]) =>
    scatter({
      surfaces: shoreAt(cx, cz),
      taken,
      count: 1,
      sample: () => [cx + (random() - 0.5) * 6, cz + (random() - 0.5) * 6],
      minUp: 0.5,
      minY: -0.25,
      maxY: 0.15,
    }),
  );
  const reedSpots = waterline.flatMap((clump) =>
    scatter({
      surfaces: shoreAt(clump.x, clump.z),
      taken,
      count: REEDS_PER_CLUMP,
      sample: () => [clump.x + (random() - 0.5) * 1.6, clump.z + (random() - 0.5) * 1.6],
      minUp: 0.5,
      // Only at the waterline: feet just wet, or just dry.
      minY: -0.3,
      maxY: 0.2,
    }),
  );
  for (const spots of byCell(reedSpots).values()) {
    const reeds = buildTufts(spots, REEDS, wind, random);
    reeds.castShadow = true;
    plants.push(reeds);
  }

  // The plants are added last so that they do not block each other's spots.
  scene.add(...plants);
  return plants;
}

export interface DockScene {
  scene: THREE.Scene;
  /** The lantern lights and how brightly they burn. The sky turns them up at dusk. */
  lamps: Lamps;
  /** Grass and reeds. Each is scattered in random order, so drawing fewer thins it evenly. */
  plants: THREE.InstancedMesh[];
  /** The land the character stands on: the shore, the cliffs and the green. */
  ground: THREE.Object3D[];
  /** Docks, the quay, steps, stairs and bridges, which a wading player can climb onto. */
  decks: THREE.Object3D[];
  /** Everything else, joined cell by cell. Only cells near the view cast shadows. */
  cells: Cell[];
}

export function buildDockScene(wind: Wind, lampLevel: LampLevel, models: ModelLibrary): DockScene {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(PALETTE.deepWater);
  const random = createRandom(7);

  const shore = models.place(SHORE);
  // The flat shore would only shade itself, over the whole shadow box: the
  // cliffs, the green and the walkways cast the shadows that show.
  shore.group.traverse((part) => {
    part.castShadow = false;
  });
  const cliffs = models.place(CLIFF_FACES);
  const green = models.place(GREEN);
  const walkways = models.place(WALKWAYS);
  scene.add(shore.group, cliffs.group, green.group, walkways.group);
  // Everything else is joined cell by cell: one cell's things are drawn
  // together, and a cell off screen is not drawn at all.
  const spots: THREE.Vector3[] = [];
  const cells: Cell[] = [];
  const things = [...LAMPS, ...BUILDINGS, ...PROPS, ...PATHS, ...NATURE, ...AFLOAT];
  for (const placements of byCell(things).values()) {
    const cell = models.place(placements);
    scene.add(cell.group);
    spots.push(...cell.lights);
    cells.push({ group: cell.group, box: new THREE.Box3().setFromObject(cell.group) });
  }

  // A few lights, moved to the lanterns nearest the player as they walk.
  const lights = Array.from({ length: Math.min(MOST_LIGHTS, spots.length) }, (_, index) => {
    const light = new THREE.PointLight();
    light.position.copy(spots[index] as THREE.Vector3);
    scene.add(light);
    return light;
  });

  // Nothing grows where something stands. A tree or a bush takes up much
  // less ground than it is wide, so grass comes up close to it.
  const standing = [...WALKWAYS, ...LAMPS, ...BUILDINGS, ...PROPS, ...PATHS, ...NATURE];
  const taken = footprints(
    standing,
    (name) => models.entry(name),
    (entry) => (entry.group === 'nature' ? PLANT_FOOTPRINT : 1),
  );
  const plants = buildPlants(
    scene,
    green.group.children,
    [...shore.group.children, ...cliffs.group.children],
    taken,
    wind,
    random,
  );

  return {
    scene,
    lamps: { lights, level: lampLevel, spots },
    plants,
    ground: [shore.group, cliffs.group, green.group],
    decks: [walkways.group],
    cells,
  };
}
