import * as THREE from 'three/webgpu';
import { describe, expect, it } from 'vitest';
import { MIRROR_HEIGHT, placeMirrorCamera } from './mirror';

const LEVEL = 0.5;
const BELOW = 0.05;

/** A camera like the game's: no perspective, looking down at an angle. */
function gameCamera(yaw: number, pitch: number): THREE.OrthographicCamera {
  const camera = new THREE.OrthographicCamera(-8, 8, 5, -5, 1, 160);
  const focus = new THREE.Vector3(3, 0.8, -7);
  const away = new THREE.Vector3(
    Math.sin(yaw) * Math.cos(pitch),
    Math.sin(pitch),
    Math.cos(yaw) * Math.cos(pitch),
  );
  camera.position.copy(focus).addScaledVector(away, 60);
  camera.lookAt(focus);
  camera.updateMatrixWorld(true);
  camera.updateProjectionMatrix();
  return camera;
}

/** Where a point lands in a camera's picture: x and y from -1 to 1, and depth. */
function seenBy(camera: THREE.Camera, point: THREE.Vector3): THREE.Vector3 {
  return point
    .clone()
    .applyMatrix4(camera.matrixWorldInverse)
    .applyMatrix4(camera.projectionMatrix);
}

describe.each([
  ['WebGPU', THREE.WebGPUCoordinateSystem, 0],
  ['WebGL', THREE.WebGLCoordinateSystem, -1],
] as const)('placeMirrorCamera on %s', (_name, system, nearest) => {
  const camera = gameCamera(0.7, 0.56);
  const mirror = new THREE.OrthographicCamera();
  placeMirrorCamera(camera, mirror, LEVEL, BELOW, system);

  // The way the game camera looks, and that direction bounced off the sea.
  const look = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 2).negate();
  const bounced = look.clone().setY(-look.y);

  it('shows what the sea reflects at the same spot, flipped left to right', () => {
    for (const [x, z] of [
      [3, -7],
      [-2, -4],
      [6.5, -9.25],
    ] as const) {
      const onSea = new THREE.Vector3(x, LEVEL, z);
      const there = seenBy(camera, onSea);
      for (const distance of [0, 1.5, 9]) {
        const reflected = onSea.clone().addScaledVector(bounced, distance);
        const here = seenBy(mirror, reflected);
        expect(here.x).toBeCloseTo(-there.x, 6);
        expect(here.y).toBeCloseTo(there.y, 6);
      }
    }
  });

  it('measures depth as height above the water', () => {
    const at = (height: number): number =>
      seenBy(mirror, new THREE.Vector3(1, LEVEL + height, -5)).z;
    expect(at(-BELOW)).toBeCloseTo(nearest, 6);
    expect(at(MIRROR_HEIGHT - BELOW)).toBeCloseTo(1, 6);
    // Under the cut is nearer than the nearest depth, so it is not drawn.
    expect(at(-1)).toBeLessThan(nearest);
    // Along the mirror's line of sight, higher is farther.
    expect(at(3)).toBeGreaterThan(at(1));
  });

  it('gives the same depth anywhere at one height', () => {
    const a = seenBy(mirror, new THREE.Vector3(-6, LEVEL + 2, 3)).z;
    const b = seenBy(mirror, new THREE.Vector3(9, LEVEL + 2, -20)).z;
    expect(a).toBeCloseTo(b, 6);
  });

  it('stays an ordinary camera, not a mirror-image one', () => {
    expect(mirror.matrixWorld.determinant()).toBeCloseTo(1, 6);
    expect(mirror.scale.x).toBeCloseTo(1, 6);
    expect(mirror.position.y).toBeCloseTo(2 * LEVEL - camera.position.y, 6);
  });
});
