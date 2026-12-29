import type { Corner } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { neverMirrored } from './mirrored';

const square = (x: number, z: number, half: number): Corner[] => [
  [x - half, z - half],
  [x + half, z - half],
  [x + half, z + half],
  [x - half, z + half],
];

describe('neverMirrored', () => {
  const never = neverMirrored([square(0, 0, 40)], [square(20, 0, 3)], 1.6);

  it('leaves out what stands low and far from any water', () => {
    expect(never(0, 0, 2)).toBe(true);
    expect(never(-20, 10, 6)).toBe(true);
  });

  it('keeps what stands by the shore, and by a pond', () => {
    expect(never(38, -30, 2)).toBe(false);
    expect(never(14, 0, 2)).toBe(false);
  });

  it('keeps what is high enough to be seen from farther off', () => {
    expect(never(-26, 0, 2)).toBe(true);
    expect(never(-26, 0, 9)).toBe(false);
  });

  it('keeps all that stands in the sea', () => {
    expect(never(60, 0, 0)).toBe(false);
  });
});
