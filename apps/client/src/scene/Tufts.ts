import { float, normalViewGeometry, positionLocal, sin, step, uv, vec3 } from 'three/tsl';
import * as THREE from 'three/webgpu';
import { ToonMaterial } from '../render/toon';
import { pick } from '../util/random';
import type { Wind } from '../wind/Wind';

/** What one kind of plant looks like: short grass, tall reeds and so on. */
export interface TuftStyle {
  /** Blades in each tuft. */
  blades: number;
  /** Height of a tuft in metres, picked between these two. */
  minHeight: number;
  maxHeight: number;
  /** Width of one blade at its foot, in metres. */
  bladeWidth: number;
  /** How far blades splay out from the middle, as a share of their height. */
  splay: number;
  colors: readonly number[];
  /** How far the tips move in a full wind, in metres. */
  lean: number;
  /**
   * Tall plants are solid things with an outline. Short grass is left out of
   * the outline pass so a lawn reads as texture, not as hundreds of objects.
   */
  outlined: boolean;
}

export const GRASS: TuftStyle = {
  blades: 3,
  minHeight: 0.26,
  maxHeight: 0.46,
  bladeWidth: 0.13,
  splay: 0.45,
  colors: [0x5b9c46, 0x86c257, 0x9ad060, 0x4a8a40],
  lean: 0.24,
  outlined: false,
};

export const REEDS: TuftStyle = {
  blades: 4,
  minHeight: 1,
  maxHeight: 1.7,
  bladeWidth: 0.14,
  splay: 0.22,
  colors: [0x6f8f3e, 0x8aa64a, 0x5c7a38],
  lean: 0.45,
  outlined: true,
};

/** How much lighter grass looks while a gust passes over it. */
const GUST_SHINE = 0.16;

/**
 * One tuft, one unit tall: a few thin triangles leaning out from a point.
 * Every blade's surface is treated as facing straight up, so a tuft is lit
 * exactly like the ground it stands on and a field shades evenly.
 */
