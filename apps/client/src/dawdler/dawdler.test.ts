import { DAWDLER } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { walkerAhead } from '../ui/SeaMarks';
import { DawdlerClock } from './Clock';
import { heaveOf, legPose, lidOf, POSES, poseOf, snapOpen } from './gait';

describe('the walk of the Dawdler', () => {
  it('keeps at least two feet down, one on each side, and heaves by whole pixels', () => {
    for (let pose = 0; pose < POSES; pose++) {
      const down = [0, 1, 2, 3].filter((leg) => legPose(pose, leg).down);
      expect(down.some((leg) => leg < 2)).toBe(true);
      expect(down.some((leg) => leg >= 2)).toBe(true);
      expect(Number.isInteger(heaveOf(pose) * 16)).toBe(true);
    }
    expect(poseOf(0)).toBe(0);
    expect(poseOf(0.999)).toBe(POSES - 1);
  });

  it('swings each leg back while it is down and forward while it is up', () => {
    for (const leg of [0, 1, 2, 3]) {
      for (let pose = 0; pose < POSES; pose++) {
        const [now, next] = [legPose(pose, leg), legPose((pose + 1) % POSES, leg)];
        if (now.down && next.down) expect(next.swing).toBeLessThan(now.swing);
        if (!now.down && !next.down) expect(next.swing).toBeGreaterThan(now.swing);
      }
    }
  });

  it('blinks and snaps in a few steps, and rests with its eyes half shut at night', () => {
    expect([0, 0.05, 0.2, 0.3, 1].map((age) => lidOf(age, false))).toEqual([1, 1, 2, 1, 0]);
    expect(lidOf(5, true)).toBe(1);
    expect([-1, 0.1, 0.5, 0.85, 2].map(snapOpen)).toEqual([0, 0.5, 1, 0.5, 0]);
  });
});

describe('its clock on the page', () => {
  it('goes on between the words of the room, and is eased to a late one', () => {
    const clock = new DawdlerClock(100);
    expect(clock.at(5)).toBeUndefined();
    clock.hear(50, 5);
    expect(clock.at(6)).toBeCloseTo(51);
    // Half a second late on its way: it hardly gives.
    clock.hear(54, 9.5);
    expect(clock.at(9.5)).toBeCloseTo(54.375);
    // The same word again on the next frame is no news.
    clock.hear(54, 9.6);
    expect(clock.at(9.5)).toBeCloseTo(54.375);
  });

  it('knows the shorter way past the end of the round, and jumps when it is far out', () => {
    const clock = new DawdlerClock(100);
    clock.hear(99.5, 0);
    clock.hear(0.5, 1);
    expect(clock.at(1)).toBeCloseTo(0.5);
    clock.hear(40, 2);
    expect(clock.at(2)).toBeCloseTo(40);
  });
});

describe('what points to it at sea', () => {
  const at = { x: 1, z: 2 };
  it('is gulls until the player has been on it, and then its name', () => {
    expect(walkerAhead(120, at, false, false)[0]?.name).toBe('Gulls');
    expect(walkerAhead(120, at, true, false)[0]?.name).toBe(DAWDLER.name);
    expect(walkerAhead(DAWDLER.gulls + 40, at, false, false)).toEqual([]);
  });
  it('is nothing once it is in view, and a quest that leads there from any distance', () => {
    expect(walkerAhead(20, at, true, true)).toEqual([]);
    expect(walkerAhead(800, at, true, false)).toEqual([]);
    expect(walkerAhead(800, at, true, true)).toHaveLength(1);
  });
});
