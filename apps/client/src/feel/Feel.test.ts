import { describe, expect, it } from 'vitest';
import { Feel } from './Feel';

describe('the feel of a moment', () => {
  it('holds what is drawn still for a freeze, then lets it move again', () => {
    const feel = new Feel();
    expect(feel.update(1, 0.016)).toBe(0.016);
    feel.freeze(0.07);
    expect(feel.update(1.03, 0.016)).toBe(0);
    expect(feel.frozen).toBe(true);
    expect(feel.update(1.08, 0.016)).toBe(0.016);
  });

  it('shakes by whole pixels only, never more than asked, and settles', () => {
    const feel = new Feel();
    feel.update(0, 0);
    feel.shake(2, 0.3);
    let moved = false;
    for (let t = 0; t < 0.3; t += 1 / 60) {
      feel.update(t, 1 / 60);
      const { x, y } = feel.nudge;
      expect(Number.isInteger(x) && Number.isInteger(y)).toBe(true);
      expect(Math.abs(x)).toBeLessThanOrEqual(2);
      expect(Math.abs(y)).toBeLessThanOrEqual(2);
      if (x !== 0 || y !== 0) moved = true;
    }
    expect(moved).toBe(true);
    feel.update(0.31, 1 / 60);
    expect(feel.nudge).toEqual({ x: 0, y: 0 });
  });

  it('jolts at 24 steps a second, not every frame', () => {
    const feel = new Feel();
    feel.update(0, 0);
    feel.shake(3, 1);
    feel.update(0.001, 0.001);
    const first = { ...feel.nudge };
    feel.update(0.01, 0.009);
    expect(feel.nudge).toEqual(first);
  });

  it('lets a weaker shake not cut short a stronger one', () => {
    const feel = new Feel();
    feel.update(0, 0);
    feel.shake(3, 1);
    feel.shake(1, 0.1);
    feel.update(0.5, 0.5);
    feel.update(0.6, 0.1);
    // Still shaking at half a second, which the weak one would not be.
    expect(Math.abs(feel.nudge.x) + Math.abs(feel.nudge.y)).toBeGreaterThan(0);
  });
});
