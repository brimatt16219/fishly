import * as THREE from 'three/webgpu';
import { describe, expect, it } from 'vitest';
import { Footing } from './Footing';

function slab(top: number, x = 0): THREE.Object3D {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(4, 0.2, 4), new THREE.MeshBasicMaterial());
  mesh.position.set(x, top - 0.1, 0);
  mesh.updateMatrixWorld(true);
  return mesh;
}

describe('ground for feet that know no height', () => {
  const footing = new Footing([slab(0.95, 10)], [slab(5.8), slab(3.4, 20)]);

  it('finds a deck too far over the shore to step up to', () => {
    expect(footing.heightAt(0, 0.8, 0)).toBeUndefined();
    expect(footing.topAt(0, 0)).toBeCloseTo(5.8);
    expect(footing.topAt(20, 0)).toBeCloseTo(3.4);
  });

  it('finds land too far under a deck to step down to', () => {
    expect(footing.heightAt(10, 5.8, 0)).toBeUndefined();
    expect(footing.topAt(10, 0)).toBeCloseTo(0.95);
  });

  it('says so where nothing is built yet', () => {
    expect(footing.topAt(40, 0)).toBeUndefined();
  });
});