function tuftGeometry(style: TuftStyle): THREE.BufferGeometry {
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const colors: number[] = [];
  for (let i = 0; i < style.blades; i++) {
    const angle = (i / style.blades) * Math.PI * 2 + i * 0.4;
    const outX = Math.cos(angle);
    const outZ = Math.sin(angle);
    const half = style.bladeWidth / 2;
    // The foot runs across the blade's lean, so it is seen from most angles.
    const corners = [
      [-outZ * half, 0, outX * half, 0],
      [outZ * half, 0, -outX * half, 0],
      [outX * style.splay, 1, outZ * style.splay, 1],
    ] as const;
    for (const [x, y, z, tip] of corners) {
      positions.push(x, y, z);
      normals.push(0, 1, 0);
      uvs.push(0.5, tip);
      // Darker at the foot, lighter at the tip.
      const shade = tip ? 1.12 : 0.8;
      colors.push(shade, shade, shade);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  return geometry;
}

/** One material for each kind of plant, however many cells of it there are. */
const materials = new WeakMap<Wind, Map<TuftStyle, THREE.Material>>();

function tuftMaterial(style: TuftStyle, wind: Wind): THREE.Material {
  const material = new ToonMaterial({ side: THREE.DoubleSide });
  material.vertexColors = true;
  material.depthWrite = style.outlined;
  // A two-sided material normally turns the surface direction round on the
  // back of each blade, which would leave half the blades unlit. Blades keep
  // the straight-up direction on both sides.
  material.normalNode = normalViewGeometry;

  // By the time this runs each tuft is already at its own spot, so the
  // position is a place in the world. `uv().y` is 0 at the foot, 1 at the tip.
  const tip = uv().y;
  const place = positionLocal.xz;
  // Each blade also flickers a little on its own.
  const flutter = sin(
    wind.seconds.mul(6.5).add(positionLocal.x.mul(12.9898)).add(positionLocal.z.mul(78.233)),
  )
    .mul(0.18)
    .mul(wind.strength);
  const bend = wind.pushNode(place).add(flutter).mul(tip.mul(tip)).mul(style.lean);
  material.positionNode = positionLocal.add(
    vec3(wind.direction.x.mul(bend), bend.mul(bend).mul(-0.9), wind.direction.y.mul(bend)),
  );
  // A lighter band rolls across the field with each gust.
  const shine = step(0.8, wind.gustNode(place)).mul(wind.strength.mul(2).min(1)).mul(GUST_SHINE);
  material.colorNode = vec3(float(1).add(shine));
  return material;
}

/**
 * Plants one tuft at each spot, all drawn together in a single call, bending
 * with the wind.
 */
export function buildTufts(
  spots: readonly THREE.Vector3[],
  style: TuftStyle,
  wind: Wind,
  random: () => number,
  /** The colours at a spot, where a place has more than one ground. */
  colorsAt?: (x: number, z: number) => readonly number[] | undefined,
): THREE.InstancedMesh {
  const kept = materials.get(wind) ?? new Map<TuftStyle, THREE.Material>();
  materials.set(wind, kept);
  const material = kept.get(style) ?? tuftMaterial(style, wind);
  kept.set(style, material);

  const mesh = new THREE.InstancedMesh(tuftGeometry(style), material, spots.length);
  const matrix = new THREE.Matrix4();
  const turn = new THREE.Quaternion();
  const size = new THREE.Vector3();
  const color = new THREE.Color();
  const up = new THREE.Vector3(0, 1, 0);
  spots.forEach((spot, i) => {
    const height = style.minHeight + random() * (style.maxHeight - style.minHeight);
    turn.setFromAxisAngle(up, random() * Math.PI * 2);
    size.set(height, height, height);
    mesh.setMatrixAt(i, matrix.compose(spot, turn, size));
    mesh.setColorAt(i, color.set(pick(random, colorsAt?.(spot.x, spot.z) ?? style.colors)));
  });
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.receiveShadow = true;
  // Tufts move in the shader, so the ball they are tested against for being
  // on screen is grown by how far they can bend.
  mesh.computeBoundingSphere();
  if (mesh.boundingSphere) mesh.boundingSphere.radius += style.maxHeight + style.lean;
  // Drawn after everything solid, so grass that leaves no depth still sits
  // behind whatever is in front of it.
  mesh.renderOrder = 1;
  return mesh;
}

/** Tries between one stop and the next. */
const TRIES_A_STEP = 50;

export interface ScatterOptions {
  /** Plants only grow on these. */
  surfaces: readonly THREE.Object3D[];
  /** Says whether something stands on a spot, so that nothing grows there. */
  taken?: (x: number, z: number) => boolean;
  count: number;
  /** How many places to try before giving up. Twenty for each spot wanted, unless given. */
  tries?: number;
  /** Gives a place to try, as x and z. */
  sample: () => readonly [x: number, z: number];
  /** Ground must be at least this flat: 1 is level, 0 is a wall. */
  minUp: number;
  minY?: number;
  maxY?: number;
}

/**
 * Finds spots for plants by dropping a line straight down onto the surfaces
 * at each place tried. Places that are `taken` are skipped first, so nothing
 * grows through a floor, a paving stone or the dock. It stops for breath every
 * so many tries, so that an island can be planted without holding up a frame.
 */
export function* scatter(options: ScatterOptions): Generator<void, THREE.Vector3[]> {
  const { count, sample, minUp, taken } = options;
  const surfaces = [...options.surfaces];
  const minY = options.minY ?? Number.NEGATIVE_INFINITY;
  const maxY = options.maxY ?? Number.POSITIVE_INFINITY;
  for (const surface of surfaces) surface.updateMatrixWorld(true);
  const raycaster = new THREE.Raycaster();
  const from = new THREE.Vector3();
  const down = new THREE.Vector3(0, -1, 0);
  const spots: THREE.Vector3[] = [];
  // Give up after a fair number of misses rather than loop for ever.
  const most = options.tries ?? count * 20;
  for (let tries = 0; spots.length < count && tries < most; tries++) {
    if (tries % TRIES_A_STEP === TRIES_A_STEP - 1) yield;
    const [x, z] = sample();
    if (taken?.(x, z)) continue;
    raycaster.set(from.set(x, 60, z), down);
    const hit = raycaster.intersectObjects(surfaces, true)[0];
    if (!hit?.face) continue;
    if (hit.face.normal.y < minUp || hit.point.y < minY || hit.point.y > maxY) continue;
    spots.push(hit.point.clone());
  }
  return spots;
}
