import { describe, expect, it } from 'vitest';
import type { Footprints, Placement } from '../types.ts';
import footprints from './footprints.json' with { type: 'json' };
import { BUILDINGS, PATHS, SCATTERED } from './lanternquayLayout.ts';
import { insideOutline, pathStones, type Scatter, scatter, seeded } from './rows.ts';

const FOOTPRINTS = footprints as unknown as Footprints;
const SQUARE = [
  [0, 0],
  [20, 0],
  [20, 20],
  [0, 20],
] as const;

describe('scattering trees and rocks', () => {
  const spec: Scatter = {
    models: [['tree-round', 3]],
    area: SQUARE,
    avoid: [],
    y: 1,
    count: 25,
    gap: 1.6,
    sizes: [0.9, 1.1],
    seed: 5,
  };

  it('comes out the same every time from the same seed', () => {
    expect(scatter(spec, [], FOOTPRINTS)).toEqual(scatter(spec, [], FOOTPRINTS));
    expect(seeded(3)()).toBe(seeded(3)());
    expect(scatter({ ...spec, seed: 6 }, [], FOOTPRINTS)).not.toEqual(
      scatter(spec, [], FOOTPRINTS),
    );
  });

  it('keeps inside its area, out of what it avoids, and apart', () => {
    const hole = [
      [5, 5],
      [15, 5],
      [15, 15],
      [5, 15],
    ] as const;
    const placed = scatter({ ...spec, avoid: [hole] }, [], FOOTPRINTS);
    expect(placed.length).toBeGreaterThan(5);
    for (const one of placed) {
      expect(insideOutline(SQUARE, one.x, one.z)).toBe(true);
      expect(insideOutline(hole, one.x, one.z)).toBe(false);
      for (const other of placed) {
        if (other !== one)
          expect(Math.hypot(one.x - other.x, one.z - other.z)).toBeGreaterThan(1.6);
      }
    }
  });

  it('keeps 2 m clear of paths', () => {
    const path = pathStones(
      [
        [0, 10],
        [20, 10],
      ],
      1,
      1,
    );
    const placed = scatter({ ...spec, count: 60 }, path, FOOTPRINTS);
    for (const one of placed) expect(Math.abs(one.z - 10)).toBeGreaterThan(2);
  });
});

describe('Lanternquay', () => {
  it('has nothing scattered on a path or in a building', () => {
    const near = (one: Placement, other: Placement, gap: number) =>
      Math.hypot(one.x - other.x, one.z - other.z) < gap;
    const stones = PATHS.filter((one) => one.model === 'flagstone');
    for (const plant of SCATTERED) {
      expect(stones.some((stone) => near(plant, stone, 1.5))).toBe(false);
      expect(BUILDINGS.some((building) => near(plant, building, 2))).toBe(false);
    }
  });
});
