import * as THREE from 'three/webgpu';
import type { ModelLibrary } from '../models/ModelLibrary';
import { PALETTE } from '../models/palette';
import { faceted, toon } from '../render/toon';
import type { LampLevel, Lamps } from '../sky/lamps';

/**
 * Every model in the catalogue, stood in rows on a lawn, for looking them
 * over through the game's own camera and lighting: `?gallery` in the address.
 * Models that belong in the sea float in a row off the lawn's edge.
 */

/** The lawn's top, level with the dock's deck so the character stands on it. */
const GROUND = 0.8;
/** How wide a row may grow before the next model starts a new one, in metres. */
const ROW_WIDTH = 26;
/** Space left between models, and between rows. */
const GAP = 2;
/** How many lamp lights the gallery makes. Each one costs every surface a little. */
const MOST_LIGHTS = 4;

export interface GalleryLabel {
  text: string;
  position: THREE.Vector3;
}

export interface GalleryScene {
  scene: THREE.Scene;
  lamps: Lamps;
  plants: THREE.InstancedMesh[];
  /** A name for each model, and where it stands. */
  labels: GalleryLabel[];
  /** Where the character starts. */
  start: THREE.Vector3;
}

export function buildGalleryScene(models: ModelLibrary, lampLevel: LampLevel): GalleryScene {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(PALETTE.deepWater);
  const labels: GalleryLabel[] = [];
  const lights: THREE.PointLight[] = [];

  // Work out where everything stands first, so the lawn can be made to fit.
  interface Spot {
    name: string;
    variant: number;
    x: number;
    z: number;
    y: number;
  }
  const spots: Spot[] = [];
  let z = 0;
  let landEnd = 0;
  const place = (sits: 'ground' | 'water'): void => {
    let x = -ROW_WIDTH / 2;
    let rowDepth = 0;
    let group = '';
    for (const entry of models.catalog.models) {
      // Pieces of land are far too large for a row; they are seen in the dock scene.
      // Character parts hang from a joint and house fronts on a wall; here they stand on the ground.
      const row = entry.sits === 'water' ? 'water' : 'ground';
      if (row !== sits || entry.group === 'terrain' || entry.name.startsWith('isle-')) continue;
      // Each group starts a row of its own.
      const newGroup = entry.group !== group && group !== '';
      group = entry.group;
      entry.variants.forEach((version, variant) => {
        const width = version.max[0] - version.min[0];
        const depth = version.max[2] - version.min[2];
        if (newGroup && variant === 0 ? x > -ROW_WIDTH / 2 : x + width > ROW_WIDTH / 2) {
          x = -ROW_WIDTH / 2;
          z += rowDepth + GAP * 2;
          rowDepth = 0;
        }
        spots.push({
          name: entry.name,
          variant,
          x: x - version.min[0],
          z: z - version.min[2],
          y: entry.sits === 'joint' ? GROUND - version.min[1] : sits === 'ground' ? GROUND : 0,
        });
        labels.push({
          text:
            (entry.variants.length > 1 ? `${entry.name} ${variant + 1}` : entry.name) +
            `\n${version.triangles}`,
          position: new THREE.Vector3(
            x + width / 2,
            sits === 'ground' ? GROUND : 0.4,
            z + depth + 0.3,
          ),
        });
        x += width + GAP;
        rowDepth = Math.max(rowDepth, depth);
      });
    }
    z += rowDepth + GAP * 2;
  };
  place('ground');
  landEnd = z + 1;
  z = landEnd + 2.5;
  place('water');

  const slab = (
    width: number,
    height: number,
    depth: number,
    paint: number,
    x: number,
    top: number,
    centreZ: number,
  ): void => {
    const mesh = new THREE.Mesh(faceted(new THREE.BoxGeometry(width, height, depth)), toon(paint));
    mesh.position.set(x, top - height / 2, centreZ);
    mesh.receiveShadow = true;
    scene.add(mesh);
  };
  const lawnStart = -5;
  slab(
    ROW_WIDTH + 12,
    2.4,
    landEnd - lawnStart,
    PALETTE.grass,
    0,
    GROUND,
    (landEnd + lawnStart) / 2,
  );
  slab(ROW_WIDTH + 80, 1, z + 80, PALETTE.seabed, 0, -1.8, z / 2);

  for (const spot of spots) {
    const object = models.spawn(spot.name, spot.variant);
    object.position.set(spot.x, spot.y, spot.z);
    scene.add(object);
    const version = models.entry(spot.name).variants[spot.variant];
    for (const [x, y, lightZ] of version?.lights ?? []) {
      if (lights.length >= MOST_LIGHTS) break;
      const light = new THREE.PointLight();
      light.position.set(spot.x + x, spot.y + y, spot.z + lightZ);
      scene.add(light);
      lights.push(light);
    }
  }

  return {
    scene,
    lamps: { lights, level: lampLevel, spots: [] },
    plants: [],
    labels,
    start: new THREE.Vector3(0, GROUND, -2.5),
  };
}
