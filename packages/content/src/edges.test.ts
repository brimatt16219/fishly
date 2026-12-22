import { describe, expect, it } from 'vitest';
import { edgeWalls, sideWalls } from './maps/lanternquay.ts';
import type { Corner } from './types.ts';

const SQUARE: readonly Corner[] = [
  [0, 0],
  [10, 0],
  [10, 10],
  [0, 10],
];
const long = (line: readonly Corner[]) =>
  line
    .slice(1)
    .reduce(
      (sum, [x, z], i) => sum + Math.hypot(x - (line[i]?.[0] ?? x), z - (line[i]?.[1] ?? z)),
      0,
    );

describe('walls round raised ground', () => {
  it('go all the way round with no openings', () => {
    const walls = edgeWalls(SQUARE, []);
    expect(walls.reduce((sum, wall) => sum + long(wall), 0)).toBeCloseTo(40);
  });

  it('leave out only what an opening covers', () => {
    const walls = edgeWalls(SQUARE, [{ x: 5, z: 10, width: 2, depth: 1 }]);
    expect(walls.reduce((sum, wall) => sum + long(wall), 0)).toBeCloseTo(38, 0);
    const inGap = walls.flat().some(([x, z]) => z > 9.9 && x > 4.1 && x < 5.9);
    expect(inGap).toBe(false);
  });

  it('run up both sides of a flight, and leave its ends open', () => {
    expect(sideWalls({ x: 5, z: 12, width: 2, depth: 4 }, 'z')).toEqual([
      [
        [4, 10],
        [4, 14],
      ],
      [
        [6, 10],
        [6, 14],
      ],
    ]);
  });
});
