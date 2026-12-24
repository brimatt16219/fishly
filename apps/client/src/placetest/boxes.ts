import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import * as THREE from 'three/webgpu';
import { PALETTE, type Paint } from '../models/palette';

/**
 * Plain boxes for the tests of places to come: flat colours of the palette
 * and no light, so that they look the same at every hour. A top is as bright
 * as its colour, and each side a step darker.
 */

const SHADES = { top: 1, left: 0.62, right: 0.78, under: 0.45 };
let shared: THREE.MeshBasicNodeMaterial | undefined;

/** One material for all of them: the colour is in the corners. */
export function boxPaint(): THREE.MeshBasicNodeMaterial {
  if (!shared) {
    shared = new THREE.MeshBasicNodeMaterial({ vertexColors: true });
    shared.fog = false;
  }
  return shared;
}

export const paintOf = (name: string): number => PALETTE[name as Paint] ?? 0xff00ff;

/** Gives every corner its face's shade of one colour. */
export function painted(geometry: THREE.BufferGeometry, hex: number): THREE.BufferGeometry {
  const flat = geometry.index ? geometry.toNonIndexed() : geometry;
  flat.computeVertexNormals();
  const normals = flat.getAttribute('normal');
  const colours = new Float32Array(normals.count * 3);
  const colour = new THREE.Color();
  for (let i = 0; i < normals.count; i++) {
    const [x, y, z] = [normals.getX(i), normals.getY(i), normals.getZ(i)];
    const shade =
      y > 0.6 ? SHADES.top : y < -0.6 ? SHADES.under : x + z * 0.4 > 0 ? SHADES.right : SHADES.left;
    colour.setHex(hex).multiplyScalar(shade * shade);
    colour.toArray(colours, i * 3);
  }
  flat.setAttribute('color', new THREE.BufferAttribute(colours, 3));
  flat.deleteAttribute('uv');
  return flat;
}

/** Many boxes in one shape, as most of a place never moves. Every one stands on its `y`. */
export class Boxes {
  private readonly parts: THREE.BufferGeometry[] = [];

  box(
    paint: string,
    [wide, high, deep]: readonly [number, number, number],
    [x, y, z]: readonly [number, number, number],
    turn = 0,
  ): this {
    const geometry = new THREE.BoxGeometry(wide, high, deep);
    geometry
      .translate(0, high / 2, 0)
      .rotateY(turn)
      .translate(x, y, z);
    this.parts.push(painted(geometry, paintOf(paint)));
    return this;
  }

  /** A round one, `narrow` at its foot. */
  drum(
    paint: string,
    radius: number,
    high: number,
    [x, y, z]: readonly [number, number, number],
    narrow = radius,
    sides = 16,
  ): this {
    const geometry = new THREE.CylinderGeometry(radius, narrow, high, sides);
    geometry.translate(x, y + high / 2, z);
    this.parts.push(painted(geometry, paintOf(paint)));
    return this;
  }

  mesh(): THREE.Mesh {
    const mesh = new THREE.Mesh(mergeGeometries(this.parts) ?? undefined, boxPaint());
    for (const part of this.parts) part.dispose();
    this.parts.length = 0;
    mesh.frustumCulled = false;
    return mesh;
  }
}

/** One box that moves, about its own middle, or standing on it. */
export function box(
  paint: string,
  size: readonly [number, number, number],
  stands = true,
): THREE.Mesh {
  return new Boxes().box(paint, size, [0, stands ? 0 : -size[1] / 2, 0]).mesh();
}

/** Lies between two spots of what it hangs in, however far apart: a box one metre long, drawn out. */
export function span(mesh: THREE.Object3D, from: THREE.Vector3, to: THREE.Vector3): void {
  const long = Math.max(0.01, from.distanceTo(to));
  mesh.position.copy(from).add(to).multiplyScalar(0.5);
  // `lookAt` wants its target in the world.
  target.copy(to);
  mesh.parent?.updateWorldMatrix(true, false);
  mesh.lookAt(mesh.parent?.localToWorld(target) ?? target);
  mesh.scale.set(1, 1, long);
}
const target = new THREE.Vector3();

/** Ground: flat, and in the way of what is under it. */
export function ground(shape: THREE.BufferGeometry, paint: string, over: number): THREE.Mesh {
  const mesh = new THREE.Mesh(painted(shape.rotateX(-Math.PI / 2), paintOf(paint)), boxPaint());
  mesh.position.y = over;
  mesh.frustumCulled = false;
  return mesh;
}

/** Everything of it is freed, but for the paint they share. */
export function free(root: THREE.Object3D): void {
  root.removeFromParent();
  root.traverse((one) => {
    if (one instanceof THREE.Mesh) one.geometry.dispose();
  });
}

/** What says that a fish bites, over the bobber: seen from any side. */
export function callMark(): THREE.Group {
  const mark = new THREE.Group();
  const paint = 'windowLit';
  mark.add(
    new Boxes()
      .box(paint, [0.32, 0.8, 0.32], [0, 0.5, 0])
      .box(paint, [0.32, 0.3, 0.32], [0, 0, 0])
      .mesh(),
  );
  mark.visible = false;
  return mark;
}

/** A shadow, or anything else that lies flat and lets every second pixel through. */
export function flat(
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
  over: number,
): THREE.Mesh {
  geometry.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.y = over;
  mesh.renderOrder = 1;
  mesh.frustumCulled = false;
  return mesh;
}
