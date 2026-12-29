import * as THREE from 'three/webgpu';
import { describe, expect, it } from 'vitest';
import { CameraRig } from './CameraRig';
import { SettledView } from './settledView';

function seen(x: number, z: number) {
  const rig = new CameraRig();
  rig.setViewSize(640, 360);
  rig.focus.set(x, 0, z);
  const view = new SettledView();
  const go = () => {
    rig.update(1);
    view.update(rig.camera);
  };
  /** Where a pattern has a spot on the ground. */
  const of = (at: THREE.Vector3) => {
    const spot = at
      .clone()
      .applyMatrix4(rig.camera.matrixWorldInverse.clone().setPosition(0, 0, 0));
    return new THREE.Vector2(spot.x, spot.y).add(view.shift);
  };
  go();
  return { rig, view, go, of };
}

describe('patterns that face the picture', () => {
  it('stay where they are in the middle of the picture as the camera turns, however far from home', () => {
    const { rig, go, of } = seen(-985, 830);
    const before = of(rig.focus);
    for (let i = 0; i < 50; i++) {
      rig.swing(0.13);
      go();
      expect(of(rig.focus).distanceTo(before)).toBeLessThan(0.3);
    }
  });

  it('stay with the ground as the player walks, before a turn and after', () => {
    const { rig, go, of } = seen(388, 300);
    rig.swing(0.4);
    go();
    const spot = new THREE.Vector3(392, 0, 306);
    const before = of(spot);
    for (let i = 0; i < 40; i++) {
      rig.focus.x += 0.37;
      rig.focus.z -= 0.21;
      go();
      expect(of(spot).distanceTo(before)).toBeLessThan(1e-9);
    }
  });

  it('counts turns past a whole one, and says where a thing in the sky is the short way', () => {
    const { rig, view, go } = seen(0, 0);
    expect(view.turned).toBeCloseTo(0);
    for (let i = 0; i < 25; i++) {
      rig.swing(0.3);
      go();
    }
    expect(view.turned).toBeCloseTo(7.5);
    expect(view.bearing).toBeCloseTo(7.5 - Math.PI * 2);
  });
});
