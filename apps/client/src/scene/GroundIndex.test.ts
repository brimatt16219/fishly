import { createRandom } from '@fishly/shared';
import * as THREE from 'three/webgpu';
import { describe, expect, it } from 'vitest';
import { GroundIndex } from './GroundIndex';

const random = createRandom(11);
const between = (low: number, high: number): number => low + random() * (high - low);

/** Loose triangles every way up, as a place's ground and docks are once they are joined. */
function rubble(count: number, side: THREE.Side = THREE.FrontSide): THREE.Mesh {
  const corners: number[] = [];
  for (let i = 0; i < count; i++) {
    const [x, y, z] = [between(-20, 20), between(-1, 8), between(-20, 20)];
    const size = i % 40 === 0 ? 15 : 1.5;
    for (let k = 0; k < 3; k++)
      corners.push(x + between(-size, size), y + between(-0.5, 0.5), z + between(-size, size));
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(corners, 3));
  return new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ side }));
}

function slowly(surfaces: THREE.Object3D[], x: number, z: number): number[] {
  const ray = new THREE.Raycaster(new THREE.Vector3(x, 200, z), new THREE.Vector3(0, -1, 0));
  return ray.intersectObjects(surfaces, true).map(({ point }) => point.y);
}

function compare(surfaces: THREE.Object3D[], spots = 400): number {
  for (const surface of surfaces) surface.updateMatrixWorld(true);
  const index = new GroundIndex();
  let met = 0;
  for (let i = 0; i < spots; i++) {
    const [x, z] = [between(-30, 30), between(-30, 30)];
    const heights: number[] = [];
    index.add(surfaces, x, z, heights);
    const wanted = slowly(surfaces, x, z).sort((a, b) => a - b);
    heights.sort((a, b) => a - b);
    expect(heights.length).toBe(wanted.length);
    heights.forEach((height, k) => {
      expect(height).toBeCloseTo(wanted[k] ?? Number.NaN, 3);
    });
    met += heights.length;
  }
  return met;
}

describe('the heights at a spot, looked up', () => {
  it('are those that a dropped line meets', () => {
    expect(compare([rubble(3000)])).toBeGreaterThan(20);
  });

  it('go by which side of a surface is there', () => {
    expect(compare([rubble(800, THREE.BackSide), rubble(800, THREE.DoubleSide)])).toBeGreaterThan(
      20,
    );
  });

  it('hold for a shape that is turned, moved and scaled, within others', () => {
    const outer = new THREE.Group();
    outer.position.set(4, 2, -3);
    outer.rotation.y = 0.7;
    const inner = rubble(1500);
    inner.scale.set(1.3, 0.8, 0.6);
    inner.rotation.y = -2;
    outer.add(inner);
    expect(compare([outer])).toBeGreaterThan(20);
  });

  it('hold for a shape that leans', () => {
    const leaning = rubble(800);
    leaning.rotation.set(0.2, 0.3, 0.1);
    expect(compare([leaning], 150)).toBeGreaterThan(20);
  });

  it('follow a shape that moves or changes', () => {
    const slab = new THREE.Mesh(new THREE.BoxGeometry(4, 1, 4), new THREE.MeshBasicMaterial());
    const index = new GroundIndex();
    const top = (x: number): number | undefined => {
      slab.updateMatrixWorld(true);
      const heights: number[] = [];
      index.add([slab], x, 0.3, heights);
      return heights[0];
    };
    expect(top(0.2)).toBeCloseTo(0.5);
    slab.position.set(10, 3, 0);
    expect(top(0.2)).toBeUndefined();
    expect(top(10.2)).toBeCloseTo(3.5);
    slab.geometry.translate(0, 1, 0);
    expect(top(10.2)).toBeCloseTo(4.5);
  });
});
