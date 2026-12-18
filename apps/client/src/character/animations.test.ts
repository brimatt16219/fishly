import { describe, expect, it } from 'vitest';
import { CAST_RELEASE, castPose, fishingPose, idlePose, walkPose } from './animations';
import { blendPose, POSE_KEYS, type Pose, restPose } from './pose';

function expectSamePose(a: Pose, b: Pose): void {
  for (const key of POSE_KEYS) expect(a[key]).toBeCloseTo(b[key], 10);
}

describe('poses', () => {
  it('blends from one pose to the other', () => {
    const a = idlePose(0);
    const b = walkPose(0.25);
    expectSamePose(blendPose(a, b, 0), a);
    expectSamePose(blendPose(a, b, 1), b);
    expect(blendPose(a, b, 0.5).legLSwing).toBeCloseTo((a.legLSwing + b.legLSwing) / 2, 10);
  });

  it('starts every joint at zero', () => {
    for (const key of POSE_KEYS) expect(restPose()[key]).toBe(0);
  });
});

describe('animations', () => {
  it('never produce a broken number', () => {
    for (let i = 0; i <= 200; i++) {
      const t = i / 20;
      for (const pose of [idlePose(t), walkPose(t), fishingPose(t), fishingPose(t, true)]) {
        for (const key of POSE_KEYS) expect(Number.isFinite(pose[key])).toBe(true);
      }
      const cast = castPose(i / 200);
      for (const key of POSE_KEYS) expect(Number.isFinite(cast[key])).toBe(true);
    }
  });

  it('repeat the walk exactly every cycle', () => {
    expectSamePose(walkPose(0.3), walkPose(1.3));
    expectSamePose(walkPose(0.3), walkPose(7.3));
  });

  it('swing the legs against each other, and each arm against its leg', () => {
    for (const phase of [0.1, 0.25, 0.4, 0.6, 0.9]) {
      const pose = walkPose(phase);
      expect(pose.legLSwing).toBeCloseTo(-pose.legRSwing, 10);
      expect(Math.sign(pose.armLSwing)).toBe(-Math.sign(pose.legLSwing));
    }
  });

  it('mirror the walk half a cycle later', () => {
    const now = walkPose(0.2);
    const later = walkPose(0.7);
    expect(later.legLSwing).toBeCloseTo(now.legRSwing, 10);
    expect(later.legLKnee).toBeCloseTo(now.legRKnee, 10);
    expect(later.bob).toBeCloseTo(now.bob, 10);
  });

  it('begin a cast standing and end it in the waiting pose', () => {
    expectSamePose(castPose(0), idlePose(0));
    expectSamePose(castPose(1), fishingPose(0));
  });

  it('have the rod back before the release and forward after it', () => {
    const before = castPose(CAST_RELEASE - 0.15);
    const after = castPose(CAST_RELEASE + 0.1);
    // Past a quarter turn the arm is above the shoulder, drawn back.
    expect(before.armRSwing).toBeGreaterThan(Math.PI / 2 + 0.5);
    expect(after.armRSwing).toBeLessThan(Math.PI / 2);
  });

  it('never jump between one moment of a cast and the next', () => {
    for (let i = 0; i < 400; i++) {
      const a = castPose(i / 400);
      const b = castPose((i + 1) / 400);
      for (const key of POSE_KEYS) expect(Math.abs(b[key] - a[key])).toBeLessThan(0.08);
    }
  });
});
