import { SEA } from '@fishly/content';
import { describe, expect, it } from 'vitest';
import { bearings, chartOf, placeAt } from './chart.ts';

const [home, stack] = SEA.places;
if (!home || !stack) throw new Error('Two places are needed');

describe('the sea chart', () => {
  it('knows which place a spot belongs to, and open water', () => {
    expect(placeAt(SEA, 2, 12)).toBe(home);
    expect(placeAt(SEA, stack.x + 3, stack.z - 3)).toBe(stack);
    expect(placeAt(SEA, stack.x / 2, stack.z / 2)).toBeUndefined();
  });

  it('always has home on it, once, and drops places that are gone', () => {
    expect(chartOf(SEA, [])).toEqual([home.id]);
    expect(chartOf(SEA, ['no-such-place', stack.id, home.id, stack.id])).toEqual([
      home.id,
      stack.id,
    ]);
  });

  it('points to what is near, nearest first, but not to where the player is', () => {
    const from = { x: 0, z: 130 };
    const seen = bearings(SEA, from.x, from.z, 300);
    expect(seen.map(({ place }) => place.id).slice(0, 2)).toEqual([home.id, stack.id]);
    expect(seen[0]?.away).toBeCloseTo(130 - home.radius);
    // Home lies towards -z, and the stack towards +x and +z.
    expect(Math.cos(seen[0]?.angle ?? 0)).toBeCloseTo(-1);
    expect(Math.sin(seen[1]?.angle ?? 0)).toBeGreaterThan(0);
    expect(seen.every(({ away }) => away <= 300)).toBe(true);
    expect(bearings(SEA, stack.x, stack.z, 300).map(({ place }) => place)).not.toContain(stack);
  });
});
