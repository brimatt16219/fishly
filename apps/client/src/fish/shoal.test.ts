import { describe, expect, it } from 'vitest';
import { Shoal, type ShoalDesign } from './shoal';

const design: ShoalDesign = {
  seed: 7,
  count: 10,
  fishLength: 0.5,
  homeX: 4,
  homeZ: 30,
  roam: 5,
  spread: 3,
  speed: 0.6,
};

describe('Shoal', () => {
  it('puts every fish in the same place for the same time', () => {
    const a = new Shoal(design);
    const b = new Shoal(design);
    a.update(123.4);
    // Getting there by a different route makes no difference.
    b.update(50);
    b.update(123.4);
    expect(b.fish).toEqual(a.fish);
  });

  it('keeps every fish near its home water', () => {
    const shoal = new Shoal(design);
    const limit = design.roam + design.spread;
    for (let seconds = 0; seconds < 600; seconds += 3.7) {
      shoal.update(seconds);
      for (const fish of shoal.fish) {
        expect(Math.abs(fish.x - design.homeX)).toBeLessThanOrEqual(limit);
        expect(Math.abs(fish.z - design.homeZ)).toBeLessThanOrEqual(limit);
      }
    }
  });

  it('points each fish the way it is travelling', () => {
    const shoal = new Shoal(design);
    shoal.update(40);
    const before = shoal.fish.map((fish) => ({ ...fish }));
    shoal.update(40.05);
    shoal.fish.forEach((fish, i) => {
      const was = before[i];
      if (!was) throw new Error('missing fish');
      const movedX = fish.x - was.x;
      const movedZ = fish.z - was.z;
      const distance = Math.hypot(movedX, movedZ);
      if (distance < 1e-4) return;
      // The step it took lines up with where it was pointing.
      const lined = (movedX * Math.sin(was.heading) + movedZ * Math.cos(was.heading)) / distance;
      expect(lined).toBeGreaterThan(0.9);
    });
  });

  it('gives fish lengths close to the design', () => {
    for (const fish of new Shoal(design).fish) {
      expect(fish.length).toBeGreaterThanOrEqual(design.fishLength * 0.8);
      expect(fish.length).toBeLessThanOrEqual(design.fishLength * 1.2);
    }
  });

  it('moves over time', () => {
    const shoal = new Shoal(design);
    shoal.update(10);
    const { x, z } = shoal.fish[0] ?? { x: 0, z: 0 };
    shoal.update(20);
    const moved = Math.hypot((shoal.fish[0]?.x ?? 0) - x, (shoal.fish[0]?.z ?? 0) - z);
    expect(moved).toBeGreaterThan(0.5);
  });
});
