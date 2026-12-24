import { describe, expect, it } from 'vitest';
import { CameraRig } from './CameraRig';

const STEP = Math.PI / 4;
const settle = (rig: CameraRig): number => {
  for (let i = 0; i < 40; i++) rig.update(1 / 60);
  return rig.yawAngle;
};

describe('turning the camera', () => {
  it('stands at any angle it is swung to', () => {
    const rig = new CameraRig();
    rig.swing(0.3);
    expect(rig.isStraight).toBe(false);
    expect(settle(rig)).toBeCloseTo(STEP + 0.3);
  });

  it('is set straight at the nearest 45 degrees, whichever way that is', () => {
    const rig = new CameraRig();
    rig.swing(0.3);
    rig.straighten();
    expect(rig.isStraight).toBe(true);
    expect(settle(rig)).toBeCloseTo(STEP);
    rig.swing(0.5);
    rig.straighten();
    expect(settle(rig)).toBeCloseTo(2 * STEP);
    rig.swing(-7);
    rig.straighten();
    expect(settle(rig) / STEP).toBeCloseTo(Math.round((2 * STEP - 7) / STEP));
  });

  it('is left alone by it where it stands straight', () => {
    const rig = new CameraRig();
    rig.straighten();
    expect(rig.isTurning).toBe(false);
  });

  it('comes back to the angle a player had, after turning clear of something', () => {
    const rig = new CameraRig();
    rig.swing(0.2);
    const steps = rig.turnClearOf({ x: 3, z: 3 });
    settle(rig);
    rig.turn(-steps);
    expect(settle(rig)).toBeCloseTo(STEP + 0.2);
  });

  it('can be taken in hand while it turns', () => {
    const rig = new CameraRig();
    rig.turn(1);
    rig.update(0.1);
    const now = rig.yawAngle;
    rig.swing(0.1);
    expect(settle(rig)).toBeCloseTo(now + 0.1);
  });
});
