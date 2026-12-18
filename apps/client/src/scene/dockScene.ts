import * as THREE from 'three/webgpu';
import { faceted, toon } from '../render/toon';

/**
 * A stand-in dock for testing the look. Everything is built from simple shapes
 * and will be replaced by real art; it exists to exercise outlines, lighting
 * and shadows from every camera angle.
 */

const PALETTE = {
  deepWater: 0x1f5f7c,
  window: 0x2f7f8f,
  sand: 0xd9c38a,
  seabed: 0xc2ad7c,
  seabedDeep: 0x8f9a86,
  grass: 0x6fae4f,
  grassDark: 0x4f8f45,
  rock: 0x8a8f98,
  plank: 0xa87848,
  plankDark: 0x8a5f3a,
  post: 0x5e4230,
  wall: 0xe6d8b8,
  roof: 0xb5483a,
  door: 0x6a4630,
  crate: 0xc49a5a,
  barrel: 0x9a6a3c,
  trunk: 0x6e4b33,
  leaves: 0x3f8f52,
  leavesLight: 0x58a85a,
  lantern: 0xffd27a,
  skin: 0xf0c8a0,
  shirt: 0x3f6fb5,
} as const;

/** Small repeatable random number source, so the scene is the same every run. */
function createRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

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

function buildIsland(scene: THREE.Scene, random: () => number): void {
  add(scene, new THREE.CylinderGeometry(10, 12.5, 1.6, 11), PALETTE.sand, 0, -0.3, 0);
  // The sea floor slopes away from the beach, so the water shows depth bands.
  add(scene, new THREE.CylinderGeometry(12.5, 20, 1.4, 11), PALETTE.seabed, 0, -1.8, 0);
  add(scene, new THREE.CylinderGeometry(20, 34, 4, 11), PALETTE.seabedDeep, 0, -4.5, 0);
  add(scene, new THREE.CylinderGeometry(8, 8.8, 0.5, 10), PALETTE.grass, -0.5, 0.7, -0.6);
  add(scene, new THREE.CylinderGeometry(4, 5, 0.9, 8), PALETTE.grassDark, -3.5, 1.2, -2.8);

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

  add(scene, new THREE.BoxGeometry(0.9, 0.9, 0.9), PALETTE.crate, 3.9, 1.25, 25).rotation.y = 0.3;
  add(scene, new THREE.BoxGeometry(0.7, 0.7, 0.7), PALETTE.crate, 3.7, 1.15, 26.1).rotation.y =
    -0.2;
  add(scene, new THREE.CylinderGeometry(0.42, 0.42, 1, 8), PALETTE.barrel, 0.2, 1.3, 26.6);
}

function buildHut(scene: THREE.Scene): void {
  const hut = new THREE.Group();
  hut.position.set(-3.6, 1.65, -2.6);
  hut.rotation.y = 0.5;
  add(hut, new THREE.BoxGeometry(4, 2.6, 3.2), PALETTE.wall, 0, 1.3, 0);
  const roof = add(hut, new THREE.ConeGeometry(3.4, 1.8, 4), PALETTE.roof, 0, 3.5, 0);
  roof.rotation.y = Math.PI / 4;
  roof.scale.set(1, 1, 0.86);
  add(hut, new THREE.BoxGeometry(0.9, 1.6, 0.12), PALETTE.door, 0.6, 0.8, 1.62);
  add(hut, new THREE.BoxGeometry(0.8, 0.7, 0.12), PALETTE.window, -1, 1.5, 1.62);
  scene.add(hut);
}

function buildTree(scene: THREE.Scene, x: number, z: number, height: number): void {
  add(
    scene,
    new THREE.CylinderGeometry(0.22, 0.3, height, 6),
    PALETTE.trunk,
    x,
    0.95 + height / 2,
    z,
  );
  const top = 0.95 + height;
  add(scene, new THREE.IcosahedronGeometry(1.5, 0), PALETTE.leaves, x, top + 0.6, z);
  add(
    scene,
    new THREE.IcosahedronGeometry(1.05, 0),
    PALETTE.leavesLight,
    x + 0.5,
    top + 1.5,
    z + 0.3,
  );
}

function buildLantern(scene: THREE.Scene, x: number, z: number): THREE.PointLight {
  add(scene, new THREE.CylinderGeometry(0.08, 0.1, 2.4, 6), PALETTE.post, x, 2, z);
  const glow = new THREE.Mesh(
    new THREE.BoxGeometry(0.34, 0.42, 0.34),
    new THREE.MeshBasicNodeMaterial({ color: PALETTE.lantern }),
  );
  glow.position.set(x, 3.3, z);
  scene.add(glow);

  const light = new THREE.PointLight();
  light.position.set(x, 3.1, z);
  scene.add(light);
  return light;
}

/** A placeholder figure, about 1.8 metres tall, for judging scale and motion. */
export function buildPlayer(): THREE.Group {
  const player = new THREE.Group();
  add(player, new THREE.BoxGeometry(0.62, 0.8, 0.36), PALETTE.shirt, 0, 1.1, 0);
  add(player, new THREE.BoxGeometry(0.5, 0.7, 0.32), PALETTE.post, 0, 0.35, 0);
  add(player, new THREE.BoxGeometry(0.46, 0.46, 0.42), PALETTE.skin, 0, 1.73, 0);
  return player;
}

export interface DockScene {
  scene: THREE.Scene;
  /** One light per lantern. The sky turns them up at dusk. */
  lanterns: THREE.PointLight[];
}

export function buildDockScene(): DockScene {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(PALETTE.deepWater);
  const random = createRandom(7);

  buildIsland(scene, random);
  buildDock(scene, random);
  buildHut(scene);
  buildTree(scene, 3.4, -4.2, 2.6);
  buildTree(scene, -6.2, 2.4, 2.1);
  buildTree(scene, 1.2, -6.4, 3);
  const lanterns = [buildLantern(scene, 3.4, 8.4), buildLantern(scene, 0.6, 8.4)];

  return { scene, lanterns };
}
