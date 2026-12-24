import { describe, expect, it } from 'vitest';
import { Lookout } from './Lookout';

describe('the spyglass on the lighthouse', () => {
  it('is out over the island while somebody looks, and where they left it the next time', () => {
    const glass = new Lookout();
    expect(glass.on).toBe(false);
    glass.turn(1, 0, 1);
    expect(glass.focus).toBeUndefined();
    glass.open();
    const { x = 0 } = glass.focus ?? {};
    glass.turn(-1, 0, 0.5);
    expect(glass.focus?.x).toBeLessThan(x);
    const left = { ...glass.focus };
    glass.close();
    expect(glass.on).toBe(false);
    glass.open();
    expect(glass.focus).toEqual(left);
  });

  it('never loses the island', () => {
    const glass = new Lookout();
    glass.open();
    for (let i = 0; i < 400; i++) glass.turn(0.7, 0.7, 0.1);
    const { x = 0, z = 0 } = glass.focus ?? {};
    expect(Math.hypot(x, z)).toBeLessThan(80);
  });

  it('sees twice as far once the great light is turned up', () => {
    const reachOf = (far: boolean): number => {
      const glass = new Lookout();
      glass.far = far;
      glass.open();
      for (let i = 0; i < 400; i++) glass.turn(1, 0, 0.1);
      return (glass.focus?.x ?? 0) - 2;
    };
    expect(reachOf(true)).toBeCloseTo(reachOf(false) * 2, 0);
  });
});
