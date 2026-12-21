import {
  AFLOAT,
  BUILDINGS,
  GREEN,
  LAMPS,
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
import { buildTufts, GRASS, REEDS, scatter } from './Tufts';

/**
 * The demo scene: a corner of Lanternquay. Every solid thing in it is a model
 * from the library, built in Blender, and `dockLayout.ts` says where each one
 * stands. This file puts them in the world and grows grass and reeds on the
 * ground.
 */

const GRASS_TUFTS = 900;
const REED_CLUMPS = 11;
const REEDS_PER_CLUMP = 6;
/** The most lamps that shine on the ground. The quality level may use fewer. */
const MOST_LIGHTS = 8;
/** How much of the box a tree, bush or rock fits in counts as ground it stands on. */
const PLANT_FOOTPRINT = 0.4;
/** The box the island fits in, for scattering plants: x, then z. */
const ISLAND = { minX: -12, maxX: 10, minZ: -11, maxZ: 8 };

/** Grass over the green ground, and clumps of reeds along the waterline. */
function buildPlants(
  scene: THREE.Scene,
  green: readonly THREE.Object3D[],
  shore: readonly THREE.Object3D[],
  taken: (x: number, z: number) => boolean,
  wind: Wind,
  random: () => number,
): THREE.InstancedMesh[] {
  const grassSpots = scatter({
    surfaces: green,
    taken,
    count: GRASS_TUFTS,
    sample: () => [
      ISLAND.minX + random() * (ISLAND.maxX - ISLAND.minX),
      ISLAND.minZ + random() * (ISLAND.maxZ - ISLAND.minZ),
    ],
    minUp: 0.9,
  });

  // Reeds grow in clumps where the beach meets the sea. Each clump starts
  // from a place on the waterline, found by walking in from the open sea.
  const reach = Math.max(ISLAND.maxX - ISLAND.minX, ISLAND.maxZ - ISLAND.minZ);
  const waterline = scatter({
    surfaces: shore,
    taken,
    count: REED_CLUMPS,
    sample: () => {
      const angle = random() * Math.PI * 2;
      const distance = reach * (0.35 + random() * 0.4);
      return [-1 + Math.cos(angle) * distance, -1.5 + Math.sin(angle) * distance];
    },
    minUp: 0.5,
    minY: -0.25,
    maxY: 0.15,
  });
  const reedSpots =
    waterline.length === 0
      ? []
      : scatter({
          surfaces: shore,
          taken,
          count: waterline.length * REEDS_PER_CLUMP,
          sample: () => {
            const clump = waterline[Math.floor(random() * waterline.length)];
            return [
              (clump?.x ?? 0) + (random() - 0.5) * 1.6,
              (clump?.z ?? 0) + (random() - 0.5) * 1.6,
            ];
          },
          minUp: 0.5,
          // Only at the waterline: feet just wet, or just dry.
          minY: -0.3,
          maxY: 0.2,
        });

  // The plants are added last so that they do not block each other's spots.
  const grass = buildTufts(grassSpots, GRASS, wind, random);
  const reeds = buildTufts(reedSpots, REEDS, wind, random);
  reeds.castShadow = true;
  scene.add(grass, reeds);
  return [grass, reeds];
}

export interface DockScene {
  scene: THREE.Scene;
  /** The lantern lights and how brightly they burn. The sky turns them up at dusk. */
  lamps: Lamps;
  /** Grass and reeds. Each is scattered in random order, so drawing fewer thins it evenly. */
  plants: THREE.InstancedMesh[];
  /** What the character can stand on: the land, the dock, the quay and steps. */
  ground: THREE.Object3D[];
}

export function buildDockScene(wind: Wind, lampLevel: LampLevel, models: ModelLibrary): DockScene {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(PALETTE.deepWater);
  const random = createRandom(7);

  const shore = models.place(SHORE);
  const green = models.place(GREEN);
  const walkways = models.place(WALKWAYS);
  // The lamps come first, so that their lights are first in the list.
  const rest = models.place([...LAMPS, ...BUILDINGS, ...PROPS, ...PATHS, ...NATURE, ...AFLOAT]);
  scene.add(shore.group, green.group, walkways.group, rest.group);

  const lights = rest.lights.slice(0, MOST_LIGHTS).map((spot) => {
    const light = new THREE.PointLight();
    light.position.copy(spot);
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
    shore.group.children,
    taken,
    wind,
    random,
  );

  return {
    scene,
    lamps: { lights, level: lampLevel },
    plants,
    ground: [shore.group, green.group, walkways.group],
  };
}
