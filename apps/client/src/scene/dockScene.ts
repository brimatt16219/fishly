import { color, mix, modelPosition, positionLocal, vec3 } from 'three/tsl';
import * as THREE from 'three/webgpu';
import type { ModelLibrary } from '../models/ModelLibrary';
import { PALETTE } from '../models/palette';
import { glows } from '../render/glow';
import { faceted, ToonMaterial, toon } from '../render/toon';
import type { LampLevel, Lamps } from '../sky/lamps';
import { createRandom } from '../util/random';
import type { Wind } from '../wind/Wind';
import { buildTufts, GRASS, REEDS, scatter } from './Tufts';

/**
 * A stand-in dock for testing the look. Most of it is still simple shapes
 * made here, to be replaced by models from the library; it exists to exercise
 * outlines, lighting and shadows from every camera angle.
 */

const GRASS_TUFTS = 650;
const REED_CLUMPS = 9;
const REEDS_PER_CLUMP = 6;

function add(
  parent: THREE.Object3D,
  geometry: THREE.BufferGeometry,
  color: number,
  x: number,
  y: number,
  z: number,
): THREE.Mesh {
  const mesh = new THREE.Mesh(faceted(geometry), toon(color));
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

/** How far the top of a tree moves in a full wind, in metres. */
const CROWN_LEAN = 0.3;
const crownMaterials = new Map<number, ToonMaterial>();

/** A leaf material whose whole clump of leaves rocks with the wind. */
function crownMaterial(color: number, wind: Wind): ToonMaterial {
  let material = crownMaterials.get(color);
  if (!material) {
    material = new ToonMaterial({ color });
    // The clump moves as one piece, so its facets keep their shape; the top
    // moves a little further than the bottom.
    const reach = positionLocal.y.mul(0.25).add(0.75);
    const sway = wind.pushNode(modelPosition.xz).mul(reach).mul(CROWN_LEAN);
    material.positionNode = positionLocal.add(
      vec3(wind.direction.x.mul(sway), 0, wind.direction.y.mul(sway)),
    );
    crownMaterials.set(color, material);
  }
  return material;
}

interface Ground {
  /** Flat green ground that grass grows on. */
  grass: THREE.Mesh[];
  /** The beach and the shallows, where reeds grow. */
  shore: THREE.Mesh[];
}

function buildIsland(scene: THREE.Scene, random: () => number): Ground {
  const sand = add(scene, new THREE.CylinderGeometry(10, 12.5, 1.6, 11), PALETTE.sand, 0, -0.3, 0);
  // The sea floor slopes away from the beach, so the water shows depth bands.
  const seabed = add(
    scene,
    new THREE.CylinderGeometry(12.5, 20, 1.4, 11),
    PALETTE.seabed,
    0,
    -1.8,
    0,
  );
  add(scene, new THREE.CylinderGeometry(20, 34, 4, 11), PALETTE.seabedDeep, 0, -4.5, 0);
  const lawn = add(
    scene,
    new THREE.CylinderGeometry(8, 8.8, 0.5, 10),
    PALETTE.grass,
    -0.5,
    0.7,
    -0.6,
  );
  const mound = add(
    scene,
    new THREE.CylinderGeometry(4, 5, 0.9, 8),
    PALETTE.grassDark,
    -3.5,
    1.2,
    -2.8,
  );

  const rock = new THREE.IcosahedronGeometry(1, 0);
  for (let i = 0; i < 9; i++) {
    const angle = random() * Math.PI * 2;
    const distance = 9.5 + random() * 3;
    const mesh = add(
      scene,
      rock,
      PALETTE.rock,
      Math.cos(angle) * distance,
      0.2,
      Math.sin(angle) * distance,
    );
    mesh.scale.set(0.5 + random() * 0.9, 0.4 + random() * 0.7, 0.5 + random() * 0.9);
    mesh.rotation.set(random() * 3, random() * 3, random() * 3);
  }
  return { grass: [lawn, mound], shore: [sand, seabed] };
}

/** Grass over the green ground, and clumps of reeds along the waterline. */
function buildPlants(
  scene: THREE.Scene,
  ground: Ground,
  wind: Wind,
  random: () => number,
): THREE.InstancedMesh[] {
  const grassSpots = scatter({
    scene,
    surfaces: ground.grass,
    count: GRASS_TUFTS,
    sample: () => {
      const angle = random() * Math.PI * 2;
      const distance = Math.sqrt(random()) * 8.5;
      return [-0.5 + Math.cos(angle) * distance, -0.6 + Math.sin(angle) * distance];
    },
    minUp: 0.9,
  });

  const clumps = Array.from({ length: REED_CLUMPS }, () => {
    const angle = random() * Math.PI * 2;
    return [Math.cos(angle) * 10.7, Math.sin(angle) * 10.7] as const;
  });
  const reedSpots = scatter({
    scene,
    surfaces: ground.shore,
    count: REED_CLUMPS * REEDS_PER_CLUMP,
    sample: () => {
      const [x, z] = clumps[Math.floor(random() * clumps.length)] ?? [0, 0];
      return [x + (random() - 0.5) * 1.6, z + (random() - 0.5) * 1.6];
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

function buildDock(scene: THREE.Scene, random: () => number): void {
  const plank = new THREE.BoxGeometry(2.4, 0.16, 0.6);
  const post = new THREE.CylinderGeometry(0.16, 0.18, 2.6, 6);
  for (let i = 0; i < 26; i++) {
    const z = 8.6 + i * 0.6;
    const color = random() > 0.5 ? PALETTE.plank : PALETTE.plankDark;
    add(scene, plank, color, 2 + (random() - 0.5) * 0.08, 0.72, z);
    if (i % 5 === 0) {
      add(scene, post, PALETTE.post, 0.9, 0, z);
      add(scene, post, PALETTE.post, 3.1, 0, z);
    }
  }
  // Wider platform at the end of the dock.
  const wide = new THREE.BoxGeometry(5.6, 0.16, 0.6);
  for (let i = 0; i < 6; i++) {
    const color = random() > 0.5 ? PALETTE.plank : PALETTE.plankDark;
    add(scene, wide, color, 2, 0.72, 24.2 + i * 0.6);
  }
  for (const x of [-0.6, 4.6]) {
    add(scene, post, PALETTE.post, x, 0.2, 24.2);
    add(scene, post, PALETTE.post, x, 0.2, 27.2);
  }
}

/** Height of the dock's deck, which the things on it stand on. */
const DECK = 0.8;
/** What stands on the end of the dock: model, version, x, z, and turn in radians. */
const DOCK_PROPS: readonly (readonly [string, number, number, number, number])[] = [
  ['crate', 0, 3.9, 25, 0.3],
  ['crate', 1, 3.7, 26.1, -0.2],
  ['barrel', 0, 0.2, 26.6, 0],
  ['fish-crate', 0, 3.6, 27.1, 1.4],
  ['bucket', 0, 0.9, 26.9, 0.5],
  ['rope-coil', 0, -0.1, 25.4, 0],
];

function buildProps(scene: THREE.Scene, models: ModelLibrary): void {
  for (const [name, variant, x, z, turn] of DOCK_PROPS) {
    const prop = models.spawn(name, variant);
    prop.position.set(x, DECK, z);
    prop.rotation.y = turn;
    scene.add(prop);
  }
}

function buildHut(scene: THREE.Scene, lampLevel: LampLevel): void {
  const hut = new THREE.Group();
  hut.position.set(-3.6, 1.65, -2.6);
  hut.rotation.y = 0.5;
  add(hut, new THREE.BoxGeometry(4, 2.6, 3.2), PALETTE.wall, 0, 1.3, 0);
  const roof = add(hut, new THREE.ConeGeometry(3.4, 1.8, 4), PALETTE.roof, 0, 3.5, 0);
  roof.rotation.y = Math.PI / 4;
  roof.scale.set(1, 1, 0.86);
  add(hut, new THREE.BoxGeometry(0.9, 1.6, 0.12), PALETTE.door, 0.6, 0.8, 1.62);
  // The window lights up with the lamps.
  const glass = new ToonMaterial({ color: PALETTE.window });
  const lit = color(PALETTE.windowLit).mul(lampLevel);
  glass.emissiveNode = lit.mul(0.9);
  glows(glass, lit.mul(0.55));
  add(hut, new THREE.BoxGeometry(0.8, 0.7, 0.12), PALETTE.window, -1, 1.5, 1.62).material = glass;
  scene.add(hut);
}

function buildTree(scene: THREE.Scene, wind: Wind, x: number, z: number, height: number): void {
  add(
    scene,
    new THREE.CylinderGeometry(0.22, 0.3, height, 6),
    PALETTE.trunk,
    x,
    0.95 + height / 2,
    z,
  );
  const top = 0.95 + height;
  add(scene, new THREE.IcosahedronGeometry(1.5, 0), PALETTE.leaves, x, top + 0.6, z).material =
    crownMaterial(PALETTE.leaves, wind);
  add(
    scene,
    new THREE.IcosahedronGeometry(1.05, 0),
    PALETTE.leavesLight,
    x + 0.5,
    top + 1.5,
    z + 0.3,
  ).material = crownMaterial(PALETTE.leavesLight, wind);
}

function buildLantern(
  scene: THREE.Scene,
  lampLevel: LampLevel,
  x: number,
  z: number,
): THREE.PointLight {
  add(scene, new THREE.CylinderGeometry(0.08, 0.1, 2.4, 6), PALETTE.post, x, 2, z);
  // Dull glass by day, bright and glowing at night.
  const glass = new THREE.MeshBasicNodeMaterial();
  glass.colorNode = mix(color(PALETTE.lanternUnlit), color(PALETTE.lantern), lampLevel);
  glows(glass, color(PALETTE.lantern).mul(lampLevel));
  const glow = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.42, 0.34), glass);
  glow.position.set(x, 3.3, z);
  scene.add(glow);

  const light = new THREE.PointLight();
  light.position.set(x, 3.1, z);
  scene.add(light);
  return light;
}

export interface DockScene {
  scene: THREE.Scene;
  /** The lantern lights and how brightly they burn. The sky turns them up at dusk. */
  lamps: Lamps;
  /** Grass and reeds. Each is scattered in random order, so drawing fewer thins it evenly. */
  plants: THREE.InstancedMesh[];
}

export function buildDockScene(wind: Wind, lampLevel: LampLevel, models: ModelLibrary): DockScene {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(PALETTE.deepWater);
  const random = createRandom(7);

  const ground = buildIsland(scene, random);
  buildDock(scene, random);
  buildProps(scene, models);
  buildHut(scene, lampLevel);
  buildTree(scene, wind, 3.4, -4.2, 2.6);
  buildTree(scene, wind, -6.2, 2.4, 2.1);
  buildTree(scene, wind, 1.2, -6.4, 3);
  const lights = [
    buildLantern(scene, lampLevel, 3.4, 8.4),
    buildLantern(scene, lampLevel, 0.6, 8.4),
  ];
  const plants = buildPlants(scene, ground, wind, random);

  return { scene, lamps: { lights, level: lampLevel }, plants };
}
