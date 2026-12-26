import { SOCIAL } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { fishingPose, idlePose } from './animations';
import { emotePose, hasEmote, sitDown } from './emotes';
import { POSE_KEYS } from './pose';

describe('emotes', () => {
  it('have a pose each, but for sitting, which is a way to be in any pose', () => {
    for (const { id } of SOCIAL.emotes) expect(hasEmote(id), id).toBe(id !== 'sit');
  });

  it('never give a broken number, and never jump from one moment to the next', () => {
    for (const { id, seconds } of SOCIAL.emotes) {
      if (id === 'sit') continue;
      let last = emotePose(id, 0);
      for (let t = 0; t <= seconds; t += 1 / 60) {
        const pose = emotePose(id, t);
        for (const key of POSE_KEYS) {
          expect(Number.isFinite(pose[key]), `${id} ${key}`).toBe(true);
          // A whole turn round is where it began.
          const step = Math.abs(pose[key] - last[key]);
          expect(Math.min(step, Math.abs(step - Math.PI * 2)), `${id} ${key} at ${t}`).toBeLessThan(
            0.4,
          );
        }
        last = pose;
      }
    }
  });

  it('end facing the way they began', () => {
    for (const { id, seconds, rests } of SOCIAL.emotes) {
      if (id !== 'sit' && !rests) expect(emotePose(id, seconds).turn).toBeCloseTo(0);
    }
  });
});

describe('sitting', () => {
  it('leaves the arms to go on fishing', () => {
    const fishing = fishingPose(2);
    for (const onSeat of [true, false]) {
      const seated = sitDown(fishing, 2, onSeat, false);
      for (const key of ['armRSwing', 'armRElbow', 'armLSwing', 'rodTilt'] as const) {
        expect(seated[key]).toBe(fishing[key]);
      }
      expect(seated.legLSwing).toBeGreaterThan(1.4);
    }
  });

  it('leans on a hand on the ground, with nothing to do', () => {
    expect(sitDown(idlePose(0), 0, false, true).armLSwing).toBeLessThan(0);
    expect(sitDown(idlePose(0), 0, true, true).armLSwing).toBe(idlePose(0).armLSwing);
  });
});
